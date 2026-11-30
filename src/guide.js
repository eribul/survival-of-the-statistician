// Renders the rulebook, teacher guide, game-master handbook, quick-start sheet and role sheets as HTML strings.
// The same functions serve the on-screen pages and the printable versions (mode: 'screen' | 'print').
import { PHASES, DURATION_PLANS } from './engine.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const VIS_LABELS = { private: 'PRIVATE', recipient: 'RECIPIENT ONLY', public: 'PUBLIC', gm: 'GAME MASTER', teacher: 'TEACHER ONLY' };
export const visPill = vis => `<span class="pill pill-${vis === 'public' ? 'public' : 'private'} vis-${esc(vis)}">${VIS_LABELS[vis] || esc(vis)}</span>`;

export const UNKNOWN_PHRASES = [
  '“I do not have that to hand.”',
  '“That is not something we routinely record.”',
  '“I know what we intended, not what happened in every chart.”',
  '“I would be inventing that, so I will not. Shall we note it as unknown?”'
];

const list = (items, tag = 'ul') => `<${tag}>${items.map(i => `<li>${esc(i)}</li>`).join('')}</${tag}>`;

export function sideQuestFor(scenario, roleId) {
  const roles = roleId === 'clinicians' ? ['professor', 'junior'] : [roleId];
  return scenario.sideQuests.filter(q => roles.includes(q.role));
}

export function handbookFor(scenario, roleId) {
  return roleId === 'clinicians' ? [...scenario.handbooks.professor, ...scenario.handbooks.junior] : (scenario.handbooks[roleId] || []);
}

export function renderCardMechanics(ctx) {
  const rows = [['Who draws it', 'drawnBy'], ['Who receives it', 'receivedBy'], ['Who may read it', 'mayRead'], ['When it is introduced', 'when'],
    ['Spoken aloud?', 'aloud'], ['Can it be kept?', 'keep'], ['Can it be used more than once?', 'reuse'], ['After it is played', 'after']];
  return `<div class="mech-grid">${ctx.game.cardTypes.map(card => `<article class="mech-card mech-${esc(card.id)}">
    <header><h4>${esc(card.name)}</h4>${visPill(card.visibility)}</header>
    <p class="mech-kind">${esc(card.kind)} · <span>${esc(card.medium)}</span></p>
    <dl>${rows.map(([label, key]) => `<div><dt>${label}</dt><dd>${esc(card[key])}</dd></div>`).join('')}</dl></article>`).join('')}</div>`;
}

function renderRoles(ctx) {
  const ids = ['professor', 'junior', 'statistician1', 'statistician2', 'patient'];
  return `<div class="role-summary">${ids.map(id => {
    const r = ctx.scenario.roles[id];
    return `<article class="role-summary-card ${esc(r.colour)}"><h4>${esc(r.name)}</h4><p class="role-subtitle">${esc(r.subtitle)}</p><p class="role-voice">${esc(r.voice)}</p>${list(r.does || [])}</article>`;
  }).join('')}</div>`;
}

function renderMaterials(ctx) {
  const ids = ['professor', 'junior', 'statistician1', 'statistician2', 'patient'];
  return `<table class="doc-table"><thead><tr><th>Role</th><th>Receives</th></tr></thead><tbody>${ids.map(id => {
    const r = ctx.scenario.roles[id];
    return `<tr><th scope="row">${esc(r.name)}</th><td>${list(r.materials || [])}</td></tr>`;
  }).join('')}</tbody></table><p class="doc-note">Four players: the combined clinical team receives both clinician handbooks.</p>`;
}

function renderActions(ctx) {
  return `<div class="action-grid">${ctx.scenario.actionCards.map(c => `<article class="action-card-info"><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p><p class="say">${esc(c.say)}</p><p><strong>What happens:</strong> ${esc(c.effect)}</p></article>`).join('')}</div>
    <p class="doc-note">Suggested split: Statistician 1 holds ${ctx.scenario.actionCards.filter(c => c.holder === 'Statistician 1').map(c => esc(c.title)).join(', ')}. Statistician 2 holds ${ctx.scenario.actionCards.filter(c => c.holder === 'Statistician 2').map(c => esc(c.title)).join(', ')}.</p>`;
}

export function renderPhasesTable(ctx, durations) {
  const mins = durations || ctx.durations || DURATION_PLANS[180];
  let at = 0;
  return `<table class="doc-table phase-table"><thead><tr><th>Act</th><th>Scene</th><th>Minutes</th><th>What happens</th></tr></thead><tbody>${PHASES.map((p, i) => {
    const scene = ctx.game.scenes[p.id];
    const row = `<tr><th scope="row">${esc(scene.act)}</th><td>${esc(scene.title)}</td><td>${at}–${at + mins[i]}</td><td>${esc(scene.objective)}</td></tr>`;
    at += mins[i];
    return row;
  }).join('')}</tbody></table>`;
}

function renderDialogue(block) {
  return `<figure class="dialogue"><figcaption>${esc(block.title)}</figcaption>${block.lines.map(([who, text]) => `<p><strong>${esc(who)}:</strong> ${esc(text)}</p>`).join('')}${block.note ? `<p class="dialogue-note"><strong>Notice:</strong> ${esc(block.note)}</p>` : ''}</figure>`;
}

function renderMaterialsTable(ctx) {
  return `<table class="doc-table"><thead><tr><th>Item</th><th>Who sees it</th><th>Copies</th><th>When</th></tr></thead><tbody>${ctx.game.materialsList.map(m => `<tr><th scope="row">${esc(m.title)}</th><td>${visPill(m.visibility)}</td><td>${esc(m.copies)}</td><td>${esc(m.when)}</td></tr>`).join('')}</tbody></table>`;
}

export function renderBlocks(blocks, ctx) {
  const print = ctx.mode === 'print';
  return blocks.map(block => {
    switch (block.type) {
      case 'p': return `<p>${esc(block.text)}</p>`;
      case 'h3': return `<h3>${esc(block.text)}</h3>`;
      case 'ul': return list(block.items);
      case 'ol': return list(block.items, 'ol');
      case 'callout': return `<aside class="callout"><strong>${esc(block.title)}</strong><p>${esc(block.text)}</p></aside>`;
      case 'table': {
        const rows = typeof block.rows === 'string' ? ctx.game[block.rows] : block.rows;
        const head = block.head.some(Boolean) ? `<thead><tr>${block.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>` : '';
        return `<table class="doc-table">${head}<tbody>${rows.map(r => `<tr>${r.map((c, i) => i === 0 && block.head.length > 1 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      }
      case 'dialogue': return renderDialogue(block);
      case 'brief': return `<p class="brief-text">${esc(ctx.scenario.setting)} ${esc(ctx.scenario.publicBrief)}</p><p class="doc-note">${esc(ctx.scenario.fictionalNotice)}</p>`;
      case 'roles': return renderRoles(ctx);
      case 'materials': return renderMaterials(ctx);
      case 'cards': return renderCardMechanics(ctx);
      case 'actions': return renderActions(ctx);
      case 'phases': return renderPhasesTable(ctx);
      case 'materials-table': return renderMaterialsTable(ctx);
      case 'groups': return print ? '' : `<form class="group-calc" id="group-calc"><label for="class-size">Students in the class</label><input id="class-size" type="number" min="1" max="200" inputmode="numeric" value="20"><output id="group-result" aria-live="polite"></output></form>`;
      case 'print-centre': return print ? '' : '<div id="print-centre"></div>';
      case 'checklist': return print
        ? `<ul class="print-checklist">${ctx.game.teacherChecklist.map(i => `<li>☐ ${esc(i)}</li>`).join('')}</ul>`
        : `<ul class="check-list" id="teacher-checklist">${ctx.game.teacherChecklist.map((item, i) => `<li><label><input type="checkbox" data-teacher-check="${i}"> <span>${esc(item)}</span></label></li>`).join('')}</ul><p class="doc-note" id="teacher-check-progress" aria-live="polite"></p>`;
      case 'key': return print
        ? `<p>${esc(ctx.game.teacherKeyNote)}</p>${list(ctx.scenario.teacherKey, 'ol')}`
        : `<details class="key-details"><summary>Show the answer key (spoilers)</summary><p class="doc-note">${esc(ctx.game.teacherKeyNote)}</p>${list(ctx.scenario.teacherKey, 'ol')}</details>`;
      default: return '';
    }
  }).join('');
}

export function renderDocument(sections, ctx, { toc = false } = {}) {
  const body = sections.map((s, i) => `<section class="doc-section" id="${esc(ctx.prefix || 'sec')}-${esc(s.id)}"><h2><span class="doc-num">${String(i + 1).padStart(2, '0')}</span> ${esc(s.title)}</h2>${renderBlocks(s.blocks, ctx)}</section>`).join('');
  if (!toc) return body;
  const nav = `<nav class="doc-toc" aria-label="Contents"><ol>${sections.map(s => `<li><a href="#${esc(ctx.prefix || 'sec')}-${esc(s.id)}" data-scroll="${esc(ctx.prefix || 'sec')}-${esc(s.id)}">${esc(s.title)}</a></li>`).join('')}</ol></nav>`;
  return `<div class="doc-layout">${nav}<div class="doc-body">${body}</div></div>`;
}

export function renderQuickStart(ctx) {
  const q = ctx.game.quickStart;
  const roles = ['professor', 'junior', 'statistician1', 'statistician2', 'patient'].map(id => ctx.scenario.roles[id]);
  const cards = ctx.game.cardTypes;
  const short = { facts: 'Private. Said in your own words when asked.', behaviour: 'Shown to one player. Performed, not announced.', patient: 'Read aloud by the game master.', twists: 'Read aloud, verbatim. Now true.', actions: 'Played face up. Once each.', quests: 'Private. Revealed in the debrief.', hints: 'Game master only. Paraphrased.', exhibits: 'Shown on request. Do not calculate.' };
  let at = 0;
  const mins = ctx.durations || DURATION_PLANS[180];
  return `<div class="quick-sheet">
    <header class="qs-head"><div><h1>Survival of the Statistician</h1><p class="qs-sub">Quick-start sheet · keep on the table · ${esc(ctx.scenario.title)}</p></div><div class="qs-vis">PUBLIC</div></header>
    <section class="qs-box qs-wide"><h2>Objective</h2><p>${esc(q.objective)}</p></section>
    <div class="qs-cols">
      <section class="qs-box"><h2>Basic rules</h2>${list(q.rules)}</section>
      <section class="qs-box"><h2>Roles</h2><ul class="qs-roles">${roles.map(r => `<li><strong>${esc(r.name)}.</strong> ${esc(r.oneLine)}</li>`).join('')}</ul><p class="qs-small">Four players: one person plays both clinicians.</p></section>
    </div>
    <section class="qs-box qs-wide"><h2>Card types</h2><table class="qs-table"><tbody>${cards.map(c => `<tr><th scope="row">${esc(c.name)}</th><td>${esc(c.visibility === 'public' ? 'Public' : c.visibility === 'gm' ? 'GM' : c.visibility === 'recipient' ? 'Recipient' : 'Private')}</td><td>${esc(short[c.id] || '')}</td></tr>`).join('')}</tbody></table></section>
    <div class="qs-cols">
      <section class="qs-box"><h2>Timeline</h2><ol class="qs-timeline">${PHASES.map((p, i) => { const row = `<li><span>${esc(ctx.game.scenes[p.id].act)}</span> ${esc(ctx.game.scenes[p.id].title)} <em>${at}–${at + mins[i]} min</em></li>`; at += mins[i]; return row; }).join('')}</ol></section>
      <div class="qs-stack">
        <section class="qs-box"><h2>Final deliverable</h2><p>${esc(q.deliverable)}</p></section>
        <section class="qs-box"><h2>When information is missing</h2><ol>${q.missing.map(i => `<li>${esc(i)}</li>`).join('')}</ol></section>
      </div>
    </div>
  </div>`;
}

export function renderRoleSheet(roleId, ctx) {
  if (roleId === 'clinicians') {
    return ['professor', 'junior'].map(id => renderRoleSheet(id, { ...ctx, combined: true })).join('');
  }
  const { scenario } = ctx;
  const role = scenario.roles[roleId];
  const facts = handbookFor(scenario, roleId);
  const clinician = roleId === 'professor' || roleId === 'junior';
  const labels = role.toolkit ? ['Try asking', 'Why it helps', 'How to use it'] : ['Say', 'What it means', 'What you know'];
  const quests = sideQuestFor(scenario, roleId);
  const factsTitle = clinician ? 'Your clinical facts' : role.toolkit ? 'Your question toolkit' : 'What matters to you';
  const factHtml = facts.map(f => `<div class="fact-sheet-item"><h4>${esc(f.title)}</h4>
    <p><b>${labels[0]}:</b> ${esc(f.say)}</p><p><b>${labels[1]}:</b> ${esc(f.meaning)}</p>${role.toolkit ? `<p><b>${labels[2]}:</b> ${esc(f.know)}</p>` : `<p><b>What you ${clinician ? 'actually know' : 'think'}:</b> ${esc(f.know)}</p>`}<p class="reveal-when"><b>${clinician ? 'Reveal when' : 'Use when'}:</b> ${esc(f.reveal)}</p></div>`).join('');
  const answers = (role.answers || []).length ? `<h3>How you might answer statistical questions</h3>${role.answers.map(a => `<p class="qa"><b>Q:</b> ${esc(a.q)}<br><b>A:</b> ${esc(a.a)}</p>`).join('')}` : '';
  const unknown = clinician ? `<h3>When you do not know</h3>${list(UNKNOWN_PHRASES)}${(role.unknown || []).length ? `<p><b>You do not know:</b></p>${list(role.unknown)}` : ''}<div class="callout"><strong>The honest-clinician rule</strong><p>Be impatient, vague or overconfident if you like. Never invent a clinical or database fact. If it is not on your sheet or in an exhibit, say you do not know.</p></div>` : '';
  const questBox = quests.length ? `<div class="sidequest-slip"><span class="cut-label">✂ SECRET SIDE QUEST · optional · for ${esc(role.name.toUpperCase())} only · reveal at the debrief</span>${quests.map(q => `<p><strong>${esc(q.title)}.</strong> ${esc(q.task)}</p>`).join('')}</div>` : '';
  const banner = ctx.player ? `PRIVATE · FOR ${esc(ctx.player.toUpperCase())} (${esc(role.name.toUpperCase())}) ONLY` : `PRIVATE · FOR THE ${esc(role.name.toUpperCase())} ONLY`;
  const gmNote = role.gm ? `<div class="callout"><strong>Your other job</strong><p>You are also the game master. Your separate handbook explains how to run the session; the console guides you act by act.</p></div>` : '';
  return `<div class="role-sheet"><div class="role-private-banner">${banner}</div><h1>${esc(role.name)}</h1><h2>${esc(role.subtitle)}</h2>
    <p><b>Your aim:</b> ${esc(role.aim)}</p><p><b>Your catchphrase:</b> ${esc(role.voice)}</p><p>${esc(role.brief)}</p>
    <h3>What you do</h3>${list(role.does || [])}
    <h3>Your private briefing</h3><p>${esc(role.private)}</p><p><b>How to play:</b> ${esc(role.disclose)}</p>${gmNote}
    <h3>${factsTitle}</h3>${factHtml}${answers}${unknown}${questBox}</div>`;
}
