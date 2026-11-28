import { SCENARIO } from '../data/scenario.js';
import {
  PHASES, assignRoles, validatePlayerNames, createInitialState, advancePhase, remainingSeconds,
  toggleTimer, drawFromDeck, appendNote, updatePlan, recordCard, sanitiseSession, buildSessionExport
} from './engine.js';

const STORAGE_KEY = 'sots-session-v1';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state = null;
let currentView = 'home';
let activeDeck = null;
let lastCard = null;
let timerInterval = null;
let clockSnapshot = null;
let hintIndex = 0;
let printRoleSelection = [];

function safeStorageGet() { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } }
function safeStorageSet(value) { try { localStorage.setItem(STORAGE_KEY, value); $('#save-state').textContent = 'Saved locally'; } catch { const el = $('#save-state'); if (el) el.textContent = 'Storage unavailable'; } }
function persist() { if (state) { state.updatedAt = Date.now(); safeStorageSet(JSON.stringify(state)); renderStats(); } }
function setView(name) {
  currentView = name;
  $('#home-view').hidden = name !== 'home';
  $('#setup-view').hidden = name !== 'setup';
  $('#game-view').hidden = name !== 'game';
  $('#print-root').hidden = name !== 'print';
  if (name !== 'print') $('#print-content').innerHTML = '';
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (name === 'game') renderGame();
}
function updatePlayerFields() {
  const n = Number($('#player-count').value);
  $('#player-fields').innerHTML = Array.from({ length: n }, (_, i) => `<label class="player-field"><span>${String(i + 1).padStart(2,'0')}</span><input type="text" maxlength="32" placeholder="Player ${i + 1}" aria-label="Player ${i + 1} name" value="${['Alex','Sam','Taylor','Morgan','Jamie'][i]}"></label>`).join('');
  renderManualRoles();
}
function selectedMode() { return $('input[name="assignment-mode"]:checked')?.value || 'random'; }
function roleOptions(playerIndex) {
  const four = Number($('#player-count').value) === 4;
  const options = four ? ['clinicians','statistician1','statistician2','patient'] : ['professor','junior','statistician1','statistician2','patient'];
  return options.map(role => `<option value="${role}">${esc(SCENARIO.roles[role].name)}</option>`).join('');
}
function renderManualRoles() {
  const manual = $('#manual-roles');
  manual.hidden = selectedMode() !== 'manual';
  if (manual.hidden) return;
  const previous = new Map($$('#manual-roles select').map(select => [select.dataset.manualPlayer, select.value]));
  const names = $$('#player-fields input').map(input => input.value || input.placeholder);
  manual.innerHTML = names.map((name, i) => `<label class="manual-role-row"><span>${esc(name)}</span><select aria-label="Role for ${esc(name)}" data-manual-player="${i}">${roleOptions(i)}</select></label>`).join('');
  const defaults = names.length === 5 ? ['professor','junior','statistician1','statistician2','patient'] : ['clinicians','statistician1','statistician2','patient'];
  $$('#manual-roles select').forEach((select, i) => {
    const previousRole = previous.get(String(i));
    const available = [...select.options].some(option => option.value === previousRole);
    select.value = available ? previousRole : defaults[i];
  });
}
function getAssignments(names) {
  if (selectedMode() === 'random') return assignRoles(names);
  const playerNames = validatePlayerNames(names);
  const assignments = playerNames.map((player, i) => ({ player, role: $(`#manual-roles select[data-manual-player="${i}"]`)?.value }));
  const unique = assignments.map(a => a.role);
  if (new Set(unique).size !== unique.length || unique.includes(undefined)) throw new Error('Choose each role exactly once.');
  const expected = names.length === 4 ? ['clinicians','statistician1','statistician2','patient'] : ['professor','junior','statistician1','statistician2','patient'];
  if (expected.some(role => !unique.includes(role))) throw new Error('Please assign every required role.');
  return assignments;
}
function clearSessionUI() {
  activeDeck = null;
  lastCard = null;
  hintIndex = 0;
  printRoleSelection = [];
  $('#card-reveal').hidden = true;
  $('#hint-text').textContent = 'Use a hint only when the discussion has stalled. One thoughtful prompt is usually enough.';
  $('#quests-list').hidden = true;
  $('#quests-hint').hidden = false;
  $('#reveal-quests').hidden = false;
  $('#glossary-search').value = '';
  $('#note-category').value = '';
  $('#note-text').value = '';
  $('#reflection').value = '';
  $('#save-reflection').textContent = 'Save reflection';
}
function saveNewSession(roles) {
  state = createInitialState(SCENARIO.id, roles.length);
  state.roles = roles;
  state.phaseDurations = PHASES.map(p => p.minutes);
  state.decks = { behaviour: { remaining: SCENARIO.behaviourCards.map(c => c.id), cycle: 1 }, patient: { remaining: SCENARIO.patientCards.map(c => c.id), cycle: 1 }, twists: { remaining: SCENARIO.twists.map(c => c.id), cycle: 1 } };
  clearSessionUI();
  persist();
  setView('game');
  switchPanel('overview');
}
function confirmAction({ title, message, confirmText, onConfirm }) {
  const dialog = $('#confirm-dialog');
  $('#dialog-title').textContent = title;
  $('#dialog-message').textContent = message;
  $('#dialog-confirm').textContent = confirmText;
  dialog.returnValue = 'cancel';
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'confirm') onConfirm();
  }, { once: true });
  dialog.showModal();
}
function startSession() {
  const names = $$('#player-fields input').map(input => input.value.trim());
  try {
    const roles = getAssignments(names);
    if (state || safeStorageGet()) {
      confirmAction({
        title: 'Replace the saved session?',
        message: 'Starting a new session will replace the notes and analysis plan saved in this browser. Export them first if you need to keep them.',
        confirmText: 'Replace session',
        onConfirm: () => saveNewSession(roles)
      });
    } else saveNewSession(roles);
  } catch (error) { alert(error.message); }
}
function showResumeOption() {
  const saved = sanitiseSession(safeStorageGet());
  $('#resume-button').hidden = !saved || !Array.isArray(saved.roles) || saved.roles.length < 4;
}
function resumeSession() {
  const saved = sanitiseSession(safeStorageGet());
  if (!saved) { alert('There is no recoverable session in this browser.'); return; }
  state = saved;
  if (!state.phaseDurations) state.phaseDurations = PHASES.map(p => p.minutes);
  setView('game');
}
function currentPhaseMinutes(index = state.phaseIndex) { return state.phaseDurations?.[index] ?? PHASES[index].minutes; }
function phaseDurationSeconds(index = state.phaseIndex) { return currentPhaseMinutes(index) * 60; }
function renderPhases() {
  $('#phase-list').innerHTML = PHASES.map((phase, i) => `<li class="${i === state.phaseIndex ? 'active' : ''} ${i < state.phaseIndex ? 'complete' : ''}"><button type="button" data-phase="${i}" aria-current="${i === state.phaseIndex ? 'step' : 'false'}"><span class="phase-number">${String(i+1).padStart(2,'0')}</span><span>${esc(phase.name)}</span></button></li>`).join('');
  $('#phase-progress').textContent = `${String(state.phaseIndex+1).padStart(2,'0')} / 09`;
  $('#phase-overline').textContent = `PHASE ${String(state.phaseIndex+1).padStart(2,'0')} · ${currentPhaseMinutes()} MINUTES`;
  $('#current-phase-title').textContent = PHASES[state.phaseIndex].name;
  $('#phase-detail').textContent = PHASES[state.phaseIndex].detail;
  $('#next-phase').disabled = state.phaseIndex === PHASES.length - 1;
  $('#next-phase').textContent = state.phaseIndex === PHASES.length - 1 ? 'Final phase' : 'Next phase →';
}
function renderTimer() {
  const seconds = remainingSeconds(state);
  const m = Math.floor(seconds / 60).toString().padStart(2,'0');
  const s = (seconds % 60).toString().padStart(2,'0');
  $('#timer-time').textContent = `${m}:${s}`;
  $('#timer-toggle').textContent = state.status === 'running' ? 'Pause timer' : state.status === 'paused' ? 'Resume timer' : 'Start timer';
  const duration = phaseDurationSeconds();
  const fraction = duration > 0 ? Math.max(0, Math.min(1, seconds / duration)) : 0;
  $('#ring-progress').style.strokeDashoffset = String(440 * (1 - fraction));
  $('#timer-ring').setAttribute('aria-label', `${m} minutes and ${s} seconds remaining`);
  if (seconds === 0 && state.status === 'running') { state.status = 'paused'; state.remainingSeconds = 0; state.timerStartedAt = null; persist(); $('#timer-toggle').textContent = 'Start timer'; }
}
function renderStats() {
  if (!state) return;
  const totalMinutes = state.phaseDurations?.reduce((a,b)=>a+b,0) || 180;
  const completedMinutes = state.phaseDurations?.slice(0,state.phaseIndex).reduce((a,b)=>a+b,0) || 0;
  const phaseFraction = phaseDurationSeconds() ? (1 - remainingSeconds(state) / phaseDurationSeconds()) * currentPhaseMinutes() : 0;
  const progress = Math.min(100, Math.round((completedMinutes + phaseFraction) / totalMinutes * 100));
  $('#session-progress').style.width = `${progress}%`;
  $('#elapsed-label').textContent = `${progress}% elapsed`;
  $('#stat-phase').textContent = `${state.phaseIndex + 1} / 9`;
  $('#stat-cards').textContent = state.dealtCards.length;
  $('#stat-notes').textContent = state.notes.length;
  $('#deck-badge').textContent = state.dealtCards.length;
}
function renderNotes() {
  $('#notes-list').innerHTML = state.notes.slice().reverse().map(note => `<div class="note-item"><strong>${esc(note.category)}</strong><span>${esc(note.text)}</span><button class="note-delete" type="button" data-delete-note="${esc(note.id)}" aria-label="Delete note">×</button></div>`).join('') || '<p class="empty-state">No notes yet.</p>';
}
function renderRoles() {
  $('#role-cards').innerHTML = state.roles.map((assignment, i) => {
    const role = SCENARIO.roles[assignment.role] || SCENARIO.roles.patient;
    const facts = assignment.role === 'clinicians' ? [...SCENARIO.handbooks.professor, ...SCENARIO.handbooks.junior] : (SCENARIO.handbooks[assignment.role] || []);
    const factHtml = facts.map(f => `<div class="fact-item"><strong>${esc(f.title)}</strong><p>${esc(f.say)}<br>${esc(f.meaning)}</p><small>REVEAL WHEN: ${esc(f.reveal)}</small><p>${esc(f.know)}</p><span class="small-muted">Game-master note: ${esc(f.reveal)}</span></div>`).join('');
    return `<article class="role-card ${role.colour}"><div class="role-card-head"><div><span class="role-player">${esc(assignment.player)}</span><h3>${esc(role.name)}</h3><span class="role-subtitle">${esc(role.subtitle)}</span></div><button class="reveal-role" type="button" data-reveal-role="${i}" aria-expanded="false">Reveal private brief</button></div><p class="role-voice">${esc(role.voice)}</p><p>${esc(role.brief)}</p><div class="private-facts" id="role-private-${i}" hidden><span class="pill pill-private">PRIVATE ROLE SHEET</span><p><strong>Aim:</strong> ${esc(role.aim)}</p><p><strong>Private briefing:</strong> ${esc(role.private)}</p><p><strong>How to play:</strong> ${esc(role.disclose)}</p><h4>Clinical fact cards</h4>${factHtml}</div></article>`;
  }).join('');
  $('#print-role-select').innerHTML = state.roles.map((a,i) => `<label><input type="checkbox" value="${i}"> ${esc(a.player)} — ${esc(SCENARIO.roles[a.role].name)}</label>`).join('');
}
function renderGlossary(query = '') {
  const q = query.trim().toLowerCase();
  const items = SCENARIO.glossary.filter(x => `${x.term} ${x.meaning}`.toLowerCase().includes(q));
  $('#glossary-list').innerHTML = items.map(item => `<div class="glossary-item"><strong>${esc(item.term)}</strong><p>${esc(item.meaning)}</p></div>`).join('') || '<p class="empty-state">No glossary entry matches that search.</p>';
}
function renderQuests() {
  $('#quests-list').innerHTML = SCENARIO.sideQuests.map(q => `<div class="quest-item"><strong>${esc(q.title)}</strong><span class="small-muted">${esc(q.role.toUpperCase())}</span><p>${esc(q.task)}</p></div>`).join('');
}
function renderHistory() {
  $('#history-count').textContent = `${state.dealtCards.length} cards`;
  const decks = { behaviour: SCENARIO.behaviourCards, patient: SCENARIO.patientCards, twists: SCENARIO.twists };
  $('#card-history').innerHTML = state.dealtCards.slice().reverse().map(item => {
    const card = decks[item.deck]?.find(candidate => candidate.id === item.cardId);
    const source = item.deck === 'behaviour' ? card?.source : item.deck === 'patient' ? 'Patient representative' : 'Public twist';
    const content = card
      ? `<p class="small-muted">${esc(source)}</p><p>${esc(card.prompt)}</p>${card.move ? `<p><strong>How to play:</strong> ${esc(card.move)}</p>` : ''}`
      : '<p>Details for this saved card are unavailable.</p>';
    return `<details class="history-item"><summary><span class="history-tag">${esc(item.deck.toUpperCase())}</span><span>${esc(item.title)}<small>${new Date(item.dealtAt).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</small></span></summary><div class="history-detail">${content}</div></details>`;
  }).join('') || '<p class="empty-state">No cards dealt yet. The deck is waiting patiently.</p>';
}
function renderExhibits() {
  $('#exhibit-list').innerHTML = SCENARIO.exhibits.map(exhibit => `<article class="exhibit-card"><span class="section-index">${esc(exhibit.id.toUpperCase())}</span><h3>${esc(exhibit.title)}</h3><p>${esc(exhibit.intro)}</p><div class="table-wrap"><table><thead><tr>${exhibit.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${exhibit.rows.map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></article>`).join('');
}
function renderPlan() {
  $('#plan-form').innerHTML = SCENARIO.finalPlanFields.map(([key,label,help]) => `<div class="plan-field ${['question','biases','patient','limits'].includes(key)?'full-width':''}"><label for="plan-${key}">${esc(label)}</label><p>${esc(help)}</p><textarea id="plan-${key}" data-plan-key="${esc(key)}" rows="4" placeholder="Record the group's decision, reasoning and remaining uncertainty…">${esc(state.plan[key] || '')}</textarea></div>`).join('');
}
function renderDebrief() {
  $('#debrief-questions').innerHTML = SCENARIO.debrief.map((q,i) => `<article class="debrief-question"><span>QUESTION ${String(i+1).padStart(2,'0')}</span><p>${esc(q)}</p></article>`).join('');
  $('#teacher-key').innerHTML = SCENARIO.teacherKey.map(item => `<li>${esc(item)}</li>`).join('');
}
function renderGame() {
  $('#public-brief').textContent = SCENARIO.publicBrief;
  $('#fiction-note').textContent = SCENARIO.fictionalNotice;
  renderPhases(); renderTimer(); renderStats(); $('#twist-count').textContent = `${SCENARIO.twists.length} CARDS · ${state.twistCount || 0}/2 INTRODUCED`; renderNotes(); renderRoles(); renderGlossary($('#glossary-search')?.value || ''); renderQuests(); renderHistory(); renderExhibits(); renderPlan(); renderDebrief();
  if (state.plan.reflection) $('#reflection').value = state.plan.reflection;
  if (!timerInterval) timerInterval = window.setInterval(() => { if (state?.status === 'running') { renderTimer(); renderStats(); if (Date.now() - (state.lastPersistAt || 0) > 5000) { state.lastPersistAt = Date.now(); persist(); } } }, 1000);
}
function switchPanel(name) {
  $$('.tool-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.panel === name));
  $$('.tool-panel').forEach(panel => { const active = panel.id === `panel-${name}`; panel.hidden = !active; panel.classList.toggle('active', active); });
  $(`#panel-${name}`)?.focus({preventScroll:true});
}
function deal(deckName) {
  const config = {
    behaviour: { cards: SCENARIO.behaviourCards, key: 'behaviour', label: 'BEHAVIOUR CARD', source: c => c.source, title: c => c.prompt, body: () => 'This is a prompt for the room. Play it naturally; the card does not prevent ordinary questions.', move: c => c.move },
    patient: { cards: SCENARIO.patientCards, key: 'patient', label: 'PATIENT QUESTION', source: () => 'PATIENT REPRESENTATIVE', title: c => c.prompt, body: () => 'Pause the technical discussion and consider what a patient needs to understand.', move: c => c.move },
    twists: { cards: SCENARIO.twists, key: 'twists', label: 'NEW INFORMATION', source: () => 'PUBLIC TWIST', title: c => c.title, body: c => c.prompt, move: c => c.move }
  }[deckName];
  const deck = state.decks[config.key] || { remaining: [], cycle: 0 };
  const result = drawFromDeck(config.cards, deck);
  state.decks[config.key] = result.deck;
  const card = result.card;
  state = recordCard(state, deckName, { ...card, title: config.title(card) });
  if (deckName === 'twists') $('#twist-count').textContent = `${SCENARIO.twists.length} CARDS · ${state.twistCount}/2 INTRODUCED`;
  lastCard = { deckName, card, config };
  $('#reveal-type').textContent = config.label;
  $('#reveal-source').textContent = config.source(card);
  $('#reveal-title').textContent = config.title(card);
  $('#reveal-body').textContent = config.body(card);
  $('#reveal-move').textContent = config.move(card);
  $('#card-reveal').hidden = false;
  renderHistory(); renderStats(); persist();
  $('#card-reveal').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function adjustTimer(minutes) {
  const current = remainingSeconds(state);
  state.remainingSeconds = Math.max(0, current + minutes * 60);
  if (state.status === 'running') state.timerStartedAt = Date.now();
  persist(); renderTimer(); renderStats();
}
function nextPhase(index = state.phaseIndex + 1) {
  if (index < 0 || index >= PHASES.length) return;
  const duration = phaseDurationSeconds(index);
  state = { ...state, phaseIndex: index, remainingSeconds: duration, status: 'ready', timerStartedAt: null, updatedAt: Date.now() };
  state.completed = index === PHASES.length - 1;
  persist(); renderPhases(); renderTimer(); renderStats();
}
function downloadText(text, filename, mime = 'text/markdown') {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
function exportSession() { downloadText(buildSessionExport(state, SCENARIO), 'survival-of-the-statistician-session.md'); }
function printPage(content, title) { return `<article class="print-page"><div class="print-kicker">Survival of the Statistician · The assumptions might not survive</div>${content}<div class="page-footer">FICTIONAL TEACHING MATERIAL · NOT FOR CLINICAL USE · ${esc(title)}</div></article>`; }
function showPrintPreview(content, title) {
  $('#print-content').innerHTML = content;
  $('#print-preview-title').textContent = title;
  setView('print');
  $('#print-preview-title').focus();
}
function printPublic() {
  const actionCards = SCENARIO.actionCards.map(c => `<div class="cut-card"><span class="print-kicker">STATISTICIAN ACTION</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`).join('');
  const glossary = SCENARIO.glossary.map(g => `<div class="print-fact"><strong>${esc(g.term)}</strong>${esc(g.meaning)}</div>`).join('');
  const plan = SCENARIO.finalPlanFields.map(([key,label,help]) => `<h3>${esc(label)}</h3><p>${esc(help)}</p><div class="plan-lines"></div><div class="plan-lines"></div>`).join('');
  const pages = printPage(`<h1>The Miracle Cancer Treatment</h1><p>${esc(SCENARIO.publicBrief)}</p><div class="print-notice">${esc(SCENARIO.fictionalNotice)}</div><h2>Statistician action cards</h2><div class="cut-card-grid">${actionCards}</div>`, 'PUBLIC CASE + ACTION CARDS') + printPage(`<h1>Clinical glossary</h1>${glossary}`, 'GLOSSARY') + printPage(`<h1>Consultation record</h1><p>Group: ____________________ &nbsp; Date: ____________________</p>${plan}`, 'ANALYSIS PLAN');
  showPrintPreview(pages, 'Public pack preview');
}
function printExhibits() {
  const pages = SCENARIO.exhibits.map(ex => printPage(`<h1>${esc(ex.title)}</h1><p>${esc(ex.intro)}</p><table><thead><tr>${ex.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${ex.rows.map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`, ex.title)).join('');
  showPrintPreview(pages, 'Evidence pack preview');
}
function printPrivate() {
  const selected = $$('#print-role-select input:checked').map(x => Number(x.value));
  if (!selected.length) { alert('Select at least one private role handbook before printing.'); return; }
  const pages = selected.map(i => {
    const a = state.roles[i]; const role = SCENARIO.roles[a.role];
    const facts = a.role === 'clinicians' ? [...SCENARIO.handbooks.professor, ...SCENARIO.handbooks.junior] : (SCENARIO.handbooks[a.role] || []);
    const factHtml = facts.map(f => `<div class="print-fact"><strong>${esc(f.title)}</strong><p><b>Say:</b> ${esc(f.say)}</p><p><b>What it means:</b> ${esc(f.meaning)}</p><p><b>What you know:</b> ${esc(f.know)}</p><small>Reveal when: ${esc(f.reveal)}</small></div>`).join('');
    return printPage(`<div class="role-private-banner">PRIVATE HANDBOOK · FOR ${esc(a.player.toUpperCase())} ONLY</div><h1>${esc(role.name)}</h1><h2>${esc(role.subtitle)}</h2><p><b>Your aim:</b> ${esc(role.aim)}</p><p><b>Opening line:</b> ${esc(role.voice)}</p><h2>Your briefing</h2><p>${esc(role.brief)}</p><p><b>Private context:</b> ${esc(role.private)}</p><p><b>How to play:</b> ${esc(role.disclose)}</p><h2>Your facts</h2>${factHtml}<div class="print-notice">Keep this sheet private until a relevant question is asked. Be honest. If you do not know, say so.</div>`, `PRIVATE HANDBOOK · ${role.name}`);
  }).join('');
  showPrintPreview(pages, 'Private handbook preview');
}
function resetSession() {
  confirmAction({
    title: 'Reset this session?',
    message: 'This permanently removes the saved session from this browser. Export your notes first if you need to keep them.',
    confirmText: 'Reset session',
    onConfirm: () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      state = null;
      clearSessionUI();
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
      showResumeOption();
      setView('home');
    }
  });
}
function addNote(event) {
  event.preventDefault();
  const text = $('#note-text').value;
  state = appendNote(state, $('#note-category').value || 'Note', text);
  $('#note-text').value = '';
  renderNotes(); persist();
}
function printSetup() {
  $('#setup-schedule').innerHTML = PHASES.map(p => `<div><span>${esc(p.name)}</span><span>${p.minutes} MIN</span></div>`).join('');
  updatePlayerFields();
}

// Navigation and setup
$('#new-game-button').addEventListener('click', () => { printSetup(); setView('setup'); });
$('#back-home').addEventListener('click', () => setView('home'));
$('#player-count').addEventListener('change', updatePlayerFields);
$('#player-fields').addEventListener('input', () => { if (selectedMode() === 'manual') renderManualRoles(); });
$$('input[name="assignment-mode"]').forEach(r => r.addEventListener('change', renderManualRoles));
$('#create-session').addEventListener('click', startSession);
$('#resume-button').addEventListener('click', resumeSession);
$('#help-button').addEventListener('click', () => $('#help-dialog').showModal());
$('#reset-button').addEventListener('click', resetSession);
$('#export-button').addEventListener('click', exportSession);
$('#export-plan').addEventListener('click', exportSession);
$('#export-print').addEventListener('click', exportSession);

// Timer and phases
$('#timer-toggle').addEventListener('click', () => { state = toggleTimer(state); persist(); renderTimer(); });
$('#reset-timer').addEventListener('click', () => { state.remainingSeconds = phaseDurationSeconds(); state.status = 'ready'; state.timerStartedAt = null; persist(); renderTimer(); renderStats(); });
$('#plus-time').addEventListener('click', () => adjustTimer(1));
$('#minus-time').addEventListener('click', () => adjustTimer(-1));
$('#next-phase').addEventListener('click', () => nextPhase());
$('#phase-list').addEventListener('click', e => { const button = e.target.closest('[data-phase]'); if (button) { const index = Number(button.dataset.phase); if (index <= state.phaseIndex || confirm('Skip to this phase and reset its clock?')) nextPhase(index); } });

// Tool panels
$('.brand').addEventListener('click', event => { event.preventDefault(); showResumeOption(); setView('home'); });
$('.tool-tabs').addEventListener('click', e => { const tab = e.target.closest('[data-panel]'); if (tab) switchPanel(tab.dataset.panel); });
$('#game-view').addEventListener('click', e => { const button = e.target.closest('[data-open-panel]'); if (button) switchPanel(button.dataset.openPanel); });
$('#note-form').addEventListener('submit', addNote);
$('#notes-list').addEventListener('click', e => { const b = e.target.closest('[data-delete-note]'); if (!b) return; state.notes = state.notes.filter(n => n.id !== b.dataset.deleteNote); renderNotes(); persist(); });
$('#role-cards').addEventListener('click', e => { const b = e.target.closest('[data-reveal-role]'); if (!b) return; const i = Number(b.dataset.revealRole); const facts = $(`#role-private-${i}`); facts.hidden = !facts.hidden; b.setAttribute('aria-expanded', String(!facts.hidden)); b.textContent = facts.hidden ? 'Reveal private brief' : 'Hide private brief'; });
$('#reveal-quests').addEventListener('click', () => { $('#quests-list').hidden = false; $('#quests-hint').hidden = true; $('#reveal-quests').hidden = true; });
$('#glossary-search').addEventListener('input', e => renderGlossary(e.target.value));
$('#draw-behaviour').addEventListener('click', () => deal('behaviour'));
$('#draw-patient').addEventListener('click', () => deal('patient'));
$('#draw-twist').addEventListener('click', () => deal('twists'));
$('#close-card').addEventListener('click', () => $('#card-reveal').hidden = true);
$('#hide-card').addEventListener('click', () => $('#card-reveal').hidden = true);
$('#deal-next').addEventListener('click', () => deal(lastCard?.deckName || 'behaviour'));
$('#show-hint').addEventListener('click', () => { const hint = SCENARIO.hints[hintIndex % SCENARIO.hints.length]; $('#hint-text').textContent = hint; hintIndex++; });
$('#plan-form').addEventListener('input', e => { const key = e.target.dataset.planKey; if (key) { state = updatePlan(state, key, e.target.value); persist(); } });
$('#reflection').addEventListener('input', e => { state = updatePlan(state, 'reflection', e.target.value); persist(); });
$('#save-reflection').addEventListener('click', () => { persist(); $('#save-reflection').textContent = 'Saved'; });

// Print
$('#print-public').addEventListener('click', printPublic);
$('#print-private').addEventListener('click', printPrivate);
$('#print-exhibits').addEventListener('click', printExhibits);
$('#print-now').addEventListener('click', () => window.print());
$('#close-print-preview').addEventListener('click', () => {
  setView('game');
  $('#print-public').focus();
});

// Session restore, offline support and connection state
showResumeOption();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
window.addEventListener('online', () => $('#connection-state').textContent = 'LOCAL SESSION');
window.addEventListener('offline', () => $('#connection-state').textContent = 'OFFLINE READY');
if (navigator.onLine === false) $('#connection-state').textContent = 'OFFLINE READY';
