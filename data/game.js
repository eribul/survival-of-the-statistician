// Scenario-independent game content: rules, card mechanics, guided scenes, teacher and game-master guides.
// Scenario-specific facts live in data/scenario.js. Do not put methodological spoilers in this file
// (other than TEACHER_KEY_NOTE, which only points at the scenario's teacher key).

export const GAME = {
  title: 'Survival of the Statistician',
  strapline: 'The assumptions might not survive.',

  // ---------------------------------------------------------------- card mechanics
  cardTypes: [
    {
      id: 'facts', name: 'Clinical fact sheets', medium: 'Private handbook (paper or own phone)', visibility: 'private',
      kind: 'Facts that have existed throughout the study',
      drawnBy: 'Nobody. Nothing is drawn or dealt at random.',
      receivedBy: 'The professor and junior doctor receive their handbooks before the game. Every core fact is there from the start.',
      mayRead: 'Only its owner. Statisticians and the patient representative do not read it.',
      when: 'Read in Act II. Disclosed when a relevant question is asked, never as a speech.',
      aloud: 'Paraphrase in character. Do not read the sheet out or hand it over.',
      keep: 'Yes. Keep the sheet for the whole session.',
      reuse: 'Yes. Any fact can be used whenever a relevant question comes up again.',
      after: 'Once you have said it, the whole room knows it. The sheet stays private and ready for the next question.'
    },
    {
      id: 'behaviour', name: 'Behaviour cards', medium: 'Digital (game-master console)', visibility: 'recipient',
      kind: 'Behavioural prompts: they change the conversation, never the facts',
      drawnBy: 'The game master.',
      receivedBy: 'The player named on the card (professor, junior doctor, a statistician or the patient representative).',
      mayRead: 'The game master and the named player. Turn the screen or whisper the prompt.',
      when: 'Roughly every seven minutes in Acts III and VI, at a natural pause.',
      aloud: 'No. The recipient performs it naturally; nobody announces it.',
      keep: 'No. Use it within a few minutes or let it lapse.',
      reuse: 'Once. A deck is exhausted before any card returns.',
      after: 'It is logged in the dealt-card history and the game master hides it. It never creates a new clinical or database fact.'
    },
    {
      id: 'patient', name: 'Patient questions', medium: 'Digital (game-master console)', visibility: 'public',
      kind: 'Prompts from the patient representative',
      drawnBy: 'The game master, who is also the patient representative.',
      receivedBy: 'The whole room.',
      mayRead: 'Everyone. It is a public interruption.',
      when: 'Occasionally in Acts III and VI, when the talk gets abstract or the jargon thickens.',
      aloud: 'Yes, in character, as the patient representative.',
      keep: 'No. Ask it straight away.',
      reuse: 'Once per pass through the deck.',
      after: 'The group answers briefly (about two minutes) in plain English. A good answer can go in the notes.'
    },
    {
      id: 'twists', name: 'Twist cards', medium: 'Digital (game-master console)', visibility: 'public',
      kind: 'Genuinely new information, or a change of question, arriving mid-session',
      drawnBy: 'The game master, prepared during the break and used in Act VI.',
      receivedBy: 'The whole room.',
      mayRead: 'Everyone. The “how to use” note beneath is for the game master.',
      when: 'After the preliminary plan: at most two, ideally one of each kind.',
      aloud: 'Yes, read the title and text verbatim, then step back.',
      keep: 'It stays true for the rest of the session.',
      reuse: 'Once.',
      after: 'The clinicians treat it as established. Nobody may add detail the card does not give; “we do not know” is allowed.'
    },
    {
      id: 'actions', name: 'Statistician action cards', medium: 'Physical (printed and cut out)', visibility: 'public',
      kind: 'Playful ways for statisticians to interrupt, ask or redirect',
      drawnBy: 'Nobody. Each statistician holds three from the start.',
      receivedBy: 'The two statisticians.',
      mayRead: 'Everyone. Cards are played face up on the table.',
      when: 'Whenever it helps. Ordinary questions never need a card.',
      aloud: 'Yes. Say the name of the card, then act on it.',
      keep: 'Yes. Hold it until you want it.',
      reuse: 'Once each, unless the patient representative hands it back for a genuinely useful play.',
      after: 'Turn it face down. The room does what the card asks.'
    },
    {
      id: 'quests', name: 'Secret side quests', medium: 'Printed on each private role sheet', visibility: 'private',
      kind: 'Optional personal role-play goals',
      drawnBy: 'Nobody. Each role has its own.',
      receivedBy: 'Each player receives only their own, on their own role sheet.',
      mayRead: 'Only its owner.',
      when: 'Read in Act II. Pursued, lightly, throughout.',
      aloud: 'Never, until the debrief.',
      keep: 'Yes.',
      reuse: 'Not applicable. A quest is optional and nothing is lost if you ignore it.',
      after: 'Revealed in the debrief, where everyone compares notes. No points.'
    },
    {
      id: 'hints', name: 'Game-master hints', medium: 'Digital (game-master console)', visibility: 'gm',
      kind: 'Nudges for a stalled group',
      drawnBy: 'The game master, only when the group is stuck.',
      receivedBy: 'The game master first.',
      mayRead: 'The game master.',
      when: 'After the group has been stuck for a couple of minutes. Not before.',
      aloud: 'Paraphrase as a question. A hint is a nudge, not an answer.',
      keep: 'No.',
      reuse: 'The six hints repeat in order.',
      after: 'The group carries on. One thoughtful prompt is usually enough.'
    },
    {
      id: 'exhibits', name: 'Evidence exhibits', medium: 'Digital or printed handout', visibility: 'public',
      kind: 'Synthetic database extracts',
      drawnBy: 'Nobody. The game master reveals one when asked.',
      receivedBy: 'The whole room, once shown.',
      mayRead: 'Everyone, once shown.',
      when: 'When a statistician asks to see the data or plays Show Me the Data.',
      aloud: 'Describe what is on the screen if useful.',
      keep: 'Yes, leave it on the table.',
      reuse: 'As often as the group likes.',
      after: 'The tables are small illustrative extracts. Ask what the fields mean; do not calculate anything.'
    }
  ],

  visibilityLabels: { private: 'PRIVATE', recipient: 'RECIPIENT ONLY', public: 'PUBLIC', gm: 'GAME MASTER' },

  // ---------------------------------------------------------------- rulebook
  rulebook: [
    {
      id: 'premise', title: 'The premise',
      blocks: [
        { type: 'brief' },
        { type: 'p', text: 'You are not here to run a survival analysis. You are here to decide what analysis ought to be run, and whether the question deserves it. This is a role-playing game: you talk to each other, in character, around a table. One person operates a console on one shared device; everyone else needs only paper, or their own phone to read their own role sheet.' }
      ]
    },
    {
      id: 'objective', title: 'The objective',
      blocks: [
        { type: 'p', text: 'Together, produce a scientifically defensible statistical analysis plan. No analysis is run and no numbers are calculated. A perfectly acceptable conclusion is that the original question cannot be answered with the data available.' },
        { type: 'p', text: 'You will fill in a short worksheet in Act IV and Act VII, and present the result to the class. The worksheet is deliberately withheld until then: finding out what a good plan needs is part of the game.' },
        { type: 'callout', title: 'There is no score', text: 'Nothing is graded. Relevant questions and defensible reasoning are rewarded; complexity for its own sake and finding every hidden problem are not. A simple plan that is honestly justified is a good plan.' }
      ]
    },
    {
      id: 'characters', title: 'The five characters',
      blocks: [{ type: 'roles' }]
    },
    {
      id: 'assigning', title: 'Choosing roles',
      blocks: [
        { type: 'ul', items: [
          'Let the console assign roles at random, or agree among yourselves. Both options are on the setup screen. Swap by agreement if someone would rather not be the professor.',
          'Clinical experience is not required for either clinician role: your handbook translates everything.',
          'If the prospect of a real consultation makes you nervous, volunteer as a statistician. It is the best practice you will get, and the clinicians here are only mildly hostile.',
          'Nobody is made to play a role they do not want. Beyond that, the only requirement is to play your character a little larger than life.',
          'With four players, one person plays both clinicians (“the clinical team”) and switches between professor and junior doctor as needed. The other three roles stay as they are.'
        ] }
      ]
    },
    {
      id: 'materials', title: 'What each player receives',
      blocks: [{ type: 'materials' }]
    },
    {
      id: 'information', title: 'Asymmetric information: who knows what',
      blocks: [
        { type: 'p', text: 'The clinicians know things the statisticians do not. The statisticians know things the clinicians have not thought about. Nobody has the full picture, which is exactly like real life and rather less like a textbook.' },
        { type: 'table', head: ['Private', 'Public'], rows: [
          ['Your role handbook and its facts', 'The case file and the glossary'],
          ['Your secret side quest', 'Patient questions and twist cards'],
          ['A behaviour card shown to you', 'Action cards, once played'],
          ['Game-master hints and notes', 'Evidence exhibits, once shown'],
          ['', 'Anything already said out loud']
        ] },
        { type: 'h3', text: 'When and how may private information be revealed?' },
        { type: 'ul', items: [
          'When someone asks a relevant question. Answer honestly, in character, in your own words.',
          'You may keep quiet about things nobody has asked. You may not deny, distort or invent.',
          'If you do not know, say so. “I do not have that to hand” is a perfectly good answer and, frequently, a useful finding.',
          'Once a fact has been said aloud it is public. Statisticians may write it down.',
          'Never hand over or read out your handbook. It is a prompt for you, not a document for them.'
        ] },
        { type: 'h3', text: 'Three kinds of information, carefully kept apart' },
        { type: 'table', head: ['Kind', 'Where it comes from', 'What it does'], rows: [
          ['Facts that have always been true but not yet said', 'Clinician handbooks, all given out before the game', 'Revealed when asked. Never depends on a random draw.'],
          ['Genuinely new information, or a changed question', 'Twist cards, public, in Act VI', 'Adds to the facts or changes what is being asked.'],
          ['Behavioural prompts', 'Behaviour cards, shown privately', 'Changes how someone behaves, never what is true.']
        ] },
        { type: 'callout', title: 'Clinicians may be impatient, vague or irritating. They may not invent.', text: 'No made-up clinical facts or database facts, ever. When the sheet runs out, the honest answer is “I do not know” or “that is not recorded”.' }
      ]
    },
    {
      id: 'cards', title: 'How the cards work',
      blocks: [
        { type: 'p', text: 'Only the clinician handbooks and the side quests are fixed in advance. The remaining cards are drawn by the game master from the console as the session unfolds. This table is the whole system.' },
        { type: 'cards' }
      ]
    },
    {
      id: 'actions', title: 'Statistician action cards',
      blocks: [
        { type: 'p', text: 'Each statistician holds three physical cards. They are playful ways to interrupt, ask for clarification or change the direction of the conversation.' },
        { type: 'actions' },
        { type: 'callout', title: 'You never need a card to ask a question', text: 'Statisticians may ask ordinary questions whenever they like, as many as they like. The cards encourage particular behaviours; they do not restrict normal consultation. Play a card when you want the dramatic effect. Say its name, put it on the table, and carry on.' }
      ]
    },
    {
      id: 'quests', title: 'Secret side quests',
      blocks: [
        { type: 'ul', items: [
          'Every role has one optional, private goal, printed at the bottom of its role sheet. You see only your own.',
          'Pursue it lightly. Never announce it. Nothing is lost if you forget it.',
          'The quests are revealed in the debrief, usually to laughter.'
        ] }
      ]
    },
    {
      id: 'flow', title: 'Turns, or just talking?',
      blocks: [
        { type: 'p', text: 'There are no formal turns. A consultation is a conversation, so have one. The statisticians lead the questioning; the clinicians answer; the patient representative interrupts when something deserves it. When the talk stops being a conversation, the game master steps in.' }
      ]
    },
    {
      id: 'gm', title: 'The patient representative is also the game master',
      blocks: [
        { type: 'p', text: 'The patient representative has two jobs. Inside the fictional consultation, they are an outspoken patient representative who is unimpressed by unnecessary jargon. Outside it, they run the console: the timer, the cards, the exhibits and the debrief. They say “game master hat on” when stepping out, and “hat off” when stepping back in. The game master is not an examiner and does not need to know the answer. A separate handbook walks them through the session.' }
      ]
    },
    {
      id: 'phases', title: 'The nine acts',
      blocks: [{ type: 'phases' }]
    },
    {
      id: 'deliverable', title: 'What the group produces',
      blocks: [
        { type: 'p', text: 'A written analysis plan for the question the hospital actually asked, or for the question it could answer, together with an honest account of what remains unknown. Plan; do not compute.' },
        { type: 'p', text: 'Each group presents its plan in a few minutes, then the class discusses both the reasoning and the experience of a statistical consultation.' }
      ]
    },
    {
      id: 'ending', title: 'How the game ends',
      blocks: [
        { type: 'p', text: 'The game ends when the debrief ends. The side quests are revealed, the group says what changed its mind, and the notes can be exported. There is no winner. Nobody lost either, apart from a few assumptions.' }
      ]
    },
    {
      id: 'examples', title: 'Examples of play',
      blocks: [
        { type: 'p', text: 'These examples come from an unrelated, made-up study about text-message reminders for physiotherapy appointments. They show how the mechanics feel, not what to ask in your own game.' },
        {
          type: 'dialogue', title: 'Example 1 · Private information, jargon and “I do not know”',
          lines: [
            ['Professor', '“We simply want to show that the reminders work.”'],
            ['Statistician', '“Work how? What counts as a missed appointment?”'],
            ['Professor', '“A patient who does not attend. Obviously.”'],
            ['Statistician', '“What about a patient who phones in to cancel?”'],
            ['Professor', '“That is rather one for the junior doctor.”'],
            ['Junior doctor', '(glances at the handbook) “Well, technically, only people who give no notice are recorded as DNAs.”'],
            ['Patient rep', '“Wonderful. Another acronym. In English, please?”'],
            ['Junior doctor', '“Did Not Attend. Nothing to do with genetics. Sorry.”'],
            ['Statistician', '“And can we tell who cancelled early?”'],
            ['Junior doctor', '“I am afraid I do not know. I would be inventing it, and I would rather not.”']
          ],
          note: 'The fact appeared because someone asked. The acronym was translated when challenged. Nothing was invented, and “I do not know” became a finding.'
        },
        {
          type: 'dialogue', title: 'Example 2 · Playing action cards',
          lines: [
            ['Professor', '“Obviously the reminders improve attendance. Everyone knows that.”'],
            ['Statistician 1', '(puts a card on the table) “I am playing The Stupid Question. Improve it compared with what?”'],
            ['Professor', '“…Compared with before. Probably.”'],
            ['Statistician 2', '“Then I am playing Show Me the Data. May we see a few real rows?”'],
            ['Patient rep', '“Game master hat on. Exhibit coming up.” (turns the console round) “Hat off. I would like to see this too; I am a patient with a diary.”'],
            ['Statistician 2', '“Why does this patient have two appointments on the same day?”'],
            ['Junior doctor', '“Ah. A rebooking, I think. I am not sure how we record those.”']
          ],
          note: 'Cards are announced and left on the table. Ordinary questions flowed in between, without any card.'
        },
        {
          type: 'dialogue', title: 'Example 3 · Behaviour card and patient question',
          lines: [
            ['Game master', '(quietly shows the professor a behaviour card)'],
            ['Professor', '“Surely this is just a t-test?”'],
            ['Statistician', '“What would we need to know before we could say that?”'],
            ['Patient rep', '(game master hat off, in character) “I have a question. What does ‘5% fewer missed appointments’ mean for me? I have a bus pass and a bad knee.”'],
            ['Statistician 1', '“Playing Translate the Result: out of 100 people like you, about five more would turn up.”'],
            ['Patient rep', '“That I can use. Thank you.”']
          ],
          note: 'The behaviour card was never announced. The patient question was public and was answered in plain English.'
        }
      ]
    },
    {
      id: 'golden', title: 'Five rules to remember',
      blocks: [
        { type: 'ol', items: [
          'Ask the obvious questions. They are usually the important ones.',
          'Answer what you are asked, honestly. Never invent a fact.',
          'Private stays private until someone asks.',
          'Plain English beats jargon. The patient representative is listening.',
          'It is a game. Exaggerate a little.'
        ] }
      ]
    }
  ],

  // ---------------------------------------------------------------- quick-start sheet
  quickStart: {
    objective: 'Produce a scientifically defensible statistical analysis plan. No analysis is run. “This cannot be answered with these data” is an acceptable conclusion. Nothing is graded.',
    rules: [
      'Face-to-face conversation. No formal turns. Statisticians lead the questioning.',
      'Statisticians may ask any question at any time. Action cards are optional extras.',
      'Clinicians answer relevant questions honestly, in character. Never invent facts. If you do not know, say so.',
      'Private stays private until a relevant question is asked. Once said aloud it is public.',
      'Plain English beats jargon. The patient representative will insist.',
      'Game master hat on = out of character (pause, cards, timer). Hat off = back in the consultation.'
    ],
    missing: [
      'Say it out loud: “We do not know that.”',
      'Write it down as an open question in the plan.',
      'Ask whether it could be found, and what it would cost.',
      'Decide what to do without it. A plan that admits its gaps is a good plan.'
    ],
    deliverable: 'A written analysis plan, presented to the class in a few minutes, with an honest account of what remains unknown.'
  },

  // ---------------------------------------------------------------- phase scenes (guided gameplay)
  // Each scene is a short scripted act. Actions are rendered as buttons inside the scene.
  // action.type: draw | prepareTwist | revealTwist | exhibits | hint | plan | glossary | quests | debrief | key | export | roles | brief | print | notes
  scenes: {
    intro: {
      act: 'Act I', title: 'Welcome to the consultation',
      objective: 'Everyone knows what the game is, who they are, and what the group has to produce by the end.',
      say: [
        '“Welcome. For the next three hours we are a hospital research team, two statisticians and a patient representative. The hospital wants to know whether a treatment works. The statisticians’ job is to design a defensible analysis plan. We will not run any analysis.”',
        '“Statisticians may ask anything, at any time. The cards are extras, not permission slips. Clinicians: share what you know when you are asked, never invent, and say so when you do not know. Nothing is graded.”'
      ],
      tasks: [
        'Read the public case file aloud (button below).',
        'Place the quick-start sheet in the middle of the table, or have everyone skim the rulebook on their phones (five minutes).',
        'Check the roles below. Swap by agreement; nobody has to play a role they do not want.',
        'Give each player their private handbook, or send them to “Players” on their own phone.',
        'Give each statistician three action cards (one set per group, cut along the guides).',
        'Start the timer.'
      ],
      players: [
        { who: 'Everyone', text: 'Skim the quick-start sheet. Ask the game master anything that is unclear.' },
        { who: 'Statisticians', text: 'Take your three action cards. Remember that you can ask any question without one.' },
        { who: 'Clinicians', text: 'Collect your handbook. Do not read it aloud or show it to anyone.' },
        { who: 'Patient representative', text: 'You hold the console. You are also the game master. Open the Game master handbook if in doubt.' }
      ],
      materials: ['Quick-start sheet', 'Public case file', 'Private role handbooks', 'Statistician action cards'],
      actions: [
        { type: 'brief', label: 'Show the public case file' },
        { type: 'roles', label: 'Who is playing whom' },
        { type: 'print', label: 'Print or reprint materials', target: 'teacher-print' }
      ],
      stall: ['If the group is unsure, read the quick-start sheet aloud together. It takes about two minutes.', 'If roles are taking long, keep the assigned ones. Swapping can happen later.'],
      ready: 'Everyone has a role and something to read, the statisticians hold their cards, and each person can say in one sentence what the group has to produce.'
    },
    prep: {
      act: 'Act II', title: 'Private preparation',
      objective: 'Each player quietly learns their character, and the clinicians learn their facts.',
      say: ['“Ten minutes of silent reading. Read only your own sheet. Pick two or three phrases you might use, and note your side quest. Statisticians, choose your first three questions. Nobody discusses their sheet yet.”'],
      tasks: [
        'Start the timer and let people read quietly.',
        'Read your own patient representative sheet and the first-consultation section of the Game master handbook.',
        'Check that every clinician has found their handbook’s glossary and example answers.',
        'Check each statistician has three action cards on the table.',
        'Do not read the clinicians’ or statisticians’ sheets yourself.'
      ],
      players: [
        { who: 'Clinicians', text: 'Read the facts and plain-English translations. You may read lines straight from your sheet. Pick three phrases you might use. Find your side quest.' },
        { who: 'Statisticians', text: 'Read your question toolkit. Choose your first three questions. Read your side quest.' },
        { who: 'Patient representative', text: 'Read your sheet and the Game master handbook. Decide your hat signal.' }
      ],
      materials: ['Role handbooks', 'Action cards', 'Pen and paper'],
      actions: [{ type: 'roles', label: 'Who is playing whom' }, { type: 'print', label: 'Print a missing handbook', target: 'teacher-print' }],
      stall: ['If a clinician says “I know no medicine”: good. The sheet gives you the words and what they mean; read them verbatim if you like.'],
      ready: 'Everyone has read their sheet. Anything missed will come out in the consultation, so do not wait for perfection.'
    },
    consult1: {
      act: 'Act III', title: 'The first consultation',
      objective: 'The statisticians form a provisional understanding of the research question and the available data.',
      say: [
        '“Professor, perhaps you could start by explaining what you want to investigate?”',
        '“Statisticians, the floor is yours. The most obvious question is usually the best one.”',
        'To close: “Let us pause there. Statisticians, in two minutes: what is the question, and what data do we actually have?”'
      ],
      tasks: [
        'Invite the professor to introduce the study.',
        'Let the statisticians lead the questioning.',
        'Introduce a behaviour card after about seven minutes.',
        'Interrupt occasionally with a patient question.',
        'Reveal evidence when someone asks to see the data.',
        'Ask for a short summary before ending the act.'
      ],
      players: [
        { who: 'Statisticians', text: 'Lead. Ask anything. Play an action card when you want the effect.' },
        { who: 'Professor and junior doctor', text: 'Answer relevant questions honestly from your handbook. Do not volunteer every fact. If you do not know, say so.' },
        { who: 'Patient representative', text: 'Stay in character. Ask what people mean when they use jargon.' }
      ],
      materials: ['Action cards', 'Role handbooks', 'Clinical glossary', 'Paper for notes'],
      cards: { every: 7 },
      actions: [
        { type: 'draw', deck: 'behaviour', label: 'Draw a behaviour card', when: 'After about seven minutes, at a pause.' },
        { type: 'draw', deck: 'patient', label: 'Ask a patient question', when: 'When the jargon thickens or the talk goes abstract.' },
        { type: 'exhibits', label: 'Show the data', when: 'When asked, or when a statistician plays Show Me the Data.' },
        { type: 'glossary', label: 'Look up a term' },
        { type: 'hint', label: 'Offer a hint', when: 'Only if the group has been stuck for a couple of minutes.' },
        { type: 'notes', label: 'Make a note' }
      ],
      stall: ['Ask the statisticians which of their three questions they have not yet asked.', 'Play a patient question to restart the conversation.'],
      ready: 'The statisticians have a provisional understanding of the research question and the available data. They do not need to have discovered everything.'
    },
    prelim: {
      act: 'Act IV', title: 'The preliminary plan',
      objective: 'A first written draft of the plan exists, even if it is rough and full of question marks.',
      say: ['“Statisticians, hold the pen. Write down a first draft of the plan using the worksheet. Where you are unsure, write ‘to be confirmed’. Clinicians, you may comment, but the statisticians decide what goes on the page.”'],
      tasks: [
        'Hand out the analysis plan worksheet (print it, or use the plan tab on the console).',
        'Let the statisticians lead the drafting. Resist the urge to solve it for them.',
        'Allow brief questions to the clinicians. They answer in character.',
        'Ask for a one-minute summary at the end.',
        'Remind everyone that unfinished sections are fine.'
      ],
      players: [
        { who: 'Statisticians', text: 'Draft the plan. Mark gaps clearly.' },
        { who: 'Clinicians', text: 'Stay available to answer clarifying questions.' },
        { who: 'Patient representative', text: 'Check whether the draft says what “works” means to a patient.' }
      ],
      materials: ['Analysis plan worksheet', 'Paper for notes'],
      actions: [
        { type: 'plan', label: 'Open the analysis plan', when: 'To write on the console instead of on paper.' },
        { type: 'print', label: 'Print the worksheet', target: 'teacher-print' },
        { type: 'hint', label: 'Offer a hint' },
        { type: 'notes', label: 'Make a note' }
      ],
      stall: ['Ask the group which part of the plan they feel least sure about, and write that down first.'],
      ready: 'A draft exists with at least a question, a comparison, an outcome and a proposed analysis, plus a list of things still unknown.'
    },
    break: {
      act: 'Act V', title: 'Break',
      objective: 'A real break for everyone. The game master chooses two twists for Act VI.',
      say: ['“Fifteen minutes. Clinicians: please do not discuss your sheets with the statisticians over coffee.”'],
      tasks: [
        'Start the timer and take a proper break.',
        'Prepare twists, ideally one new-information and one change-of-question. They stay hidden until Act VI.',
        'Do not read the twists out yet.'
      ],
      players: [{ who: 'Everyone', text: 'Stretch. Fetch coffee. Do not reveal private information.' }],
      materials: ['Coffee'],
      actions: [
        { type: 'prepareTwist', kind: 'new-information', label: 'Prepare a new-information twist' },
        { type: 'prepareTwist', kind: 'change-of-question', label: 'Prepare a change-of-question twist' }
      ],
      stall: ['Nothing to stall: it is a break.'],
      ready: 'People are back at the table and two twists are prepared (or one, if time is short).'
    },
    consult2: {
      act: 'Act VI', title: 'The second consultation',
      objective: 'The group responds to new information and a changed question, and revises its plan.',
      say: [
        '“Welcome back. Some news has arrived…” (reveal a twist and read it out exactly)',
        '“Statisticians, what does this change in your plan, even if the answer is nothing?”'
      ],
      tasks: [
        'Reveal the first twist after about five minutes and read it aloud, verbatim.',
        'Remind clinicians that the twist is now a fact. They may not add detail beyond the card.',
        'Continue behaviour and patient cards roughly every seven minutes.',
        'Reveal the second twist around the middle of the act, if time allows.',
        'Ask the statisticians to say what has changed in their plan before ending the act.'
      ],
      players: [
        { who: 'Statisticians', text: 'Question the new information. Revise the plan; you may also decide that nothing changes.' },
        { who: 'Clinicians', text: 'Treat the twist as established. Keep to your handbook for everything else.' },
        { who: 'Patient representative', text: 'Ask what the new information means for patients.' }
      ],
      materials: ['Action cards', 'Role handbooks', 'Draft plan'],
      cards: { every: 7 },
      actions: [
        { type: 'revealTwist', label: 'Reveal a twist', when: 'About five minutes in, and again around the middle.' },
        { type: 'draw', deck: 'behaviour', label: 'Draw a behaviour card', when: 'About every seven minutes.' },
        { type: 'draw', deck: 'patient', label: 'Ask a patient question' },
        { type: 'exhibits', label: 'Show the data' },
        { type: 'hint', label: 'Offer a hint', when: 'Only if the group has been stuck for a couple of minutes.' },
        { type: 'notes', label: 'Make a note' }
      ],
      stall: ['Ask what has changed in the plan since the break, even if the answer is “nothing”.', 'Ask the junior doctor how the new information fits what they see in the records.'],
      ready: 'The statisticians have said what each twist changes in their plan, or why it changes nothing.'
    },
    final: {
      act: 'Act VII', title: 'The final plan',
      objective: 'A complete written plan with a decision, or an honest “unresolved”, for every section.',
      say: [
        '“Time to write the final plan. Clinicians and patient representative: five minutes to answer clarifying questions, then you become critical readers.”',
        '“You will have about four minutes to present. Choose a presenter, or present together.”'
      ],
      tasks: [
        'Remind the group to finish every section, or mark it as unresolved.',
        'Ask the patient representative (yourself) whether the plan says what the result would mean to a patient.',
        'Remind the group that “the question cannot be answered with these data” is a valid conclusion.',
        'Ask who will present. Give a two-minute warning at the end.'
      ],
      players: [
        { who: 'Statisticians', text: 'Write the final plan. Be explicit about assumptions and limits.' },
        { who: 'Clinicians', text: 'Answer clarifying questions, then challenge the draft as a sceptical colleague would.' },
        { who: 'Patient representative', text: 'Check the plan would make sense to a patient.' }
      ],
      materials: ['Analysis plan worksheet or console', 'Notes from earlier acts'],
      actions: [
        { type: 'plan', label: 'Open the analysis plan' },
        { type: 'hint', label: 'Offer a hint' },
        { type: 'export', label: 'Export the session record' },
        { type: 'notes', label: 'Make a note' }
      ],
      stall: ['Ask which section would be hardest to defend to a sceptical colleague, and fix that first.'],
      ready: 'Every section has a decision or an explicit “unresolved”, and someone is ready to present.'
    },
    present: {
      act: 'Act VIII', title: 'Group presentations',
      objective: 'Each group presents its plan to the class in a few minutes and answers one question.',
      say: ['“Four minutes: the question you can answer, what you needed to know about the data, your analysis and its assumptions, what you would tell a patient, and what remains unresolved.”'],
      tasks: [
        'The teacher runs the order of presentations.',
        'The group presents its plan.',
        'Listen for questions and answer one or two.',
        'Pause the timer if the teacher asks for time.'
      ],
      players: [
        { who: 'Presenter', text: 'Four minutes. Say what you can answer and what you cannot.' },
        { who: 'Everyone else', text: 'Listen for differences from your own plan.' }
      ],
      materials: ['The final plan', 'Notes'],
      actions: [{ type: 'plan', label: 'Open the analysis plan', when: 'To present from the console.' }, { type: 'export', label: 'Export the session record' }],
      stall: ['If a presenter dries up, ask: “What would you say to the patient?”'],
      ready: 'Every group has presented and been asked at least one question.'
    },
    debrief: {
      act: 'Act IX', title: 'Debrief',
      objective: 'Reflect on the reasoning, the information and the experience of a consultation. No scores.',
      say: ['“No marks. Let us compare notes. First: the secret side quests.”'],
      tasks: [
        'Reveal the side quests and let everyone laugh.',
        'Work through two or three debrief questions, then the consultation-experience questions.',
        'Invite the statisticians to say which question changed the plan.',
        'Invite the clinicians to say what it was like to be questioned.',
        'Save a reflection and export the record, if the group wants one.'
      ],
      players: [
        { who: 'Everyone', text: 'Say what changed your mind and what you would do differently.' },
        { who: 'Clinicians', text: 'Say which questions helped and which annoyed you, in character or out.' },
        { who: 'Statisticians', text: 'Say what it felt like to ask basic questions out loud.' }
      ],
      materials: ['Notes', 'Plan'],
      actions: [
        { type: 'quests', label: 'Reveal the side quests' },
        { type: 'debrief', label: 'Show the debrief questions' },
        { type: 'key', label: 'Teacher key (spoilers)', when: 'Only after the presentations, and only if the teacher asks.' },
        { type: 'export', label: 'Export the session record' }
      ],
      stall: ['Ask the quietest person which question they remember best.'],
      ready: 'The questions have been discussed and the notes exported if wanted. Thank everyone and put the console away.'
    }
  },

  // ---------------------------------------------------------------- teacher materials
  materialsList: [
    { id: 'quickstart', title: 'Quick-start sheet', visibility: 'public', copies: '1 per group', when: 'On the table from the start', pages: 1 },
    { id: 'rules', title: 'Rulebook', visibility: 'public', copies: '1 per group (optional; everyone can read it on a phone)', when: 'Before the game', pages: 5 },
    { id: 'case', title: 'Public case file', visibility: 'public', copies: '1 per group', when: 'Act I', pages: 1 },
    { id: 'actions', title: 'Statistician action cards', visibility: 'public', copies: '1 set per group (6 cards; 3 per statistician)', when: 'Act I', pages: 1 },
    { id: 'glossary', title: 'Clinical glossary', visibility: 'public', copies: '1 per group', when: 'Act I', pages: 1 },
    { id: 'worksheet', title: 'Analysis plan worksheet', visibility: 'public', copies: '1 per group; hand out in Act IV', when: 'Act IV', pages: 3 },
    { id: 'exhibits', title: 'Evidence exhibits', visibility: 'public', copies: '1 set per group (optional; the console shows them too)', when: 'On request in Acts III and VI', pages: 4 },
    { id: 'gm', title: 'Game master handbook', visibility: 'private', copies: '1 per group, for the patient representative', when: 'Before Act I', pages: 4 },
    { id: 'role-patient', title: 'Patient representative sheet', visibility: 'private', copies: '1 per group', when: 'Before Act I', pages: 1 },
    { id: 'role-professor', title: 'Professor handbook', visibility: 'private', copies: '1 per group', when: 'Before Act II', pages: 2 },
    { id: 'role-junior', title: 'Junior doctor handbook', visibility: 'private', copies: '1 per group', when: 'Before Act II', pages: 2 },
    { id: 'role-statistician1', title: 'Statistician 1 toolkit', visibility: 'private', copies: '1 per group', when: 'Before Act II', pages: 1 },
    { id: 'role-statistician2', title: 'Statistician 2 toolkit', visibility: 'private', copies: '1 per group', when: 'Before Act II', pages: 1 },
    { id: 'teacher', title: 'Teacher guide', visibility: 'teacher', copies: '1 for the teacher', when: 'Before the session', pages: 4 },
    { id: 'key', title: 'Teacher answer key (spoilers)', visibility: 'teacher', copies: '1 for the teacher; never given to groups', when: 'For the final discussion', pages: 1 }
  ],

  durationAdvice: [
    ['180 minutes (standard)', 'The full game with a proper break and time for every group to present.'],
    ['120 minutes', 'Shorter acts. Break reduced to five minutes. Presentations limited to three minutes per group.'],
    ['90 minutes', 'Skip the break (or make it a stretch). One twist only. Present in two minutes per group.'],
    ['Longer than 180', 'Add time to the two consultations rather than to the plans. Use the +/- buttons on the timer at any point.']
  ],

  teacherChecklist: [
    'Decide how many groups (four or five students each).',
    'Print the public pack: quick-start, case file, action cards, glossary.',
    'Print the private handbooks, one set per group. Keep each set separate and face down.',
    'Cut the action cards along the guides.',
    'Print the analysis plan worksheet (hand out in Act IV, not before).',
    'Open the site on one device per group and test that it loads. Install it for offline use if wanted.',
    'Prepare a QR code (any free generator) linking to the site, for display.',
    'Read the teacher guide. You do not need to read any private handbook.',
    'Decide on the session length (180 minutes, or a shorter plan).',
    'Keep the answer key for yourself.'
  ],

  teacher: [
    {
      id: 'glance', title: 'At a glance',
      blocks: [
        { type: 'table', head: ['', ''], rows: [
          ['Audience', 'Master’s students in applied biostatistics. No clinical background needed.'],
          ['Prerequisites', 'Basic survival analysis: censoring, hazard ratios, Kaplan–Meier curves. Nothing to be calculated.'],
          ['Duration', 'About three hours, including a 15-minute break. Shorter versions are possible.'],
          ['Group size', 'Four or five students per group; one shared device per group.'],
          ['Room', 'One table or cluster of desks per group, in conversational range of each other.'],
          ['Teacher role', 'Not required to explain mechanics. See “Your role”.'],
          ['Format', 'Face-to-face role-play. Not assessed.']
        ] }
      ]
    },
    {
      id: 'groups', title: 'Dividing the class',
      blocks: [
        { type: 'p', text: 'Use groups of five where possible. Groups of four work too: one student plays both clinicians. Use the calculator below to split a class. Let students choose roles by agreement or at random. Encourage those who find consultation intimidating to try a statistician role. Nobody is forced.' },
        { type: 'groups' }
      ]
    },
    {
      id: 'printing', title: 'What to print',
      blocks: [
        { type: 'p', text: 'Everything can be printed from the print centre below, without creating a game session. Public items are placed on the table. Private items are handed out individually and kept away from the others. Print one set per group, or use the “copies” setting in the print dialogue.' },
        { type: 'materials-table' },
        { type: 'p', text: 'The complete pack prints public material first, then private. Separate the private sheets and hand each out face down. Print the answer key on its own: it is not part of the pack.' },
        { type: 'print-centre' }
      ]
    },
    {
      id: 'access', title: 'How students access the application',
      blocks: [
        { type: 'ul', items: [
          'Display a QR code linking to the site. Any free QR generator will do; none is built in.',
          'The same address serves every group. Each group’s session lives only on its own device.',
          'One shared device per group, normally the game master’s, is enough. Other players may read their own role sheet on their own phone, or use paper.',
          'After one online visit the site works offline in most browsers. Test this before relying on it.',
          'Nothing is sent anywhere. There are no accounts.'
        ] }
      ]
    },
    {
      id: 'intro', title: 'Your introduction (about five minutes)',
      blocks: [
        { type: 'p', text: 'You need very little. Say something like this, then stop talking:' },
        { type: 'callout', title: 'Suggested introduction', text: '“This is a role-playing game about a statistical consultation. You are in groups of four or five. One person per group runs the console on a single device; everyone else needs paper. Open the website, choose “How to play” if you have not played before, and follow the instructions. You have three hours. Everything you need is on the website. Enjoy.”' },
        { type: 'p', text: 'Mention the break, the presentations and the debrief. Do not explain any mechanics and do not describe the scenario; the console will do both.' }
      ]
    },
    {
      id: 'during', title: 'During the game',
      blocks: [
        { type: 'ul', items: [
          'Circulate quietly. Listen more than you speak.',
          'Resist answering methodological questions. Redirect: “Who in your team might know that?”',
          'If a group is stuck for several minutes, suggest they ask the console’s hint, or ask what question they have not yet asked.',
          'Announce the time at the break, at the start of Act VII and five minutes before presentations.',
          'Do not read the clinicians’ handbooks. You would only spoil it for yourself.',
          'If a group finishes early, ask what they would do with an extra week of data collection.'
        ] }
      ]
    },
    {
      id: 'presentations', title: 'Presentations and final discussion',
      blocks: [
        { type: 'ol', items: [
          'Each group presents for about four minutes: what they could answer, what they would need to know about the data, the analysis and its assumptions, what they would tell a patient, and what remains unresolved.',
          'Allow one question from another group or from you (two minutes). With many groups, shorten to three minutes each.',
          'Run a whole-class discussion for 15 minutes. Compare plans: where did groups differ, and why?',
          'Ask about the experience of consultation: which questions helped, which irritated, which felt too obvious to ask?',
          'Use the answer key only to prompt discussion, never to mark plans. A simple, defensible plan is a good plan.'
        ] }
      ]
    },
    {
      id: 'duration', title: 'Adapting the duration',
      blocks: [
        { type: 'table', head: ['Plan', 'How it changes'], rows: 'durationAdvice' },
        { type: 'p', text: 'Choose the session length on the setup screen. Each group can still pause, extend or skip phases from the console.' }
      ]
    },
    {
      id: 'checklist', title: 'Preparation checklist',
      blocks: [{ type: 'checklist' }]
    },
    {
      id: 'key', title: 'Teacher answer key',
      blocks: [{ type: 'key' }]
    }
  ],

  // ---------------------------------------------------------------- game master handbook
  gm: [
    {
      id: 'welcome', title: 'You are the patient representative and the game master',
      blocks: [
        { type: 'p', text: 'You will play two roles at once, and both are straightforward. You do not need to know the correct answer, you are not examining anyone, and you do not need to have run the game before. The console tells you what to do in each act.' },
        { type: 'table', head: ['Hat', 'What you do'], rows: [
          ['Patient representative (in the fiction)', 'Join the consultation as an outspoken patient representative. Ask what words mean. Insist on results that matter to patients. Be unimpressed by jargon, politely.'],
          ['Game master (outside the fiction)', 'Run the timer, deal cards, reveal exhibits and twists, nudge the group when it stalls, close each act and lead the debrief.']
        ] },
        { type: 'callout', title: 'Switching hats', text: 'Say “game master hat on” before stepping out of character, and “hat off” when you step back in. Anything said between those phrases is about the game, not the fiction. Keep it short; the consultation is more fun than the logistics.' }
      ]
    },
    {
      id: 'before', title: 'Before you start (ten minutes)',
      blocks: [
        { type: 'ol', items: [
          'Read your own patient representative sheet.',
          'Read this handbook once. You can skim the second half; the console repeats everything at the right moment.',
          'Do not read the clinicians’ or statisticians’ sheets. Their private information should be news to you.',
          'Create the session in the console and check the roles.',
          'Place the quick-start sheet in the middle of the table.'
        ] }
      ]
    },
    {
      id: 'console', title: 'How the console works',
      blocks: [
        { type: 'p', text: 'The console opens on the guided scene for the current act. It tells you the objective, what to say, what to do, which cards to deal and when the group is ready to move on. The buttons you need are inside the scene. The tabs beneath (Roles & facts, Card decks, Evidence, Analysis plan, Debrief, Print) are advanced tools that you rarely need.' },
        { type: 'ul', items: [
          'Tick the tasks as you go. Progress is saved on this device.',
          'The timer is a guide. Pause it for discussion, add or remove minutes, or move on early.',
          'The console is yours. Keep it out of other players’ sight when showing private cards.'
        ] }
      ]
    },
    {
      id: 'flow', title: 'Information flow: what you introduce, and when',
      blocks: [
        { type: 'p', text: 'This is the rule that matters most: facts, twists and prompts are different things.' },
        { type: 'cards' }
      ]
    },
    {
      id: 'running', title: 'Running the session',
      blocks: [
        { type: 'ul', items: [
          'Starting the consultation: ask the professor to say what they want to investigate. Then stop talking.',
          'Distributing private information: handbooks go out before Act II. After that, nothing private is dealt except behaviour cards.',
          'Behaviour cards: about every seven minutes, at a pause. Show the card only to the player it names. They play it naturally.',
          'Patient questions: occasionally, in character, when the talk goes abstract. Read it aloud. Allow two minutes of answers, then move on.',
          'Twists: in Act VI, not before. Read them aloud, verbatim. They are facts from then on.',
          'Action cards: when a statistician plays one, let the effect happen (a plain answer, an exhibit, a drawn timeline). If it is Show Me the Data, open the exhibits.',
          'Timer: start it at the beginning of each act. When it hits zero, give a two-minute warning, not a hard stop.',
          'Closing each act: ask for a one-minute summary; name one unresolved item; check whether the “before moving on” box is satisfied; then continue.'
        ] }
      ]
    },
    {
      id: 'problems', title: 'When things go off-script',
      blocks: [
        { type: 'table', head: ['Situation', 'What to do'], rows: [
          ['Someone asks an unexpected question', 'Is it relevant? Pass it to the relevant clinician. If their handbook does not cover it, the answer is “I do not know” or “that is not recorded”. That is a result in itself.'],
          ['A clinician does not know', 'They say so. They may say “I would need to check”. They must not make something up. Treat it as a gap in the plan.'],
          ['The conversation stalls', 'Wait ten seconds. Ask a patient question, or ask the junior doctor to describe a typical patient’s journey. Offer a hint only after a couple of minutes.'],
          ['The statisticians find a problem early', 'Good. Ask them what it would change, then let them carry on. You do not need to save the later twists for something they have already found.'],
          ['The discussion becomes a methodological seminar', 'Step in as the patient: “That is very interesting. What would you tell me?” Or put the clock on. Technical depth is not the goal.'],
          ['A clinician starts inventing', 'Gently: “Is that in your handbook?” Facts come from the sheet or the exhibits.'],
          ['One person dominates', 'Offer the next question to someone who has not spoken, or play a behaviour card that asks for exactly that.'],
          ['The group finishes early', 'Skip ahead, or use the spare time to challenge a plan. Do not pad.']
        ] }
      ]
    },
    {
      id: 'debrief', title: 'The final debrief',
      blocks: [
        { type: 'ol', items: [
          'Reveal the side quests. This is the fun part.',
          'Ask the statisticians which question changed the plan most.',
          'Ask the clinicians what it felt like to be questioned.',
          'Ask the group what remained unidentified, and what they would not claim.',
          'Save a reflection, export the record if wanted, and thank everyone.'
        ] },
        { type: 'callout', title: 'No marks', text: 'The debrief is a conversation, not a result. Do not score, rank or declare a winner.' }
      ]
    },
    {
      id: 'character', title: 'Playing the patient representative',
      blocks: [
        { type: 'ul', items: [
          'You are outspoken, polite and unimpressed by unnecessary jargon.',
          'You are substantive, not a caricature. Your questions are good ones.',
          'Useful phrases: “In English, please?”; “What would that mean for me?”; “Are we studying longer lives or better-looking scans?”; “What do you not know?”.'
        ] }
      ]
    }
  ],

  debriefExperience: [
    'Statisticians: which question felt too obvious to ask, and what happened when you asked it?',
    'Clinicians: which questions helped, and which merely irritated you?',
    'Patient representative: when did a plain-English question change the discussion?',
    'Everyone: what would you do differently in a real consultation tomorrow?'
  ],

  teacherKeyNote: 'Spoilers. Keep this key away from the groups. Use it to support discussion, never to mark plans.'
};
