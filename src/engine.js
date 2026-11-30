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

// Alternative session lengths. Each plan has one entry per phase and adds up to its key.
export const DURATION_PLANS = {
  180: [15, 10, 35, 15, 15, 30, 20, 25, 15],
  120: [10, 8, 25, 10, 5, 20, 15, 15, 12],
  90: [8, 6, 18, 8, 5, 15, 10, 12, 8]
};

// Split a class into groups of four or five, preferring five. Returns null if that is impossible.
export function planGroups(students) {
  if (!Number.isInteger(students) || students < 4) return null;
  for (let fours = 0; fours < 5; fours++) {
    const rest = students - fours * 4;
    if (rest >= 0 && rest % 5 === 0) return { fives: rest / 5, fours, groups: rest / 5 + fours };
  }
  return null;
}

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

export function createInitialState(scenarioId, playerCount = 5, now = Date.now(), sessionMinutes = 180) {
  const durations = DURATION_PLANS[sessionMinutes] || DURATION_PLANS[180];
  return {
    version: 1, scenarioId, playerCount, phaseIndex: 0,
    remainingSeconds: durations[0] * 60, phaseDurations: [...durations], status: 'ready', timerStartedAt: null, phasePlayingSeconds: 0,
    checklist: {}, preparedTwists: [], cardMark: null, currentCard: null,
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

// Seconds of real playing time in the current phase. Adjusting the countdown does not move this
// clock, so a card reminder cannot jump when the game master adds or removes minutes.
export function playingSeconds(state, now = Date.now()) {
  const base = Number.isFinite(state.phasePlayingSeconds) && state.phasePlayingSeconds > 0 ? state.phasePlayingSeconds : 0;
  if (state.status !== 'running' || !Number.isFinite(state.timerStartedAt)) return base;
  return base + Math.floor(Math.max(0, now - state.timerStartedAt) / 1000);
}

// Fold the running stretch into phasePlayingSeconds. Call before any operation that stops, restarts or
// re-bases the countdown, so play time is neither lost nor counted twice.
function settlePlaying(state, now = Date.now()) {
  return { ...state, phasePlayingSeconds: playingSeconds(state, now), timerStartedAt: state.status === 'running' ? now : null };
}

export function toggleTimer(state, now = Date.now()) {
  const settled = settlePlaying(state, now);
  if (state.status === 'running') return { ...settled, status: 'paused', remainingSeconds: remainingSeconds(state, now), timerStartedAt: null, updatedAt: now };
  if (state.remainingSeconds <= 0) return { ...settled, status: 'paused', timerStartedAt: null, updatedAt: now };
  return { ...settled, status: 'running', timerStartedAt: now, updatedAt: now };
}

// Move the countdown up or down without touching the playing-time baseline behind the card reminder.
export function adjustPhaseClock(state, minutes, now = Date.now()) {
  const settled = settlePlaying(state, now);
  return { ...settled, remainingSeconds: Math.max(0, remainingSeconds(state, now) + minutes * 60), updatedAt: now };
}

// Restart the countdown for the current phase and reset the card-reminder baseline with it.
export function resetPhaseClock(state, now = Date.now()) {
  const duration = (state.phaseDurations?.[state.phaseIndex] ?? PHASES[state.phaseIndex].minutes) * 60;
  return { ...state, remainingSeconds: duration, status: 'ready', timerStartedAt: null, phasePlayingSeconds: 0, cardMark: null, updatedAt: now };
}

export function advancePhase(state, now = Date.now()) {
  const phaseIndex = Math.min(PHASES.length - 1, state.phaseIndex + 1);
  const isLast = phaseIndex === state.phaseIndex && phaseIndex === PHASES.length - 1;
  return { ...state, phaseIndex, remainingSeconds: PHASES[phaseIndex].minutes * 60, status: 'ready', timerStartedAt: null, phasePlayingSeconds: 0, cardMark: null, updatedAt: now, completed: isLast ? true : false };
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

export const checklistKey = (phaseId, index) => `${phaseId}:${index}`;

export function toggleChecklist(state, phaseId, index, now = Date.now()) {
  const key = checklistKey(phaseId, index);
  const checklist = { ...(state.checklist || {}) };
  if (checklist[key]) delete checklist[key]; else checklist[key] = true;
  return { ...state, checklist, updatedAt: now };
}

export function checklistProgress(state, phaseId, total) {
  const done = Array.from({ length: total }, (_, i) => i).filter(i => state.checklist?.[checklistKey(phaseId, i)]).length;
  return { done, total };
}

// Whole minutes of playing time since a behaviour or patient card was last dealt (or since the phase began).
// Countdown adjustments and breaks do not count, so the reminder always reflects real discussion time.
export function minutesSinceLastCard(state, now = Date.now()) {
  const played = playingSeconds(state, now);
  const mark = state.cardMark && state.cardMark.phaseIndex === state.phaseIndex && Number.isFinite(state.cardMark.playing) ? state.cardMark.playing : 0;
  return Math.floor(Math.max(0, played - mark) / 60);
}

export function markCardDealt(state, now = Date.now()) {
  return { ...state, cardMark: { phaseIndex: state.phaseIndex, playing: playingSeconds(state, now) }, updatedAt: now };
}

// Draw from a deck restricted to one kind of card without disturbing the other cards still in the deck.
// Returns card: null when this kind is exhausted but the rest of the deck is not; recycling happens only
// when the whole deck is empty, and never returns an excluded (for example prepared) card.
export function drawFromDeckSubset(cards, deck, predicate, random = Math.random, exclude = []) {
  const subset = cards.filter(predicate);
  const ids = new Set(subset.map(card => card.id));
  const excluded = new Set(exclude);
  const remaining = Array.isArray(deck?.remaining) ? deck.remaining.filter(id => cards.some(card => card.id === id)) : [];
  const others = remaining.filter(id => !ids.has(id));
  const eligible = remaining.filter(id => ids.has(id) && !excluded.has(id));
  const cycle = Number.isInteger(deck?.cycle) ? deck.cycle : 0;
  let pool = eligible;
  let nextCycle = cycle;
  if (!pool.length) {
    if (others.length) return { card: null, deck: { remaining, cycle } };
    pool = subset.map(card => card.id).filter(id => !excluded.has(id));
    if (!pool.length) return { card: null, deck: { remaining, cycle } };
    nextCycle = cycle + 1;
  }
  const id = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
  return { card: cards.find(card => card.id === id), deck: { remaining: [...others, ...pool.filter(x => x !== id)], cycle: nextCycle } };
}

export function recordCard(state, deckName, card, now = Date.now()) {
  return { ...state, twistCount: deckName === 'twists' ? (state.twistCount || 0) + 1 : (state.twistCount || 0), dealtCards: [...state.dealtCards, { deck: deckName, cardId: card.id, title: card.title || card.prompt, prompt: card.prompt, move: card.move, dealtAt: new Date(now).toISOString(), revealed: true }], updatedAt: now };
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
      checklist: parsed.checklist && typeof parsed.checklist === 'object' && !Array.isArray(parsed.checklist)
        ? Object.fromEntries(Object.entries(parsed.checklist).filter(([key, value]) => value === true && /^[a-z0-9]+:\d+$/.test(key))) : {},
      preparedTwists: Array.isArray(parsed.preparedTwists) ? parsed.preparedTwists.filter(id => typeof id === 'string').slice(0, 4) : [],
      phasePlayingSeconds: Number.isFinite(parsed.phasePlayingSeconds) && parsed.phasePlayingSeconds >= 0 ? Math.floor(parsed.phasePlayingSeconds) : 0,
      cardMark: parsed.cardMark && Number.isInteger(parsed.cardMark.phaseIndex) && Number.isFinite(parsed.cardMark.playing) && parsed.cardMark.playing >= 0 ? { phaseIndex: parsed.cardMark.phaseIndex, playing: parsed.cardMark.playing } : null,
      currentCard: parsed.currentCard && ['behaviour', 'patient', 'twists'].includes(parsed.currentCard.deck) && typeof parsed.currentCard.cardId === 'string' ? { deck: parsed.currentCard.deck, cardId: parsed.currentCard.cardId } : null,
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
