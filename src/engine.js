export const PHASES = [
  { id: 'intro', name: 'Introduction', minutes: 15, detail: 'Set the scene, explain the rules and introduce the public brief.' },
  { id: 'prep', name: 'Private preparation', minutes: 10, detail: 'Read your role and private facts. Prepare to play the part.' },
  { id: 'consult1', name: 'Consultation 1', minutes: 35, detail: 'The statisticians interview the clinical team. Ask basic questions freely.' },
  { id: 'prelim', name: 'Preliminary plan', minutes: 15, detail: 'Write down an initial question, time zero, outcome and analysis.' },
  { id: 'break', name: 'Break', minutes: 15, detail: 'A short break. The game master prepares two compatible twists.' },
  { id: 'consult2', name: 'Consultation 2', minutes: 30, detail: 'Continue the consultation. Draw cards and introduce new evidence.' },
  { id: 'final', name: 'Final plan', minutes: 20, detail: 'Complete the analysis plan, assumptions and patient-facing interpretation.' },
  { id: 'present', name: 'Group presentation', minutes: 25, detail: 'Present your defensible plan and explain what cannot be answered.' },
  { id: 'debrief', name: 'Debrief', minutes: 15, detail: 'Reflect on the question, information, patient priorities and unresolved uncertainty.' }
];

const ALL_ROLES = ['professor', 'junior', 'statistician1', 'statistician2', 'patient'];
const VALID_ROLES = [...ALL_ROLES, 'clinicians'];

export function validatePlayerNames(names) {
  if (!Array.isArray(names) || ![4, 5].includes(names.length)) throw new Error('Please enter four or five players.');
  if (names.some(name => typeof name !== 'string' || !name.trim())) throw new Error('Every player needs a name.');
  if (new Set(names.map(n => n.trim().toLowerCase())).size !== names.length) throw new Error('Player names must be unique.');
  return names.map(name => name.trim());
}

export function assignRoles(names, random = Math.random) {
  const playerNames = validatePlayerNames(names);
  const shuffled = [...ALL_ROLES];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (playerNames.length === 5) return playerNames.map((player, i) => ({ player, role: shuffled[i] }));
  const roles = ['statistician1', 'statistician2', 'patient', 'clinicians'];
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }
  return playerNames.map((player, i) => ({ player, role: roles[i] }));
}

export function createInitialState(scenarioId, playerCount = 5, now = Date.now()) {
  return {
    version: 1, scenarioId, playerCount, phaseIndex: 0,
    remainingSeconds: PHASES[0].minutes * 60, phaseDurations: PHASES.map(phase => phase.minutes), status: 'ready', timerStartedAt: null,
    roles: [], dealtCards: [], decks: {
      behaviour: { remaining: [], cycle: 0 }, patient: { remaining: [], cycle: 0 }, twists: { remaining: [], cycle: 0 }
    }, twistCount: 0, notes: [], plan: {}, hintCount: 0, createdAt: now, updatedAt: now
  };
}

export function remainingSeconds(state, now = Date.now()) {
  if (state.status !== 'running' || !Number.isFinite(state.timerStartedAt)) return Math.max(0, Math.floor(state.remainingSeconds || 0));
  const elapsed = Math.floor(Math.max(0, now - state.timerStartedAt) / 1000);
  return Math.max(0, Math.floor(state.remainingSeconds || 0) - elapsed);
}

export function toggleTimer(state, now = Date.now()) {
  if (state.status === 'running') return { ...state, status: 'paused', remainingSeconds: remainingSeconds(state, now), timerStartedAt: null, updatedAt: now };
  if (state.remainingSeconds <= 0) return { ...state, status: 'paused', timerStartedAt: null, updatedAt: now };
  return { ...state, status: 'running', timerStartedAt: now, updatedAt: now };
}

export function advancePhase(state, now = Date.now()) {
  const phaseIndex = Math.min(PHASES.length - 1, state.phaseIndex + 1);
  const isLast = phaseIndex === state.phaseIndex && phaseIndex === PHASES.length - 1;
  return { ...state, phaseIndex, remainingSeconds: PHASES[phaseIndex].minutes * 60, status: 'ready', timerStartedAt: null, updatedAt: now, completed: isLast ? true : false };
}

export function drawFromDeck(cards, deck, random = Math.random) {
  if (!Array.isArray(cards) || cards.length === 0) throw new Error('This deck has no cards.');
  const current = Array.isArray(deck?.remaining) ? deck.remaining.filter(id => cards.some(card => card.id === id)) : [];
  const cycle = Number.isInteger(deck?.cycle) ? deck.cycle : 0;
  const pool = current.length ? current : cards.map(card => card.id);
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  const id = pool[index];
  return { card: cards.find(card => card.id === id), deck: { remaining: pool.filter(x => x !== id), cycle: current.length ? cycle : cycle + 1 } };
}

export function appendNote(state, category, text, now = Date.now()) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return state;
  return { ...state, notes: [...state.notes, { id: `${now}-${state.notes.length}`, category: String(category || 'Note'), text: trimmed, createdAt: new Date(now).toISOString() }], updatedAt: now };
}

export function updatePlan(state, key, value, now = Date.now()) {
  return { ...state, plan: { ...state.plan, [key]: String(value ?? '') }, updatedAt: now };
}

export function recordCard(state, deckName, card, now = Date.now()) {
  return { ...state, twistCount: deckName === 'twists' ? (state.twistCount || 0) + 1 : (state.twistCount || 0), dealtCards: [...state.dealtCards, { deck: deckName, cardId: card.id, title: card.title || card.prompt, dealtAt: new Date(now).toISOString(), revealed: true }], updatedAt: now };
}

export function sanitiseSession(raw) {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const phaseIndex = Number.isInteger(parsed.phaseIndex) && parsed.phaseIndex >= 0 && parsed.phaseIndex < PHASES.length ? parsed.phaseIndex : 0;
    const base = createInitialState(typeof parsed.scenarioId === 'string' ? parsed.scenarioId : 'miracle-lung-cancer', [4, 5].includes(parsed.playerCount) ? parsed.playerCount : 5);
    return {
      ...base, ...parsed, phaseIndex,
      playerCount: [4, 5].includes(parsed.playerCount) ? parsed.playerCount : 5,
      createdAt: Number.isFinite(parsed.createdAt) ? parsed.createdAt : base.createdAt,
      remainingSeconds: Number.isFinite(parsed.remainingSeconds) && parsed.remainingSeconds >= 0 ? Math.floor(parsed.remainingSeconds) : base.remainingSeconds,
      status: ['ready', 'running', 'paused'].includes(parsed.status) ? parsed.status : 'ready',
      timerStartedAt: Number.isFinite(parsed.timerStartedAt) ? parsed.timerStartedAt : null,
      roles: Array.isArray(parsed.roles) ? parsed.roles.filter(r => r && typeof r.player === 'string' && r.player.trim() && VALID_ROLES.includes(r.role)) : [],
      dealtCards: Array.isArray(parsed.dealtCards) ? parsed.dealtCards.filter(card => card && ['behaviour', 'patient', 'twists'].includes(card.deck) && typeof card.cardId === 'string' && typeof card.title === 'string' && typeof card.dealtAt === 'string') : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes.filter(n => n && typeof n.text === 'string') : [],
      plan: parsed.plan && typeof parsed.plan === 'object' && !Array.isArray(parsed.plan) ? parsed.plan : {},
      decks: parsed.decks && typeof parsed.decks === 'object' ? parsed.decks : base.decks,
      phaseDurations: Array.isArray(parsed.phaseDurations) && parsed.phaseDurations.length === PHASES.length && parsed.phaseDurations.every(n => Number.isFinite(n) && n > 0 && n <= 240) ? parsed.phaseDurations.map(Math.floor) : base.phaseDurations,
      twistCount: Number.isInteger(parsed.twistCount) && parsed.twistCount >= 0 ? parsed.twistCount : base.twistCount,
      updatedAt: Number.isFinite(parsed.updatedAt) ? parsed.updatedAt : Date.now()
    };
  } catch { return null; }
}

export function buildSessionExport(state, scenario) {
  const lines = [
    `# Survival of the Statistician — ${scenario?.title || state.scenarioId}`,
    `Created: ${new Date(state.createdAt).toLocaleString('en-GB')}`,
    `Phase: ${PHASES[state.phaseIndex]?.name || 'Unknown'}`,
    '', '## Players and roles',
    ...state.roles.map(r => `- ${r.player}: ${r.role}`), '', '## Analysis plan'
  ];
  for (const [key, label] of (scenario?.finalPlanFields || []).map(f => [f[0], f[1]])) lines.push(`### ${label}\n${state.plan?.[key] || '_Not completed_'}`);
  if (typeof state.plan?.reflection === 'string' && state.plan.reflection.trim()) lines.push('', '## Final reflection', state.plan.reflection.trim());
  lines.push('', '## Session notes');
  if (state.notes.length) for (const note of state.notes) lines.push(`- **${note.category}** (${note.createdAt}): ${note.text}`);
  else lines.push('_No notes recorded._');
  lines.push('', '## Cards dealt');
  if (state.dealtCards.length) for (const item of state.dealtCards) lines.push(`- ${item.deck}: ${item.title} (${item.dealtAt})`);
  else lines.push('_No cards dealt._');
  lines.push('', '---', scenario?.fictionalNotice || 'Fictional teaching scenario.');
  return lines.join('\n');
}
