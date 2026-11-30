import { SCENARIO } from '../data/scenario.js';
import { GAME } from '../data/game.js';
import {
  PHASES, DURATION_PLANS, planGroups, assignRoles, validatePlayerNames, createInitialState, remainingSeconds,
  toggleTimer, adjustPhaseClock, resetPhaseClock, playingSeconds, drawFromDeck, drawFromDeckSubset, appendNote, updatePlan,
  recordCard, sanitiseSession, buildSessionExport, toggleChecklist, checklistProgress, markCardDealt
} from './engine.js';
import { renderScene, renderCardReveal, cardView, sceneNudge, mergedScene, glossaryItems } from './scene.js';
import { renderDocument, renderQuickStart, renderRoleSheet } from './guide.js';
import { PRINT_ITEMS, PUBLIC_PACK, FULL_PACK, buildPrintItem, buildPrintPack, buildPlayerHandbooks } from './print.js';

const STORAGE_KEY = 'sots-session-v1';
const TEACHER_KEY = 'sots-teacher-v1';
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
let viewBeforePrint = 'home';
let focusBeforePrint = null;
let ui = { open: {}, hintText: '', hintIndex: 0, planOpen: false, present: false };
const DOC_ROUTES = ['rules', 'quickstart', 'teacher', 'gm', 'players'];
const ROLE_IDS = ['professor', 'junior', 'clinicians', 'statistician1', 'statistician2', 'patient'];
const ctx = (extra = {}) => ({ game: GAME, scenario: SCENARIO, mode: 'screen', durations: state?.phaseDurations || DURATION_PLANS[180], ...extra });

function safeStorageGet() { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } }
function safeStorageSet(value) { try { localStorage.setItem(STORAGE_KEY, value); $('#save-state').textContent = 'Saved locally'; } catch { const el = $('#save-state'); if (el) el.textContent = 'Storage unavailable'; } }
function persist() { if (state) { state.updatedAt = Date.now(); safeStorageSet(JSON.stringify(state)); renderStats(); } }
function setView(name) {
  currentView = name;
  $('#home-view').hidden = name !== 'home';
  $('#doc-view').hidden = name !== 'doc';
  $('#setup-view').hidden = name !== 'setup';
  $('#game-view').hidden = name !== 'game';
  $('#print-root').hidden = name !== 'print';
  if (name !== 'print') $('#print-content').innerHTML = '';
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (name === 'game') renderGame();
  $$('.site-nav [data-nav]').forEach(a => a.removeAttribute('aria-current'));
}
function navigate(hash) { if (location.hash !== hash) history.pushState(null, '', hash); route(); }
function loadSaved() {
  const saved = sanitiseSession(safeStorageGet());
  if (!saved || !Array.isArray(saved.roles) || saved.roles.length < 4) return null;
  // A recovered session may name twists that this scenario version no longer deals; drop them so they
  // cannot occupy a preparation slot or render an empty panel.
  saved.preparedTwists = (saved.preparedTwists || []).filter(id => SCENARIO.twists.some(twist => twist.id === id));
  return saved;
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
  ui = { open: {}, hintText: '', hintIndex: 0, planOpen: false, present: false };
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
  state = createInitialState(SCENARIO.id, roles.length, Date.now(), Number($('#session-length').value) || 180);
  state.roles = roles;
  state.decks = { behaviour: { remaining: SCENARIO.behaviourCards.map(c => c.id), cycle: 1 }, patient: { remaining: SCENARIO.patientCards.map(c => c.id), cycle: 1 }, twists: { remaining: SCENARIO.twists.map(c => c.id), cycle: 1 } };
  clearSessionUI();
  persist();
  navigate('#game');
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
  const has = Boolean(state || loadSaved());
  $('#resume-button').hidden = !has;
  $('#nav-game').hidden = !has;
}
function resumeSession() {
  if (!state && !loadSaved()) { alert('There is no recoverable session in this browser.'); return; }
  navigate('#game');
}
function currentPhaseMinutes(index = state.phaseIndex) { return state.phaseDurations?.[index] ?? PHASES[index].minutes; }
function phaseDurationSeconds(index = state.phaseIndex) { return currentPhaseMinutes(index) * 60; }
function renderPhases() {
  $('#phase-list').innerHTML = PHASES.map((phase, i) => `<li class="${i === state.phaseIndex ? 'active' : ''} ${i < state.phaseIndex ? 'complete' : ''}"><button type="button" data-phase="${i}" aria-current="${i === state.phaseIndex ? 'step' : 'false'}"><span class="phase-number">${String(i+1).padStart(2,'0')}</span><span>${esc(phase.name)}</span></button></li>`).join('');
  $('#phase-progress').textContent = `${String(state.phaseIndex+1).padStart(2,'0')} / 09`;
  $('#phase-overline').textContent = `PHASE ${String(state.phaseIndex+1).padStart(2,'0')} · ${currentPhaseMinutes()} MINUTES`;
  $('#current-phase-title').textContent = PHASES[state.phaseIndex].name;
  $('#phase-detail').textContent = GAME.scenes[PHASES[state.phaseIndex].id].act;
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
  if (seconds === 0 && state.status === 'running') { state = { ...state, status: 'paused', remainingSeconds: 0, timerStartedAt: null, phasePlayingSeconds: playingSeconds(state) }; persist(); $('#timer-toggle').textContent = 'Start timer'; }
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
  const legacy = { behaviour: [], patient: [], twists: SCENARIO.legacyTwists || [] };
  $('#card-history').innerHTML = state.dealtCards.slice().reverse().map(item => {
    const card = decks[item.deck]?.find(candidate => candidate.id === item.cardId);
    const old = legacy[item.deck]?.find(candidate => candidate.id === item.cardId);
    const source = item.deck === 'behaviour' ? card?.source : item.deck === 'patient' ? 'Patient representative' : 'Public twist';
    // Card text is snapshotted at deal time, so editing the scenario cannot rewrite what already happened.
    const prompt = item.prompt ?? card?.prompt ?? old?.prompt;
    const move = item.move ?? card?.move ?? old?.move;
    const content = prompt
      ? `<p class="small-muted">${esc(source)}</p><p>${esc(prompt)}</p>${move ? `<p><strong>How to play:</strong> ${esc(move)}</p>` : ''}`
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
  renderPhases(); renderTimer(); renderStats(); $('#twist-count').textContent = `${SCENARIO.twists.length} CARDS · ${state.twistCount || 0}/2 INTRODUCED`; renderNotes(); renderRoles(); renderGlossary($('#glossary-search')?.value || ''); renderQuests(); renderHistory(); renderExhibits(); renderPlan(); renderDebrief(); renderSceneView(); renderGamePrintCentre();
  if (state.plan.reflection) $('#reflection').value = state.plan.reflection;
  if (!timerInterval) timerInterval = window.setInterval(() => { if (state?.status === 'running' && currentView === 'game') { renderTimer(); renderStats(); tickNudge(); if (Date.now() - (state.lastPersistAt || 0) > 5000) { state.lastPersistAt = Date.now(); persist(); } } }, 1000);
}
function switchPanel(name) {
  $$('.tool-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.panel === name));
  $$('.tool-panel').forEach(panel => { const active = panel.id === `panel-${name}`; panel.hidden = !active; panel.classList.toggle('active', active); });
  $('#tool-back').hidden = name === 'scene';
  if (name === 'plan') {
    const gated = state && state.phaseIndex < PHASES.findIndex(p => p.id === 'prelim') && !ui.planOpen;
    $('#plan-gate').hidden = !gated;
    $('#plan-body').hidden = Boolean(gated);
  }
  $(`#panel-${name}`)?.focus({preventScroll:true});
}
function tickNudge() {
  const el = $('.scene-nudge');
  if (el) el.textContent = sceneNudge(state, mergedScene(PHASES[state.phaseIndex].id, ctx()));
}
function renderSceneView() {
  if (!state) return;
  const root = $('#scene-root');
  const openStates = new Set($$('details[data-details]', root).filter(d => d.open).map(d => d.dataset.details));
  const active = document.activeElement?.dataset?.action;
  root.innerHTML = renderScene(state, ctx(), ui);
  $$('details[data-details]', root).forEach(d => { if (openStates.has(d.dataset.details)) d.open = true; });
  if (ui.open.print) renderPrintCentre(root.querySelector('[id="scene-print-centre"]'), { withSession: true });
  if (active) $(`[data-action="${active}"]`, root)?.focus({ preventScroll: true });
}
function deckCards() { return { behaviour: SCENARIO.behaviourCards, patient: SCENARIO.patientCards, twists: SCENARIO.twists }; }
function drawCard(deckName, predicate, exclude = []) {
  const cards = deckCards()[deckName];
  const deck = state.decks[deckName] || { remaining: [], cycle: 0 };
  const result = predicate ? drawFromDeckSubset(cards, deck, predicate, Math.random, exclude) : drawFromDeck(cards, deck);
  state.decks[deckName] = result.deck;
  return result.card;
}
// Hiding a card is one operation, whichever interface asked for it: the saved session, the advanced
// reveal and the guided scene must agree, or the card reappears on the next render.
function hideCard() {
  if (!state) return;
  state.currentCard = null;
  ui.present = false;
  persist();
  const reveal = $('#card-reveal');
  if (reveal) reveal.hidden = true;
  renderSceneView();
}
// Keep the advanced reveal in step with the card that is actually on the table, whichever interface
// drew it, so a guided draw can never leave an older card's text showing in the Cards panel.
function refreshReveal(deckName, card) {
  const view = cardView(deckName, card, ctx());
  lastCard = { deckName, card };
  $('#reveal-type').textContent = view.label;
  $('#reveal-source').textContent = deckName === 'behaviour' ? `Show only to: ${card.source}` : deckName === 'patient' ? 'PATIENT REPRESENTATIVE' : 'PUBLIC TWIST';
  $('#reveal-title').textContent = view.headline;
  $('#reveal-body').textContent = view.body;
  $('#reveal-move').textContent = view.move;
  $('#card-reveal').hidden = false;
  const count = $('#twist-count');
  if (count) count.textContent = `${SCENARIO.twists.length} CARDS · ${state.twistCount || 0}/2 INTRODUCED`;
}

function showCard(deckName, card) {
  state = recordCard(state, deckName, { ...card, title: deckName === 'twists' ? card.title : card.prompt });
  if (deckName !== 'twists') state = markCardDealt(state);
  state.currentCard = { deck: deckName, cardId: card.id };
  persist(); renderHistory(); renderStats();
  refreshReveal(deckName, card);
}
function sceneAction(button) {
  const action = button.dataset.action;
  if (action === 'draw') showCard(button.dataset.deck, drawCard(button.dataset.deck));
  else if (action === 'prepareTwist') {
    const prepared = (state.preparedTwists || []).filter(id => SCENARIO.twists.some(twist => twist.id === id));
    if (prepared.length >= 2) { ui.notice = 'Two twists are already prepared. That is plenty.'; }
    else {
      const kind = button.dataset.kind;
      const revealed = (state.dealtCards || []).filter(item => item.deck === 'twists').map(item => item.cardId);
      const card = drawCard('twists', t => t.kind === kind, [...(state.preparedTwists || []), ...revealed]);
      if (card) { state.preparedTwists = [...(state.preparedTwists || []), card.id]; persist(); }
      else { ui.notice = `No unused ${kind === 'change-of-question' ? 'change-of-question' : 'new-information'} twist is left in this pass. Prepare the other kind, reveal a prepared twist, or wait until the deck recycles.`; }
    }
  } else if (action === 'unprepare-twist') {
    state.preparedTwists = state.preparedTwists.filter(id => id !== button.dataset.id);
    const deck = state.decks.twists; if (deck && !deck.remaining.includes(button.dataset.id)) deck.remaining.push(button.dataset.id); persist();
  } else if (action === 'revealTwist') {
    let card;
    const prepared = (state.preparedTwists || []).filter(id => SCENARIO.twists.some(t => t.id === id));
    if (prepared.length) { const id = prepared[0]; state.preparedTwists = prepared.slice(1); card = SCENARIO.twists.find(t => t.id === id); }
    else { state.preparedTwists = []; card = drawCard('twists'); }
    showCard('twists', card);
  } else if (action === 'hide-card') { hideCard(); return; }
  else if (action === 'present') { ui.present = true; }
  else if (action === 'present-close') { ui.present = false; }
  else if (action === 'next-hint') { ui.hintIndex++; ui.hintText = SCENARIO.hints[ui.hintIndex % SCENARIO.hints.length]; }
  else if (action === 'toggle') {
    const target = button.dataset.target;
    if (target === 'plan') { ui.planOpen = true; switchPanel('plan'); return; }
    ui.open[target] = !ui.open[target];
    if (target === 'hint' && ui.open.hint && !ui.hintText) ui.hintText = SCENARIO.hints[ui.hintIndex % SCENARIO.hints.length];
  } else if (action === 'print-role') showPrintPreview(buildPlayerHandbooks([state.roles[Number(button.dataset.index)]], printCtx()), 'Private handbook preview');
  else if (action === 'next') { nextPhase(); window.scrollTo({ top: 0, behavior: 'instant' }); return; }
  else if (action === 'export') { exportSession(); return; }
  renderSceneView();
}
function deal(deckName) {
  showCard(deckName, drawCard(deckName));
  renderSceneView();
  $('#card-reveal').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function adjustTimer(minutes) {
  state = adjustPhaseClock(state, minutes);
  persist(); renderTimer(); renderStats();
}

function resetTimer() {
  state = resetPhaseClock(state);
  persist(); renderTimer(); renderStats(); renderSceneView();
}
function nextPhase(index = state.phaseIndex + 1) {
  if (index < 0 || index >= PHASES.length) return;
  const duration = phaseDurationSeconds(index);
  state = { ...state, phaseIndex: index, remainingSeconds: duration, status: 'ready', timerStartedAt: null, updatedAt: Date.now() };
  state.completed = index === PHASES.length - 1;
  state.currentCard = null;
  ui.open = {};
  ui.present = false;
  $('#card-reveal').hidden = true;
  persist(); renderPhases(); renderTimer(); renderStats(); renderSceneView(); switchPanel('scene');
}
function downloadText(text, filename, mime = 'text/markdown') {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
function exportSession() { downloadText(buildSessionExport(state, SCENARIO), 'survival-of-the-statistician-session.md'); }
const printCtx = () => ctx({ mode: 'print' });
function showPrintPreview(content, title) {
  viewBeforePrint = currentView === 'print' ? viewBeforePrint : currentView;
  focusBeforePrint = document.activeElement;
  $('#print-content').innerHTML = content;
  $('#print-preview-title').textContent = title;
  setView('print');
  $('#print-preview-title').focus();
}
function printPublic() { showPrintPreview(buildPrintPack(PUBLIC_PACK, printCtx()), 'Public pack preview'); }
function printExhibits() { showPrintPreview(buildPrintItem('exhibits', printCtx()), 'Evidence pack preview'); }
function printPrivate() {
  const selected = $$('#print-role-select input:checked').map(x => Number(x.value));
  if (!selected.length) { alert('Select at least one private role handbook before printing.'); return; }
  showPrintPreview(buildPlayerHandbooks(selected.map(i => state.roles[i]), printCtx()), 'Private handbook preview');
}
function closePrintPreview() {
  if (viewBeforePrint === 'game') { setView('game'); $('#print-public').focus(); return; }
  if (viewBeforePrint === 'doc') { setView('doc'); } else route();
  if (focusBeforePrint?.isConnected) focusBeforePrint.focus();
}

// Print centre: every printable item, usable without a session.
function renderPrintCentre(container, { withSession = false } = {}) {
  if (!container) return;
  const group = (vis, heading, note) => `<fieldset class="pc-group"><legend>${heading}</legend><p class="small-muted">${note}</p>${PRINT_ITEMS.filter(i => i.visibility === vis).map(i => `<div class="pc-row"><label><input type="checkbox" data-pc-item="${i.id}"> ${esc(i.title)}</label><button class="text-button" type="button" data-print-item="${i.id}">Preview</button></div>`).join('')}</fieldset>`;
  container.innerHTML = `<div class="print-centre">
    <div class="pc-packs"><button class="button button-dark" type="button" data-pc-pack="public">Public pack</button><button class="button button-dark" type="button" data-pc-pack="full">Complete print pack</button><button class="button button-outline" type="button" data-pc-selected>Preview selected items</button></div>
    <p class="small-muted">The public pack is the quick-start sheet, case file, action cards and glossary. The complete pack adds the rulebook, worksheet, exhibits and every private handbook, with a divider before the private pages. Use your print dialogue’s “Copies” setting for several groups.</p>
    <div class="pc-groups">${group('public', 'Public — for the table', 'Safe for everyone to see. The worksheet and exhibits are best handed over only when the game asks for them.')}${group('private', 'Private — hand out individually', 'Each sheet belongs to one player. Do not leave these on the table.')}${group('teacher', 'Teacher only', 'Not for groups. The answer key contains spoilers.')}</div></div>`;
}
function renderGamePrintCentre() { renderPrintCentre($('#game-print-centre')); }
function previewItems(ids, title) { showPrintPreview(buildPrintPack(ids, printCtx()), title); }
document.addEventListener('click', event => {
  const single = event.target.closest('[data-print-item]');
  if (single) { const item = PRINT_ITEMS.find(i => i.id === single.dataset.printItem); previewItems([single.dataset.printItem], `${item?.title || 'Print'} preview`); return; }
  const pack = event.target.closest('[data-pc-pack]');
  if (pack) { pack.dataset.pcPack === 'full' ? previewItems(FULL_PACK, 'Complete print pack preview') : previewItems(PUBLIC_PACK, 'Public pack preview'); return; }
  if (event.target.closest('[data-pc-selected]')) {
    const scope = event.target.closest('.print-centre');
    const ids = $$('[data-pc-item]:checked', scope).map(i => i.dataset.pcItem);
    if (!ids.length) { alert('Tick at least one item first.'); return; }
    previewItems(ids, 'Selected items preview');
  }
});

// Documents: rules, quick-start, teacher guide, game master handbook, players
const DOC_META = {
  rules: { title: 'How to play', audience: 'For everyone. About five minutes. Contains no spoilers for the scenario.', printItems: [['rules', 'Print the rulebook'], ['quickstart', 'Print the quick-start sheet']] },
  quickstart: { title: 'Quick-start sheet', audience: 'Public. One page. Keep it on the table while you play.', printItems: [['quickstart', 'Print on one A4 page']] },
  teacher: { title: 'Prepare the game', audience: 'For the teacher. No game session needed. Contains the answer key, collapsed at the end.', printItems: [['teacher', 'Print this guide']] },
  gm: { title: 'Game master handbook', audience: 'For whoever plays the patient representative. First-timers welcome. Other players do not need to read this.', printItems: [['gm', 'Print this handbook']] },
  players: { title: 'Players: find your role', audience: 'For professors, junior doctors and statisticians. You need only your own role sheet.', printItems: [] }
};
function docSwitch(active) {
  return DOC_ROUTES.map(r => `<a href="#${r}" ${r === active ? 'aria-current="page"' : ''}>${esc(r === 'quickstart' ? 'Quick-start' : r === 'gm' ? 'Game master' : r === 'rules' ? 'How to play' : r === 'teacher' ? 'Teacher' : 'Players')}</a>`).join('');
}
function showDocFrame(name, title, audience, actionsHtml, bodyHtml) {
  $('#doc-title').textContent = title;
  $('#doc-audience').textContent = audience;
  $('#doc-switch').innerHTML = docSwitch(name);
  $('#doc-actions').innerHTML = actionsHtml;
  $('#doc-content').innerHTML = bodyHtml;
  setView('doc');
  $$('.site-nav [data-nav]').forEach(a => { if (a.dataset.nav === name) a.setAttribute('aria-current', 'page'); });
  $('#doc-title').focus({ preventScroll: true });
}
const printButtons = meta => meta.printItems.map(([id, label]) => `<button class="button button-outline button-small" type="button" data-print-item="${id}">${esc(label)} ↗</button>`).join('');
function showDoc(name) {
  const meta = DOC_META[name];
  const c = ctx({ prefix: name });
  let body = '';
  if (name === 'rules') body = `<div class="doc-lede"><p>${esc(GAME.strapline)} A face-to-face role-playing game, supported by one digital console per group. Read this once, then start.</p></div>${renderDocument(GAME.rulebook, c, { toc: true })}<div class="doc-cta"><button class="button button-primary" type="button" data-go="#setup">Start playing →</button><a class="button button-outline" href="#players">Where do I find my role sheet?</a></div>`;
  else if (name === 'quickstart') body = `<div class="quick-screen">${renderQuickStart(c)}</div>`;
  else if (name === 'gm') body = `<aside class="callout"><strong>Private to the game master</strong><p>This handbook does not contain other players’ role sheets, but players have no need to read it. You do not need to know the statistics or any “right answer”.</p></aside>${renderDocument(GAME.gm, c, { toc: true })}<div class="doc-cta"><button class="button button-primary" type="button" data-go="#setup">Start a session →</button></div>`;
  else if (name === 'teacher') body = renderDocument(GAME.teacher, c, { toc: true });
  else body = renderPlayersPage();
  showDocFrame(name, meta.title, meta.audience, printButtons(meta), body);
  if (name === 'teacher') initTeacherPage();
}
function renderPlayersPage() {
  const names = { professor: 'Professor', junior: 'Junior doctor', clinicians: 'Both clinicians (four-player group)', statistician1: 'Statistician 1', statistician2: 'Statistician 2', patient: 'Patient representative / game master' };
  return `<div class="doc-lede"><p>Your role sheet is private. You can read it here, on your own phone, or on paper. You only need your own: no rulebook, no console, and certainly nobody else’s sheet. A quick look at <a href="#rules">How to play</a> first is a good idea.</p></div>
    <ol class="player-steps"><li>Agree roles (at random, or by agreement). Four players? One person plays both clinicians.</li><li>Open your own sheet below, or take the paper copy. Sit so nobody can read over your shoulder.</li><li>Read it, then wait for the game master to start the consultation.</li></ol>
    <div class="role-pick">${ROLE_IDS.map(id => `<a class="role-pick-card" href="#role/${id}"><strong>${esc(names[id])}</strong><span>${esc(SCENARIO.roles[id].oneLine || SCENARIO.roles[id].subtitle || '')}</span></a>`).join('')}</div>
    <p class="doc-note">Game master: you will also want the <a href="#gm">game master handbook</a>.</p>`;
}
function showRole(id) {
  const role = SCENARIO.roles[id];
  const body = `<div class="role-gate" id="role-gate"><span class="pill pill-private">PRIVATE</span><h2>${esc(role.name)}</h2><p>You are about to read private information for this role only. Make sure nobody else at the table is looking at your screen, and do not read another player’s sheet.</p><button class="button button-primary" type="button" data-show-role="${id}">Show my role sheet</button> <a class="button button-outline" href="#players">Choose a different role</a></div><div id="role-sheet" hidden></div>`;
  showDocFrame('players', `Role sheet: ${role.name}`, 'Private. Only for the player taking this role.', `<button class="button button-outline button-small" type="button" data-print-item="role-${id}">Print this sheet ↗</button>`, body);
}
function initTeacherPage() {
  const input = document.getElementById('class-size');
  const result = document.getElementById('group-result');
  const update = () => {
    const n = Number(input.value);
    const plan = planGroups(n);
    if (plan) result.textContent = `${n} students: ${plan.fives} group${plan.fives === 1 ? '' : 's'} of five${plan.fours ? ` and ${plan.fours} of four` : ''} (${plan.groups} group${plan.groups === 1 ? '' : 's'}, ${plan.groups} device${plan.groups === 1 ? '' : 's'}).`;
    else { const near = [-3, -2, -1, 1, 2, 3].map(d => n + d).filter(m => planGroups(m)); result.textContent = `${n} students cannot be split into groups of four and five. Nearby sizes that work: ${near.join(', ') || 'none'}. Alternatively, ask a student to observe, or run one group of three with the clinicians combined and the teacher helping.`; }
  };
  input.addEventListener('input', update); update();
  renderPrintCentre(document.getElementById('print-centre'));
  let done = [];
  try { done = JSON.parse(localStorage.getItem(TEACHER_KEY) || '[]'); } catch {}
  const boxes = $$('[data-teacher-check]');
  const progress = () => { document.getElementById('teacher-check-progress').textContent = `${boxes.filter(b => b.checked).length} of ${boxes.length} done. Saved on this device.`; };
  boxes.forEach((box, i) => { box.checked = Boolean(done[i]); box.addEventListener('change', () => { try { localStorage.setItem(TEACHER_KEY, JSON.stringify(boxes.map(b => b.checked))); } catch {} progress(); }); });
  progress();
}
function route() {
  const [name, arg] = location.hash.replace(/^#/, '').split('/');
  if (name === 'main') return;
  if (DOC_ROUTES.includes(name)) return showDoc(name);
  if (name === 'role' && ROLE_IDS.includes(arg)) return showRole(arg);
  if (name === 'setup') { printSetup(); return setView('setup'); }
  if (name === 'game') {
    if (!state) state = loadSaved();
    if (state) { const fresh = currentView !== 'game'; setView('game'); if (fresh) switchPanel('scene'); showResumeOption(); return; }
  }
  showResumeOption();
  setView('home');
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
      ui = { open: {}, hintText: '', hintIndex: 0, planOpen: false, present: false };
      showResumeOption();
      navigate('#home');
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
  const plan = DURATION_PLANS[Number($('#session-length').value)] || DURATION_PLANS[180];
  $('#setup-schedule').innerHTML = PHASES.map((p, i) => `<div><span>${esc(p.name)}</span><span>${plan[i]} MIN</span></div>`).join('');
  updatePlayerFields();
}

// Navigation and setup
$('#new-game-button').addEventListener('click', () => navigate('#setup'));
$('#back-home').addEventListener('click', () => navigate('#home'));
$('#session-length').addEventListener('change', printSetup);
$('#nav-game').addEventListener('click', () => navigate('#game'));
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
$('#reset-timer').addEventListener('click', resetTimer);
$('#plus-time').addEventListener('click', () => adjustTimer(1));
$('#minus-time').addEventListener('click', () => adjustTimer(-1));
$('#next-phase').addEventListener('click', () => nextPhase());
$('#phase-list').addEventListener('click', e => { const button = e.target.closest('[data-phase]'); if (button) { const index = Number(button.dataset.phase); if (index <= state.phaseIndex || confirm('Skip to this phase and reset its clock?')) nextPhase(index); } });

// Tool panels
$('.brand').addEventListener('click', event => { event.preventDefault(); navigate('#home'); });
$('.tool-tabs').addEventListener('click', e => { const tab = e.target.closest('[data-panel]'); if (tab) switchPanel(tab.dataset.panel); });
$('#game-view').addEventListener('click', e => { const button = e.target.closest('[data-open-panel]'); if (button) switchPanel(button.dataset.openPanel); });
$('#plan-gate-open').addEventListener('click', () => { ui.planOpen = true; switchPanel('plan'); });

// Guided scene
const sceneRoot = $('#scene-root');
sceneRoot.addEventListener('click', e => { const button = e.target.closest('[data-action]'); if (button) sceneAction(button); });
sceneRoot.addEventListener('change', e => {
  const box = e.target.closest('[data-check]');
  if (!box) return;
  state = toggleChecklist(state, PHASES[state.phaseIndex].id, Number(box.dataset.check));
  persist();
  const p = checklistProgress(state, PHASES[state.phaseIndex].id, $$('[data-check]', sceneRoot).length);
  $('.task-progress', sceneRoot).textContent = `${p.done} of ${p.total} done`;
});
sceneRoot.addEventListener('input', e => { if (e.target.matches('.scene-glossary-search')) $('.scene-glossary-list', sceneRoot).innerHTML = glossaryItems(SCENARIO, e.target.value); });
sceneRoot.addEventListener('submit', e => {
  e.preventDefault();
  const input = $('.scene-note-text', sceneRoot);
  state = appendNote(state, `Act ${PHASES[state.phaseIndex].name}`, input.value);
  persist(); renderSceneView(); renderNotes();
});

// Documents and role sheets
$('#doc-view').addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (go) { navigate(go.dataset.go); return; }
  const scroll = e.target.closest('[data-scroll]');
  if (scroll) { e.preventDefault(); document.getElementById(scroll.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' }); return; }
  const show = e.target.closest('[data-show-role]');
  if (show) {
    const sheet = document.getElementById('role-sheet');
    sheet.innerHTML = renderRoleSheet(show.dataset.showRole, ctx());
    sheet.hidden = false; document.getElementById('role-gate').hidden = true;
    sheet.insertAdjacentHTML('beforeend', '<p class="doc-cta"><button class="button button-outline" type="button" data-go="#players">Hide and finish</button></p>');
    sheet.scrollIntoView();
  }
});
$('#note-form').addEventListener('submit', addNote);
$('#notes-list').addEventListener('click', e => { const b = e.target.closest('[data-delete-note]'); if (!b) return; state.notes = state.notes.filter(n => n.id !== b.dataset.deleteNote); renderNotes(); persist(); });
$('#role-cards').addEventListener('click', e => { const b = e.target.closest('[data-reveal-role]'); if (!b) return; const i = Number(b.dataset.revealRole); const facts = $(`#role-private-${i}`); facts.hidden = !facts.hidden; b.setAttribute('aria-expanded', String(!facts.hidden)); b.textContent = facts.hidden ? 'Reveal private brief' : 'Hide private brief'; });
$('#reveal-quests').addEventListener('click', () => { $('#quests-list').hidden = false; $('#quests-hint').hidden = true; $('#reveal-quests').hidden = true; });
$('#glossary-search').addEventListener('input', e => renderGlossary(e.target.value));
$('#draw-behaviour').addEventListener('click', () => deal('behaviour'));
$('#draw-patient').addEventListener('click', () => deal('patient'));
$('#draw-twist').addEventListener('click', () => deal('twists'));
$('#close-card').addEventListener('click', hideCard);
$('#hide-card').addEventListener('click', hideCard);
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
$('#close-print-preview').addEventListener('click', closePrintPreview);

// Session restore, offline support and connection state
window.addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
window.addEventListener('online', () => $('#connection-state').textContent = 'LOCAL SESSION');
window.addEventListener('offline', () => $('#connection-state').textContent = 'OFFLINE READY');
if (navigator.onLine === false) $('#connection-state').textContent = 'OFFLINE READY';
