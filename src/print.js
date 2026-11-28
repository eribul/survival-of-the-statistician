// Builds printable A4 pages. Public and private materials are always built by separate items.
import { esc, renderDocument, renderQuickStart, renderRoleSheet, visPill } from './guide.js';

export function printPage(content, title, { cls = '', footer } = {}) {
  return `<article class="print-page ${cls}"><div class="print-kicker">Survival of the Statistician · The assumptions might not survive</div>${content}<div class="page-footer">${esc(footer || `FICTIONAL TEACHING MATERIAL · NOT FOR CLINICAL USE · ${title}`)}</div></article>`;
}

const privateFooter = title => `PRIVATE HANDBOOK · ${title} · HAND OUT INDIVIDUALLY · FICTIONAL TEACHING MATERIAL`;

function plainTable(headers, rows) {
  return `<table><thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

export const PRINT_ITEMS = [
  { id: 'quickstart', title: 'Quick-start sheet', visibility: 'public' },
  { id: 'rules', title: 'Rulebook', visibility: 'public' },
  { id: 'case', title: 'Public case file', visibility: 'public' },
  { id: 'actions', title: 'Statistician action cards', visibility: 'public' },
  { id: 'glossary', title: 'Clinical glossary', visibility: 'public' },
  { id: 'worksheet', title: 'Analysis plan worksheet', visibility: 'public' },
  { id: 'exhibits', title: 'Evidence exhibits', visibility: 'public' },
  { id: 'gm', title: 'Game master handbook', visibility: 'private' },
  { id: 'role-patient', title: 'Patient representative sheet', visibility: 'private' },
  { id: 'role-professor', title: 'Professor handbook', visibility: 'private' },
  { id: 'role-junior', title: 'Junior doctor handbook', visibility: 'private' },
  { id: 'role-statistician1', title: 'Statistician 1 toolkit', visibility: 'private' },
  { id: 'role-statistician2', title: 'Statistician 2 toolkit', visibility: 'private' },
  { id: 'teacher', title: 'Teacher guide', visibility: 'teacher' },
  { id: 'key', title: 'Teacher answer key (spoilers)', visibility: 'teacher' }
];

export const PUBLIC_PACK = ['quickstart', 'case', 'actions', 'glossary'];
export const FULL_PACK = ['quickstart', 'rules', 'case', 'actions', 'glossary', 'worksheet', 'exhibits', 'DIVIDER', 'gm', 'role-patient', 'role-professor', 'role-junior', 'role-statistician1', 'role-statistician2'];

export function buildPrintItem(id, ctx) {
  const { scenario, game } = ctx;
  const print = { ...ctx, mode: 'print' };
  switch (id) {
    case 'quickstart': return printPage(renderQuickStart(print), 'QUICK-START SHEET', { cls: 'print-quick', footer: 'PUBLIC · KEEP ON THE TABLE · FICTIONAL TEACHING MATERIAL' });
    case 'rules': return printPage(`<h1>Rulebook</h1><p class="print-lede">${esc(game.strapline)}</p>${renderDocument(game.rulebook, { ...print, prefix: 'pr' })}`, 'RULEBOOK', { cls: 'print-flow', footer: 'PUBLIC · RULEBOOK · FICTIONAL TEACHING MATERIAL' });
    case 'case': return printPage(`<h1>${esc(scenario.title)}</h1><p>${esc(scenario.setting)}</p><p>${esc(scenario.publicBrief)}</p><div class="print-notice">${esc(scenario.fictionalNotice)}</div><h2>Your task</h2><p>${esc(game.quickStart.objective)}</p><h2>Who is in the room</h2><ul>${['professor', 'junior', 'statistician1', 'statistician2', 'patient'].map(r => `<li><strong>${esc(scenario.roles[r].name)}.</strong> ${esc(scenario.roles[r].oneLine)}</li>`).join('')}</ul>`, 'PUBLIC CASE FILE', { footer: 'PUBLIC · CASE FILE · FICTIONAL TEACHING MATERIAL' });
    case 'actions': return printPage(`<h1>Statistician action cards</h1><p class="print-notice">Cut along the dashed lines. Give three cards to each statistician. Cards are played face up and used once. You never need a card to ask an ordinary question. This sheet is single-sided.</p><div class="cut-card-grid">${scenario.actionCards.map(c => `<div class="cut-card"><span class="print-kicker">✂ STATISTICIAN ACTION · ${esc(c.holder)}</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><p class="card-say">${esc(c.say)}</p><p class="card-effect"><b>What happens:</b> ${esc(c.effect)}</p></div>`).join('')}</div>`, 'ACTION CARDS', { cls: 'print-cards', footer: 'PUBLIC · ACTION CARDS · SINGLE-SIDED · FICTIONAL TEACHING MATERIAL' });
    case 'glossary': return printPage(`<h1>Clinical glossary</h1><div class="glossary-columns">${scenario.glossary.map(g => `<div class="print-fact"><strong>${esc(g.term)}</strong>${esc(g.meaning)}</div>`).join('')}</div>`, 'GLOSSARY');
    case 'worksheet': return printPage(`<h1>Analysis plan worksheet</h1><p>Group: ____________________ &nbsp; Date: ____________________</p><p class="print-notice">Hand this out in Act IV, not before. Write “to be confirmed” where you are unsure. Plan the analysis; do not run it.</p>${scenario.finalPlanFields.map(([, label, help]) => `<h3>${esc(label)}</h3><p>${esc(help)}</p><div class="plan-lines"></div><div class="plan-lines"></div>`).join('')}`, 'ANALYSIS PLAN WORKSHEET', { cls: 'print-flow' });
    case 'exhibits': return scenario.exhibits.map(ex => printPage(`<h1>${esc(ex.title)}</h1><p>${esc(ex.intro)}</p>${plainTable(ex.headers, ex.rows)}`, ex.title)).join('');
    case 'gm': return printPage(`<div class="role-private-banner">PRIVATE · FOR THE GAME MASTER ONLY</div><h1>Game master handbook</h1>${renderDocument(game.gm, { ...print, prefix: 'pg' })}`, 'GAME MASTER HANDBOOK', { cls: 'print-flow', footer: privateFooter('GAME MASTER') });
    case 'teacher': return printPage(`<div class="role-private-banner">TEACHER ONLY</div><h1>Teacher guide</h1>${renderDocument(game.teacher.filter(s => s.id !== 'key'), { ...print, prefix: 'pt' })}`, 'TEACHER GUIDE', { cls: 'print-flow', footer: 'TEACHER ONLY · TEACHER GUIDE' });
    case 'key': return printPage(`<div class="role-private-banner">TEACHER ONLY · SPOILERS</div><h1>Teacher answer key</h1><p>${esc(game.teacherKeyNote)}</p><ol>${scenario.teacherKey.map(k => `<li>${esc(k)}</li>`).join('')}</ol>`, 'TEACHER ANSWER KEY', { footer: 'TEACHER ONLY · SPOILERS · DO NOT GIVE TO GROUPS' });
    case 'DIVIDER': return printPage(`<h1>Private materials follow</h1><p class="print-notice">Everything after this page is private. Separate the sheets and give each one, face down, to the player named on it. Do not leave them on the table.</p>`, 'DIVIDER', { footer: 'SEPARATE THE FOLLOWING PAGES · PRIVATE HANDBOOK DIVIDER' });
    default:
      if (id.startsWith('role-')) {
        const roleId = id.slice(5);
        const role = scenario.roles[roleId];
        return renderRoleSheet(roleId, print).split('<div class="role-sheet">').filter(Boolean).map(part => printPage(`<div class="role-sheet">${part}`, role.name, { cls: 'print-flow print-private', footer: privateFooter(role.name.toUpperCase()) })).join('');
      }
      return '';
  }
}

export function buildPrintPack(ids, ctx) {
  return ids.map(id => buildPrintItem(id, ctx)).join('');
}

// Private handbooks for specific session players, each carrying the player's name on its banner.
export function buildPlayerHandbooks(assignments, ctx) {
  return assignments.map(({ player, role }) => {
    const roleName = ctx.scenario.roles[role]?.name || role;
    return renderRoleSheet(role, { ...ctx, mode: 'print', player }).split('<div class="role-sheet">').filter(Boolean)
      .map(part => printPage(`<div class="role-sheet">${part}`, roleName, { cls: 'print-flow print-private', footer: privateFooter(roleName.toUpperCase()) })).join('');
  }).join('');
}

export { visPill };
