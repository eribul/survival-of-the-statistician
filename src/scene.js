// Renders the guided scene for the current phase. Pure functions: state in, HTML out.
import { PHASES, checklistKey, checklistProgress, minutesSinceLastCard, remainingSeconds } from './engine.js';
import { esc } from './guide.js';

const DECK_KEY = { behaviour: 'behaviour', patient: 'patient', twists: 'twists' };
const DECK_CARDS = scenario => ({ behaviour: scenario.behaviourCards, patient: scenario.patientCards, twists: scenario.twists });
const KIND_LABEL = { 'new-information': 'New information', 'change-of-question': 'Change of question' };

export function mergedScene(phaseId, ctx) {
  const base = ctx.game.scenes[phaseId];
  const extra = ctx.scenario.sceneExtras?.[phaseId] || {};
  return { ...base, say: [...base.say, ...(extra.say || [])], stall: [...base.stall, ...(extra.stall || [])] };
}

export function cardView(deck, card, ctx) {
  const mech = ctx.game.cardTypes.find(c => c.id === (deck === 'twists' ? 'twists' : deck));
  const views = {
    behaviour: { label: 'BEHAVIOUR CARD', headline: card.prompt, body: `Show this only to: ${card.source}. Do not read it aloud.`, move: card.move },
    patient: { label: 'PATIENT QUESTION', headline: card.prompt, body: 'Read this aloud, in character as the patient representative.', move: card.move },
    twists: { label: `TWIST · ${(KIND_LABEL[card.kind] || 'New information').toUpperCase()}`, headline: card.title, body: card.prompt, move: card.move }
  }[deck];
  return { ...views, mech };
}

export function renderCardReveal(deck, card, ctx, { scene = false } = {}) {
  const v = cardView(deck, card, ctx);
  const vis = ctx.game.visibilityLabels[v.mech.visibility];
  return `<div class="scene-card scene-card-${esc(deck)}" role="group" aria-label="${esc(v.label)}">
    <div class="reveal-top"><span class="section-index">${esc(v.label)}</span><span class="pill ${v.mech.visibility === 'public' ? 'pill-public' : 'pill-private'}">${esc(vis)}</span></div>
    <h3>${esc(v.headline)}</h3><p>${esc(v.body)}</p>
    <dl class="card-rules"><div><dt>Who sees it</dt><dd>${esc(v.mech.receivedBy)}</dd></div><div><dt>Say it aloud?</dt><dd>${esc(v.mech.aloud)}</dd></div><div><dt>Afterwards</dt><dd>${esc(v.mech.after)}</dd></div></dl>
    <p class="reveal-move"><strong>Game master note:</strong> ${esc(v.move)}</p>
    ${scene ? `<div class="reveal-actions"><button class="button button-outline button-small" type="button" data-action="hide-card">Hide card</button></div>` : ''}</div>`;
}

export function sceneNudge(state, scene, now = Date.now()) {
  const left = remainingSeconds(state, now);
  if (state.status === 'ready') return 'The clock has not started. Press “Start timer” when everyone is ready.';
  if (left === 0) return 'Time is up for this act. Wrap up in a couple of minutes, add time with +, or move on.';
  if (scene.cards && state.status === 'running') {
    const since = minutesSinceLastCard(state, now);
    if (since >= scene.cards.every) return `It has been ${since} minutes since the last card. A good moment to draw one.`;
    return `Next card in about ${scene.cards.every - since} min. Draw sooner if the talk flags.`;
  }
  return '';
}

function exhibitHtml(ex) {
  return `<details class="scene-exhibit"><summary>${esc(ex.title)}</summary><p>${esc(ex.intro)}</p><div class="table-wrap"><table><thead><tr>${ex.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${ex.rows.map(row => `<tr>${row.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
}

function renderActionButton(action, state, ctx) {
  const hint = action.when ? `<small>${esc(action.when)}</small>` : '';
  let data = `data-action="${esc(action.type)}"`;
  let label = esc(action.label);
  let extra = '';
  if (action.type === 'draw') {
    const left = (state.decks?.[DECK_KEY[action.deck]]?.remaining || []).length;
    data += ` data-deck="${esc(action.deck)}"`;
    extra = `<span class="count">${left} left in this pass</span>`;
  } else if (action.type === 'prepareTwist') {
    data += ` data-kind="${esc(action.kind)}"`;
  } else if (action.type === 'revealTwist') {
    extra = `<span class="count">${(state.preparedTwists || []).length} prepared · ${state.twistCount || 0} of 2 revealed</span>`;
  } else if (['print', 'brief', 'roles', 'exhibits', 'glossary', 'debrief', 'key', 'quests', 'hint', 'notes', 'plan'].includes(action.type)) {
    data = `data-action="toggle" data-target="${esc(action.type)}"`;
  }
  const primary = ['draw', 'revealTwist', 'prepareTwist'].includes(action.type);
  return `<div class="scene-action"><button class="button ${primary ? 'button-dark' : 'button-outline'}" type="button" ${data}>${label}</button>${extra}${hint}</div>`;
}

function renderOutput(state, ctx, ui) {
  const parts = [];
  if (state.currentCard) {
    const card = DECK_CARDS(ctx.scenario)[state.currentCard.deck]?.find(c => c.id === state.currentCard.cardId);
    if (card) parts.push(renderCardReveal(state.currentCard.deck, card, ctx, { scene: true }));
  }
  const { scenario } = ctx;
  if ((state.preparedTwists || []).length) {
    const twists = state.preparedTwists.map(id => scenario.twists.find(t => t.id === id)).filter(Boolean);
    parts.push(`<div class="scene-panel"><h4>Prepared twists <span class="pill pill-private">GAME MASTER ONLY</span></h4><p class="small-muted">Do not read these aloud before Act VI.</p>${twists.map(t => `<div class="prepared-twist"><strong>${esc(t.title)}</strong> <em>${esc(KIND_LABEL[t.kind])}</em><p>${esc(t.prompt)}</p><p class="small-muted">${esc(t.move)}</p><button class="text-button" type="button" data-action="unprepare-twist" data-id="${esc(t.id)}">Put back</button></div>`).join('')}</div>`);
  }
  const open = ui.open || {};
  if (ui.notice) { parts.push(`<p class="callout">${esc(ui.notice)}</p>`); ui.notice = ''; }
  if (open.print) parts.push(`<div class="scene-panel"><h4>Print materials</h4><div id="scene-print-centre"></div></div>`);
  if (open.brief) parts.push(`<div class="scene-panel"><h4>Public case file <span class="pill pill-public">PUBLIC</span></h4><p>${esc(scenario.setting)}</p><p>${esc(scenario.publicBrief)}</p><p class="small-muted">${esc(scenario.fictionalNotice)}</p></div>`);
  if (open.roles) parts.push(`<div class="scene-panel"><h4>Who is playing whom <span class="pill pill-private">PRIVATE SHEETS</span></h4><ul class="role-list">${state.roles.map((a, i) => `<li><strong>${esc(a.player)}</strong> — ${esc(scenario.roles[a.role]?.name || a.role)} <button class="text-button" type="button" data-action="print-role" data-index="${i}">Print their sheet</button></li>`).join('')}</ul><p class="small-muted">Players may also read their own sheet on their own phone: open the site and choose “Players”. Never read another player’s sheet.</p></div>`);
  if (open.exhibits) parts.push(`<div class="scene-panel"><h4>Evidence <span class="pill pill-public">PUBLIC ONCE SHOWN</span></h4><p class="small-muted">Fictional extracts. Look at what fields mean; do not calculate.</p>${scenario.exhibits.map(exhibitHtml).join('')}</div>`);
  if (open.glossary) parts.push(`<div class="scene-panel"><h4>Clinical glossary <span class="pill pill-public">PUBLIC</span></h4><label class="sr-only" for="scene-glossary-q">Search glossary</label><input id="scene-glossary-q" class="search-input scene-glossary-search" placeholder="Search a term…"><div class="glossary-list scene-glossary-list">${glossaryItems(scenario, '')}</div></div>`);
  if (open.hint) parts.push(`<div class="scene-panel"><h4>Hint <span class="pill pill-private">GAME MASTER</span></h4><p class="hint-text">${esc(ui.hintText || scenario.hints[0])}</p><p class="small-muted">Say it as a question, in your own words. A hint is a nudge, not an answer.</p><button class="button button-outline button-small" type="button" data-action="next-hint">Another hint</button></div>`);
  if (open.notes) parts.push(`<div class="scene-panel"><h4>Quick note</h4><form class="scene-note-form"><label class="sr-only" for="scene-note-text">Note</label><input id="scene-note-text" class="scene-note-text" maxlength="400" placeholder="A question, decision or unresolved issue…"><button class="button button-outline button-small" type="submit">Add note</button></form><p class="small-muted">${state.notes.length} saved so far. Notes appear in the exported record.</p></div>`);
  if (open.quests) parts.push(`<div class="scene-panel"><h4>Side quests, revealed</h4>${scenario.sideQuests.map(q => `<p><strong>${esc(scenario.roles[q.role]?.name || q.role)} — ${esc(q.title)}.</strong> ${esc(q.task)}</p>`).join('')}</div>`);
  if (open.debrief) parts.push(`<div class="scene-panel"><h4>Debrief questions</h4><ol>${scenario.debrief.map(q => `<li>${esc(q)}</li>`).join('')}</ol><h4>The consultation experience</h4><ul>${ctx.game.debriefExperience.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>`);
  if (open.key) parts.push(`<div class="scene-panel"><h4>Teacher key <span class="pill pill-private">SPOILERS</span></h4><p class="small-muted">${esc(ctx.game.teacherKeyNote)}</p><ol>${scenario.teacherKey.map(k => `<li>${esc(k)}</li>`).join('')}</ol></div>`);
  return parts.join('');
}

export function glossaryItems(scenario, query) {
  const q = query.trim().toLowerCase();
  const items = scenario.glossary.filter(x => `${x.term} ${x.meaning}`.toLowerCase().includes(q));
  return items.map(item => `<div class="glossary-item"><strong>${esc(item.term)}</strong><p>${esc(item.meaning)}</p></div>`).join('') || '<p class="empty-state">No glossary entry matches that search.</p>';
}

export function renderScene(state, ctx, ui = {}) {
  const phase = PHASES[state.phaseIndex];
  const scene = mergedScene(phase.id, ctx);
  const progress = checklistProgress(state, phase.id, scene.tasks.length);
  const next = PHASES[state.phaseIndex + 1];
  const nextScene = next ? ctx.game.scenes[next.id] : null;
  const minutes = state.phaseDurations?.[state.phaseIndex] ?? phase.minutes;
  return `<div class="scene" data-phase="${esc(phase.id)}">
    <header class="scene-head"><p class="eyebrow">${esc(scene.act.toUpperCase())} · ${minutes} MINUTES · SCENE ${state.phaseIndex + 1} OF ${PHASES.length}</p><h2>${esc(scene.act)} — ${esc(scene.title)}</h2>
      <p class="scene-objective"><strong>Objective.</strong> ${esc(scene.objective)}</p><p class="scene-nudge" id="scene-nudge" aria-live="polite">${esc(sceneNudge(state, scene))}</p></header>
    <section class="scene-block scene-say" aria-labelledby="say-h"><h3 id="say-h">Say this aloud</h3>${scene.say.map(s => `<blockquote>${esc(s)}</blockquote>`).join('')}</section>
    <section class="scene-block scene-tasks" aria-labelledby="tasks-h"><h3 id="tasks-h">Your tasks <span class="task-progress" id="task-progress">${progress.done} of ${progress.total} done</span></h3>
      <ul class="check-list">${scene.tasks.map((t, i) => `<li><label><input type="checkbox" data-check="${i}" ${state.checklist?.[checklistKey(phase.id, i)] ? 'checked' : ''}> <span>${esc(t)}</span></label></li>`).join('')}</ul></section>
    <section class="scene-block scene-actions" aria-labelledby="act-h"><h3 id="act-h">Do this now</h3><div class="scene-action-grid">${scene.actions.map(a => renderActionButton(a, state, ctx)).join('')}</div>
      <div class="scene-output" aria-live="polite">${renderOutput(state, ctx, ui)}</div></section>
    <details class="scene-block scene-players"><summary>What the other players do</summary><dl>${scene.players.map(p => `<div><dt>${esc(p.who)}</dt><dd>${esc(p.text)}</dd></div>`).join('')}</dl><p class="small-muted"><strong>Materials:</strong> ${scene.materials.map(esc).join(' · ')}</p></details>
    <details class="scene-block scene-stall"><summary>If things go quiet</summary>${`<ul>${scene.stall.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`}</details>
    <section class="scene-block scene-ready" aria-labelledby="ready-h"><h3 id="ready-h">Before moving on</h3><p>${esc(scene.ready)}</p>
      <p class="small-muted">The group does not need to have found everything. When you can honestly say the above, move on.</p>
      ${nextScene ? `<button class="button button-primary" type="button" id="scene-next" data-action="next">Ready: ${esc(nextScene.act)} — ${esc(nextScene.title)} <span aria-hidden="true">→</span></button>` : `<button class="button button-primary" type="button" id="scene-next" data-action="export">Export the session record <span aria-hidden="true">↓</span></button>`}</section>
  </div>`;
}
