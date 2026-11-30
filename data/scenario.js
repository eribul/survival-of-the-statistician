export const SCENARIO = {
  id: 'miracle-lung-cancer',
  title: 'The Miracle Cancer Treatment',
  strapline: 'The assumptions might not survive.',
  setting: 'A university hospital introduced a new treatment for advanced lung cancer in 2021. Its clinical team wants to know whether the treatment improves survival.',
  publicBrief: 'The hospital has records for roughly 600 people diagnosed with advanced lung cancer between 2017 and 2025. Around one third received the new treatment. The clinical team would like a clear answer about whether it works. Your task is to design a defensible analysis, not to run one.',
  fictionalNotice: 'All people, dates, institutions and records in this exercise are fictional. The evidence is deliberately synthetic and must not be used for clinical decisions.',
  roles: {
    professor: { name: 'Professor', subtitle: 'Principal investigator', colour: 'violet', aim: 'Wants a hazard ratio, a significant p-value and a result suitable for tomorrow’s press release.', voice: '“I am sure we have that information somewhere.”', brief: 'You lead the research and know the clinical policy and ambitions. You know rather less about how the spreadsheet was assembled. You are confident, impatient and keen to establish that the new treatment is a success.', private: 'The treatment became available in 2021. Before that, nobody at this hospital could receive it. Eligibility depended on fitness, prior treatment response and multidisciplinary judgement. You would like the analysis to support a causal claim, but the data are observational.', disclose: 'Answer relevant questions honestly. Mention the clinical selection process when asked about eligibility or who received treatment. Do not invent data or pretend to know how the database works.',
      oneLine: 'Principal investigator. Confident, ambitious, wants a hazard ratio.',
      does: ['Explain what the team hopes to show, and why it matters.', 'Answer questions about clinical policy, eligibility and research ambitions.', 'Push for a clear result, then gradually accept what the data can honestly support.'],
      materials: ['Private professor handbook (facts, phrases, plain-English glossary, side quest)', 'The public case file and glossary', 'Behaviour cards, shown to you privately by the game master when needed'],
      answers: [
        { q: 'Why was this patient given the new treatment and that one not?', a: 'Ah, that went through the multidisciplinary team. Fitness, previous response and clinical judgement. I would not say it was written down as neatly as I would like.' },
        { q: 'Can we compare with patients treated before 2021?', a: 'We do have the older cohort. Of course, the new drug was not available to them, and supportive care has moved on since.' },
        { q: 'What do you mean by “works”?', a: 'Longer survival, naturally. Though I concede there is a balance with toxicity. And no, we do not have complete quality-of-life data.' },
        { q: 'How were the data collected?', a: 'I would have to defer to my junior colleague on that. I am sure we have that information somewhere.' }
      ],
      unknown: ['How the database was assembled, or what each column was originally intended to mean.', 'Exact dates for individual patients.', 'Anything about outcomes that is not in your handbook. Say so, rather than guess.'] },
    junior: { name: 'Junior doctor', subtitle: 'Knows the records and their many footnotes', colour: 'teal', aim: 'Wants to leave clinic on time and would prefer not to review 600 paper charts.', voice: '“Well, technically, that is not quite true.”', brief: 'You know the records, exceptions and collection routines. You have more practical knowledge than the professor, although you may be reluctant to volunteer extra work.', private: 'Treatment often began after diagnosis, usually two weeks to six months later. Some patients died before they could start. Structured ECOG data are only available from 2022. Follow-up comes from clinic records and a registry link for residents.', disclose: 'Correct incorrect statements. Distinguish recorded dates from the dates clinicians would ideally like. Say “I do not know” when you do not know. Do not invent clinical facts.',
      oneLine: 'Knows the records, the exceptions and the footnotes. Busy.',
      does: ['Answer practical questions about records, dates and how data were collected.', 'Correct the professor when a statement is not quite true.', 'Resist volunteering extra work, but never refuse an honest answer.'],
      materials: ['Private junior doctor handbook (facts, phrases, plain-English glossary, side quest)', 'The public case file and glossary', 'Behaviour cards, shown to you privately by the game master when needed'],
      answers: [
        { q: 'When does follow-up begin?', a: 'Well, that depends which date you mean. We have diagnosis, referral and treatment start. They are different columns.' },
        { q: 'What does a blank death date mean?', a: 'Not that the person is alive, I am afraid. Registry linkage works for residents. If someone moved abroad we simply stop knowing.' },
        { q: 'Could we get quality-of-life data?', a: 'We did not routinely collect it. I could not review six hundred charts for it, and I would not want to promise what is not there.' },
        { q: 'Can I see an example patient?', a: 'Certainly. The game master has some extracts. Though I may have to say “I am not sure” about some of the columns.' }
      ],
      unknown: ['Why a particular patient was or was not offered treatment (the professor knows the policy; the notes are thin).', 'Anything that is not in your handbook or an exhibit.', 'What a blank means in a field you have not been told about. Say so.'] },
    statistician1: { name: 'Statistician 1', subtitle: 'Question, estimand and methods', colour: 'blue', aim: 'Clarify exactly what question the study can answer.', voice: '“Could we agree what time zero is before choosing a model?”', brief: 'Ask unlimited basic questions. Clarify the research question, target population, treatment strategies, outcome, time zero and estimand. You do not need to perform any calculations.', private: 'Your job is to turn a hopeful sentence into a precise question. Start with the basics: what do they want to know, about whom, compared with what, and measured how? Then ask what would have to be true for the answer to mean what they hope it means.', disclose: 'Explain your reasoning in plain English. A modest, honest question may be more defensible than an ambitious one.',
      oneLine: 'Turns hopeful sentences into precise questions.',
      does: ['Lead the questioning about the research question, population, comparison and outcome.', 'Ask the obvious questions out loud, using action cards when they help.', 'Make sure the group agrees what it is actually trying to estimate before choosing methods.'],
      materials: ['Three action cards', 'Private question toolkit (no clinical facts, side quest included)', 'The public case file and glossary', 'Pen and paper for notes'],
      toolkit: true },
    statistician2: { name: 'Statistician 2', subtitle: 'Data provenance and follow-up', colour: 'blue', aim: 'Find out what the records actually contain.', voice: '“What does a blank cell mean in this particular column?”', brief: 'Ask unlimited basic questions. Investigate date definitions, missingness, follow-up, data linkage and examples of patient histories.', private: 'Ask for a worked example of one ordinary patient from first appointment to last record. Notice every date that appears and ask what each one actually represents. Ask what a blank cell means before assuming it means “no”.', disclose: 'Ask for concrete examples rather than assuming a data dictionary tells the whole story.',
      oneLine: 'Finds out what the records actually contain.',
      does: ['Investigate dates, missing values, follow-up and where the data came from.', 'Ask for concrete examples: one patient, one row, one date.', 'Keep a running list of what is known, unknown and assumed.'],
      materials: ['Three action cards', 'Private question toolkit (no clinical facts, side quest included)', 'The public case file and glossary', 'Pen and paper for notes'],
      toolkit: true },
    patient: { name: 'Patient representative / GM', subtitle: 'Runs the room and asks what matters', colour: 'coral', aim: 'Keep the discussion moving and insist that results mean something to patients.', voice: '“Wonderful. Another acronym. Does it mean I live longer?”', brief: 'You are the game master. Run the timer, deal cards, reveal public twists, keep private information with its recipient and lead the debrief. You are also an outspoken patient representative.', private: 'Your priority is survival that matters to people: absolute differences, uncertainty, time outside hospital, quality of life and relevance to older or less fit patients. Do not allow confident jargon to pass without explanation.', disclose: 'Ask for plain English and patient-facing outcomes. You may offer a hint if discussion stalls, but do not solve the problem for the group.',
      oneLine: 'Outspoken, unimpressed by jargon. Also runs the game.',
      does: ['Play an unimpressed, substantive patient representative inside the consultation.', 'Run the console: timer, cards, exhibits, twists and the debrief.', 'Keep the conversation moving without solving the problem for the group.'],
      materials: ['The game master handbook (how to run the session)', 'Private patient representative sheet (character, phrases, side quest)', 'This console, on the one shared device', 'The public case file and glossary'],
      gm: true },
    clinicians: { name: 'Clinical team (combined)', subtitle: 'Professor and junior doctor in one role', colour: 'violet', aim: 'Balance research ambition with practical record knowledge.', voice: '“I agree with myself, although perhaps not on the date.”', brief: 'With four players, one person combines the professor and junior doctor roles. Switch between ambition and practical knowledge. The two statisticians and patient representative remain separate.', private: 'Use both clinician handbooks. Professor facts concern policy and treatment choice; junior facts concern data collection and dates.', disclose: 'Keep the two perspectives distinct. The patient representative remains game master.',
      oneLine: 'Professor and junior doctor in one person.',
      does: ['Switch between the professor (ambition, policy) and the junior doctor (records, dates).', 'Say which hat you are wearing if it helps the room.'],
      materials: ['Both clinician handbooks (professor and junior doctor)', 'The public case file and glossary', 'Behaviour cards, shown to you privately by the game master'],
      answers: [], unknown: [] }
  },
  handbooks: {
    professor: [
      { id: 'p-ecog', title: 'Performance status', say: '“Obviously, we would not offer immunotherapy to patients with poor performance status.”', meaning: 'ECOG performance status describes how active and independent a person is. Scores run from 0 (fully active) to 4 (completely disabled).', know: 'The new treatment was mainly given to people with ECOG 0–1. This was a clinical selection decision, not random allocation.', reveal: 'When asked who received treatment, eligibility or baseline health.' },
      { id: 'p-line', title: 'Line of treatment', say: '“It is often a second-line option.”', meaning: 'First-line is the initial treatment in a disease setting; second-line is a later treatment after the first has stopped or failed.', know: 'The new treatment was often used after another treatment. The clinical question must specify which treatment history makes a person eligible.', reveal: 'When asked about prior treatment, eligibility or time zero.' },
      { id: 'p-history', title: 'Historical controls', say: '“We have the old cohort for comparison.”', meaning: 'The old-treatment group comes from an earlier calendar period, not from a concurrent randomised comparison.', know: 'The new treatment was unavailable before 2021. Supportive care and referral practices also changed over time.', reveal: 'When asked about calendar time or comparability.' },
      { id: 'p-mdt', title: 'MDT selection', say: '“The multidisciplinary team reviewed every case.”', meaning: 'A multidisciplinary team (MDT) of clinicians discussed eligibility and treatment choices.', know: 'Fitness, prior response and clinical judgement affected eligibility. Reasons for decisions were incompletely recorded.', reveal: 'When asked why a patient did or did not receive treatment.' },
      { id: 'p-tox', title: 'Toxicity', say: '“There is always a balance of benefit and toxicity.”', meaning: 'Toxicity means harmful effects of treatment, such as fatigue, inflammation or hospital admission.', know: 'Early adverse effects may offset later benefit. The current database does not have complete patient-reported quality-of-life measures.', reveal: 'When asked what “works” should mean to patients.' },
      { id: 'p-pall', title: 'Palliative treatment', say: '“The aim is disease control and symptom relief.”', meaning: 'Palliative treatment aims to control illness and symptoms; it does not necessarily mean end-of-life care.', know: 'Both treatment groups were offered symptom support. Symptom support was not recorded consistently as a separate exposure.', reveal: 'When asked about supportive care and outcomes.' },
      { id: 'p-hist', title: 'Histology', say: '“The histology was confirmed in the usual way.”', meaning: 'Histology is examination of tissue to identify the cancer type.', know: 'The same tissue confirmation pathway was used in both groups. This is a benign detail, not the main source of bias.', reveal: 'When asked about diagnostic consistency.' },
      { id: 'p-comorb', title: 'Comorbidity', say: '“The patient had several other conditions.”', meaning: 'Comorbidity means other health conditions present alongside the cancer.', know: 'Comorbidity affected treatment decisions, but the summary field is inconsistently populated before 2020.', reveal: 'When asked about baseline health or confounding.' }
    ],
    junior: [
      { id: 'j-dates', title: 'Diagnosis and treatment dates', say: '“Those are two different dates in the record.”', meaning: 'Diagnosis is when the cancer was diagnosed; treatment start is when the person actually began the new drug.', know: 'Treatment starts ranged from two weeks to six months after diagnosis. Some patients died before they could start.', reveal: 'When asked about dates, exposure definition or early deaths.' },
      { id: 'j-ecog', title: 'ECOG recording', say: '“The structured field was not there in the old records.”', meaning: 'A structured variable is a standard field rather than a free-text note.', know: 'Structured ECOG is available only from 2022. Earlier notes contain incomplete free text.', reveal: 'When asked about missing baseline covariates.' },
      { id: 'j-lost', title: 'Moved away', say: '“We lost reliable follow-up after they moved abroad.”', meaning: 'The person’s later vital status is unknown; this is not the same as being alive.', know: 'Registry-linked death dates are reliable for residents, but follow-up is uncertain after emigration.', reveal: 'When asked what a blank death date or end of follow-up means.' },
      { id: 'j-recist', title: 'Scan schedules', say: '“We scan the new-treatment group more often.”', meaning: 'RECIST is a standard way of classifying tumour response or progression on scans.', know: 'Scans were about every six weeks in the new-treatment group and every twelve weeks in the old group. The recorded progression date is the date detected on a scan.', reveal: 'When asked about progression or scan data.' },
      { id: 'j-referral', title: 'Referral delay', say: '“Some patients arrived in our clinic well after diagnosis.”', meaning: 'Referral date and diagnosis date can differ substantially.', know: 'Some patients were referred years after diagnosis. Only people alive at referral entered this particular database.', reveal: 'When asked who is included and when follow-up begins.' },
      { id: 'j-switch', title: 'Treatment switching', say: '“A few patients crossed over later.”', meaning: 'Some people initially treated under the old approach later received the new drug.', know: 'Switching dates are stored in a separate treatment-episode table.', reveal: 'When asked about treatment changes after baseline.' },
      { id: 'j-death', title: 'Death registry', say: '“The death date is usually the most reliable date we have.”', meaning: 'Vital status and date of death are linked from a registry for residents.', know: 'Cause of death is incomplete. Overall death is more reliably captured than cancer-specific death.', reveal: 'When asked about outcomes or competing causes.' },
      { id: 'j-benign', title: 'Spreadsheet colours', say: '“The spreadsheet colour changed last year.”', meaning: 'A formatting change is not necessarily a change in data definition.', know: 'The colour of one column changed; its meaning did not. This is a benign detail.', reveal: 'When asked whether a spreadsheet change implies a recoding.' },
      { id: 'j-qol', title: 'Quality of life', say: '“We did not routinely ask people to complete those forms.”', meaning: 'Patient-reported quality-of-life data are not routinely available.', know: 'The database cannot support a complete quality-of-life analysis. Do not promise an outcome that was not collected.', reveal: 'When asked about patient-centred outcomes.' },
      { id: 'j-ct', title: 'Clinical abbreviations', say: '“CT is the scan; MDT is the team meeting.”', meaning: 'CT is computed tomography, an imaging scan. MDT is a multidisciplinary team.', know: 'You can explain common abbreviations, but you cannot infer clinical detail that is absent from the record.', reveal: 'When asked to decode jargon.' }
    ],
    statistician1: [
      { id: 's1-estimand', title: 'Define the question', say: '“What contrast are we trying to estimate, for whom and over what horizon?”', meaning: 'An estimand states the target population, treatment strategies, outcome, follow-up and summary measure.', know: 'Do not choose a model before agreeing on the question and time zero.', reveal: 'Use throughout the consultation when the request is vague.' },
      { id: 's1-causal', title: 'Association or causal effect?', say: '“What assumptions would let us interpret this contrast causally?”', meaning: 'An observational association is not automatically the effect of assigning treatment.', know: 'Ask whether the group is claiming that treated patients did better, or that treatment made them do better. These are different claims and need different evidence.', reveal: 'When the professor says the treatment “works”.' },
      { id: 's1-timeline', title: 'Whose clock starts when?', say: '“What event starts the clock for each patient, and does that make sense for everyone in the comparison?”', meaning: 'Follow-up needs a starting point that is meaningful for every person being compared.', know: 'Ask for one example patient and walk through that patient’s clock from the first appointment onwards.', reveal: 'Whenever someone says “follow-up” without saying from when.' }
    ],
    statistician2: [
      { id: 's2-missing', title: 'What does missing mean?', say: '“Is this blank because it was not measured, not recorded or not applicable?”', meaning: 'Different missing-data mechanisms have different implications.', know: 'Ask what each blank means for this variable and this period. A blank can mean none, not measured, not recorded or not applicable.', reveal: 'When the group starts relying on a variable.' },
      { id: 's2-followup', title: 'Last known alive', say: '“What is the last date on which we know this person was alive?”', meaning: 'A blank death date does not mean a person is alive at the end of study.', know: 'Ask what the last date in the record really is: last visit, last contact, or the last time anyone checked.', reveal: 'When the group talks about the end of follow-up.' },
      { id: 's2-progression', title: 'Event or detection date?', say: '“Was progression observed on that date, or did it happen on that date?”', meaning: 'When scans are intermittent, the true progression time may lie between scans.', know: 'Ask how and how often the event is checked for, and whether that is the same for everyone.', reveal: 'When an outcome other than death is proposed.' }
    ],
    patient: [
      { id: 'pt-outcome', title: 'An outcome that matters', say: '“Are we studying longer lives or better-looking scans?”', meaning: 'Overall survival, progression and quality of life are different outcomes.', know: 'You want to know whether people live longer and live better. A better-looking scan matters only if someone can explain why it matters to a patient.', reveal: 'When the team describes what “works” means.' },
      { id: 'pt-absolute', title: 'Absolute benefit', say: '“How likely am I to be alive next Christmas?”', meaning: 'Patients need absolute risks or survival probabilities at a meaningful time horizon, with uncertainty.', know: 'Relative statements are hard to use. You want “out of 100 people like me, how many…” at a time you can picture.', reveal: 'When the professor asks for one number.' },
      { id: 'pt-uncertainty', title: 'Say what is unknown', say: '“Can you tell me what you do not know?”', meaning: 'Clear limitations help people understand how much confidence to place in the result.', know: 'You prefer honest uncertainty to confident numbers. Ask what could change the answer and what the team would still not know.', reveal: 'During interpretation and debrief.' }
    ]
  },
  behaviourCards: [
    ['b01','Professor','“Surely this is just a Cox regression?”','Ask the statisticians what must be true before that model answers the question.'],
    ['b02','Professor','“I read a paper last week that found a 40% benefit.”','Ask whether that study had the same population, time zero and treatment definition.'],
    ['b03','Professor','“We have six hundred patients. That is plenty.”','Ask how many are eligible, treated and observed at the time horizon of interest.'],
    ['b04','Professor','“Everyone knows what progression means.”','Ask whether progression is a biological event or the date it was detected.'],
    ['b05','Professor','“Could we exclude the inconvenient cases?”','Ask for a clinically justified exclusion rule defined before looking at outcomes.'],
    ['b06','Professor','“Can we make the p-value a little smaller?”','Ask what decision the result is meant to inform. Statistical significance is not a treatment effect.'],
    ['b07','Professor','“The board wants five-year survival.”','Ask how much five-year follow-up the newer cohort can actually contribute.'],
    ['b08','Professor','“Just give me one number.”','Ask what uncertainty and absolute outcome measure should accompany it.'],
    ['b09','Junior doctor','Correct one of the professor’s statements, politely but firmly.','Explain the difference between treatment date and diagnosis date.'],
    ['b10','Junior doctor','Use an abbreviation, then explain it when asked.','Choose ECOG, MDT, CT, RECIST or HR.'],
    ['b11','Junior doctor','You are reluctant to review another hundred charts.','Ask what specific uncertainty the review would resolve and whether a sample would suffice.'],
    ['b12','Junior doctor','“That is the date we entered, not necessarily the date it happened.”','Ask the group to distinguish event time from recording or detection time.'],
    ['b13','Junior doctor','Admit that one variable has no reliable definition before 2022.','Suggest documenting the limitation rather than pretending the field is comparable.'],
    ['b14','Junior doctor','Ask which “baseline” variable the statisticians mean.','Make the group state baseline relative to an explicit time zero.'],
    ['b15','Statistician','Ask a basic question that everyone else assumed was obvious.','Use the Stupid Question action card if you have one.'],
    ['b16','Patient representative','Stop the discussion and ask for a jargon-free explanation.','Ask what the proposed result would mean for a person deciding about treatment.'],
    ['b17','Any clinician','Ask the group to name one thing the database cannot answer.','A defensible limitation is better than an invented variable.'],
    ['b18','Any player','Give someone else room to speak before the next answer.','Invite a quieter player to ask the next question.'],
    ['b19','Professor','“Could we adjust for everything in the spreadsheet?”','Ask whether every variable is measured well and whether adjustment could create new bias.'],
    ['b20','Junior doctor','“A blank is not always a no.”','Ask what blank values mean for this field and time period.']
  ].map(([id,source,prompt,move])=>({id,source,prompt,move})),
  patientCards: [
    ['q01','“Does anyone in this room actually speak English?”','Translate the current claim into plain language without using an acronym.'],
    ['q02','“What does a hazard ratio of 0.72 mean for me?”','Explain a relative rate comparison and what it does not say about an individual’s probability.'],
    ['q03','“Are we studying longer lives or better-looking scans?”','Separate overall survival from progression or scan response.'],
    ['q04','“How likely am I to be alive next Christmas?”','Discuss absolute survival probability at a stated time horizon and uncertainty.'],
    ['q05','“What happens to the other half?”','Explain what a median does and does not tell us about individuals.'],
    ['q06','“My husband was not a failure.”','Avoid language that labels patients by outcomes or treatment response.'],
    ['q07','“Overlive at what cost?”','Ask about toxicity, time in hospital and quality of life.'],
    ['q08','“Would this apply to someone older and less fit?”','Ask who was represented and who was eligible for treatment.'],
    ['q09','“How much longer, in months?”','Ask for an absolute difference at a clinically meaningful horizon, if supported.'],
    ['q10','“What if the treatment helps some people but harms others?”','Discuss heterogeneity and the limits of subgroup claims.'],
    ['q11','“Why are the people getting the new drug healthier?”','Ask how treatment choice and baseline prognosis are related.'],
    ['q12','“Can I trust a result if the newer patients have not been followed as long?”','Ask about maturity of follow-up and the supported time horizon.'],
    ['q13','“Do I spend more time at home or in hospital?”','Identify whether that outcome is recorded and avoid promising unavailable quality-of-life data.'],
    ['q14','“What does ‘censored’ mean? Have I been censored?”','Explain that observation ended before the event was seen; it is not a judgement about the person.'],
    ['q15','“Does no recorded death mean that someone is alive?”','Distinguish alive at last contact from unknown vital status.'],
    ['q16','“What happens if the cancer progresses before the next scan?”','Explain that the event time may be known only to lie between scans.'],
    ['q17','“Would I have been offered this treatment in 2019?”','Make calendar availability and eligibility part of the target question.'],
    ['q18','“Can you tell me what you do not know?”','State one unresolved uncertainty honestly and explain its consequence.'],
    ['q19','“Is a statistically significant result necessarily important to patients?”','Distinguish statistical evidence from clinical importance and absolute benefit.'],
    ['q20','“What would change your mind?”','Name a diagnostic, sensitivity analysis or data check that could alter the conclusion.']
  ].map(([id,prompt,move])=>({id,prompt,move})),
  twists: [
    ['t01','Crossing curves','new-information','The preliminary Kaplan–Meier sketch appears to cross at around eight months.','Treat this as a prompt to examine time-varying patterns and the proportional-hazards assumption. Do not infer a causal mechanism from a sketch.'],
    ['t09','Cause-specific survival requested','change-of-question','The hospital board asks whether the analysis could concentrate on deaths from lung cancer, which sounds more specific.','Ask the clinicians what the records can support. Do not invent a cause-of-death field that the handbooks do not describe.'],
    ['t03','Eligibility guidance changed','new-information','The hospital revised its eligibility guidance in 2022.','Calendar time may affect both treatment choice and prognosis.'],
    ['t04','Missing treatment starts','new-information','Exact treatment start is missing for a subset of patients, although prior notes may contain partial information.','Decide whether targeted chart review is worth the effort and how uncertainty will be handled.'],
    ['t05','The question changes','change-of-question','The professor now wants to claim that the treatment causes longer survival.','State what additional design assumptions and evidence a causal interpretation requires.'],
    ['t06','Immature follow-up','new-information','The newest treatment cohort has limited follow-up, although the board still requests five-year survival.','Choose a time horizon supported by the data; do not extrapolate by enthusiasm.'],
    ['t10','Pharmacy records found','new-information','The hospital pharmacy has located dispensing records for the new drug. They may give more precise start dates than the clinic notes, but only for some patients.','Decide whether the records are worth using and how to describe patients without a pharmacy date.'],
    ['t11','A reviewer suggests progression','change-of-question','A reviewer asks whether progression-free survival would be a better primary outcome than overall survival.','Ask what progression means in these records, how it is observed, and whether patients would care.']
  ].map(([id,title,kind,prompt,move])=>({id,title,kind,prompt,move})),
  // Twists revised for the guided-play release. Saved sessions may still record these ids, so their
  // original wording is kept here for the dealt-card history only; they are never dealt again.
  legacyTwists: [
    ['t02','Incomplete cause of death','The registry linkage is reliable for dates of death, but cause of death is incomplete.','Reconsider whether overall survival is the most defensible primary outcome.'],
    ['t07','Switching is common','Several patients in the old-treatment group later received the new drug.','Clarify whether the target is an initial-treatment strategy or an as-treated contrast.'],
    ['t08','Scan schedules differ','The team confirms that scan frequency differed between treatment groups throughout the period.','Progression dates may reflect detection processes as well as disease processes.']
  ].map(([id,title,prompt,move])=>({id,title,prompt,move})),
  actionCards: [
    ['The Stupid Question','Ask an obvious basic question that the room has been avoiding.','“I’m playing The Stupid Question. What exactly do we mean by that?”','The clinicians answer plainly, in a sentence or two. Nobody may call the question stupid.','Statistician 1'],
    ['Explain It to Me','Ask another player to explain a term in plain English.','“I’m playing Explain It to Me. What does that abbreviation mean?”','The player explains it without using another unexplained term. The patient representative judges whether it was plain English.','Statistician 2'],
    ['Show Me the Data','Request one of the synthetic evidence exhibits.','“I’m playing Show Me the Data. May we see a few real rows?”','The game master shows one exhibit on the console, or hands over the printed copy. Look at what the fields mean; do not calculate.','Statistician 2'],
    ['Draw the Timeline','Ask the group to map one person’s diagnosis, eligibility, treatment, scans and follow-up.','“I’m playing Draw the Timeline. Can we draw one patient, start to finish?”','A statistician draws on paper while the clinicians dictate one patient’s history, date by date. Dates that nobody knows are marked with a question mark.','Statistician 2'],
    ['Challenge the Assumption','Ask what evidence supports a key assumption.','“I’m playing Challenge the Assumption. What makes us believe that?”','The speaker must say what supports the claim, or admit that it is an assumption. Either answer goes in the notes.','Statistician 1'],
    ['Translate the Result','Ask for a patient-facing absolute measure and its uncertainty.','“I’m playing Translate the Result. What would this mean for 100 patients like the one in front of you?”','The group rephrases the result for the patient representative, who says whether it was clear.','Statistician 1']
  ].map(([title,text,say,effect,holder],i)=>({id:`a0${i+1}`,title,text,say,effect,holder})),
  sideQuests: [
    {role:'professor',title:'The Prior Paper',task:'Mention a previous paper three times and obtain a Kaplan–Meier sketch.'},
    {role:'junior',title:'A Gentle Correction',task:'Correct three factual statements and explain three clinical abbreviations when asked.'},
    {role:'statistician1',title:'A Question for the Ages',task:'Ask one question neither clinician can answer and help retire one unsupported request.'},
    {role:'statistician2',title:'The Data Detective',task:'Obtain a concrete patient timeline and clarify one ambiguous field definition.'},
    {role:'patient',title:'Plain English Please',task:'Obtain a jargon-free explanation and put an absolute benefit measure into the final plan.'}
  ],
  glossary: [
    ['Adverse event','An unwanted health problem occurring during or after treatment; it is not automatically caused by treatment.'],
    ['CT scan','An imaging scan (computed tomography) used to see tumours and how they change.'],
    ['Censoring','The event has not been observed by the last time the person is known to be under observation.'],
    ['Comorbidity','Another health condition present alongside the main disease.'],
    ['Competing risk','An event that prevents the event of interest from occurring or being observed, such as death before cancer progression.'],
    ['Complete response','No remaining sign of the tumour on scans. It is not the same as cure.'],
    ['Contraindication','A reason why a treatment should not be given to a particular person.'],
    ['ECOG performance status','A 0–4 score of how active and independent a person is: 0 fully active, 1 restricted in strenuous activity, 2 able to self-care but unable to work, 3 limited self-care, 4 completely disabled.'],
    ['First-line / second-line','First-line is the initial treatment in a disease setting; second-line is a later treatment, usually after the first has stopped working.'],
    ['Histology','Examination of tissue under a microscope to identify the type of cancer.'],
    ['MDT','Multidisciplinary team: the clinicians who meet to discuss a patient’s diagnosis and treatment options.'],
    ['Palliative treatment','Treatment aimed at controlling disease and symptoms rather than curing. It does not necessarily mean end-of-life care.'],
    ['Partial response','The tumour has shrunk by a defined amount, but has not disappeared.'],
    ['Progression','The cancer has grown or spread according to a standard definition, usually seen on a scan.'],
    ['RECIST','A standard set of rules for judging tumour response or progression on scans.'],
    ['Toxicity','Harmful effects of treatment, such as fatigue, inflammation or hospital admission.'],
    ['Treatment-naive','Not previously treated with a specified therapy or treatment class; the specification matters.']
  ].map(([term,meaning])=>({term,meaning})),
  exhibits: [
    {id:'patients',title:'Exhibit A — Patient cohort',intro:'A small illustrative extract. The full fictional cohort contains approximately 600 people. Blank death dates do not automatically mean that a person is alive.',headers:['ID','Diagnosis','Ever new drug?','New drug start','Death','Last reliable contact'],rows:[['01','2019-03','No','—','2020-06','2020-06'],['02','2021-02','Yes','2021-08','—','2025-09'],['03','2022-04','Yes','2022-06','—','2025-10'],['04','2020-01','No','—','2020-03','2020-03'],['05','2023-11','No','—','—','2024-07'],['06','2024-02','Yes','2024-05','2025-01','2025-01'],['07','2018-09','No','—','2019-11','2019-11'],['08','2021-07','Yes','2021-09','—','2025-08']]},
    {id:'episodes',title:'Exhibit B — Treatment episodes',intro:'Treatment can change over time. The patient-level ever-treated flag hides these sequences.',headers:['ID','Episode','Treatment','Start','Stop / reason'],rows:[['02','1','Old regimen','2021-03','2021-07 / progression'],['02','2','New treatment','2021-08','2022-02 / toxicity'],['06','1','Old regimen','2024-03','2024-05 / progression'],['06','2','New treatment','2024-05','2024-12 / stopped'],['07','1','Old regimen','2018-10','2019-11 / death']]},
    {id:'scans',title:'Exhibit C — Imaging and progression',intro:'Progression is recorded on the date it is detected. The scan schedule differs between treatment groups.',headers:['ID','Treatment group','Previous scan','Detection scan','Recorded progression'],rows:[['02','New','2021-10-01','2021-11-12','2021-11-12'],['03','New','2022-08-01','2022-09-12','2022-09-12'],['04','Old','2019-12-04','2020-02-26','2020-02-26'],['07','Old','2019-05-01','2019-07-29','2019-07-29']]},
    {id:'followup',title:'Exhibit D — Follow-up and linkage',intro:'Vital status, last contact and cause of death have different completeness.',headers:['ID','Registry coverage','Last clinic contact','Moved abroad?','Cause of death'],rows:[['01','Linked','2020-06','No','Lung cancer'],['02','Linked','2025-09','No','—'],['05','Not linked after move','2024-07','Yes','Unknown'],['06','Linked','2025-01','No','Other cause'],['07','Linked','2019-11','No','Unknown']]}
  ],
  hints: [
    'Draw one patient timeline. What must happen before a person can enter the treated group?',
    'What does a blank cell mean for this specific variable and calendar period?',
    'What hypothetical trial would answer the clinical question? Specify eligibility, strategies and time zero.',
    'What happens if death occurs before progression or before treatment can start?',
    'Who is still under observation at the time horizon the professor wants?',
    'Which facts changed the question, and which merely changed how well it can be measured?'
  ],
  openingQuestion: '“Professor, perhaps you could start by explaining what you want to investigate?”',
  sceneExtras: {
    consult1: {
      stall: ['Ask the junior doctor to describe the clinical pathway of a typical patient, from first appointment to last record.']
    },
    consult2: {
      stall: ['Ask the statisticians what has changed in their plan since the break, even if the answer is “nothing”.']
    }
  },
  sideQuestHints: 'Side quests are private role-play prompts, not objectives to optimise. Reveal them after the session; completing none is perfectly acceptable.',
  finalPlanFields: [
    ['question','Research question and estimand','What contrast are we trying to estimate, for whom and over what horizon?'],
    ['population','Target and study population','Eligibility criteria, setting, calendar period and exclusions.'],
    ['strategies','Treatment and comparator','Specify treatment strategies, switching and treatment history.'],
    ['timezero','Time zero','When are eligibility, strategy assignment and follow-up aligned?'],
    ['outcome','Outcome','Define overall survival or another outcome, including how it is observed.'],
    ['followup','Follow-up and censoring','Start, end, delayed entry, last reliable contact and administrative cutoff.'],
    ['biases','Potential biases','Confounding, selection, immortal time, calendar time, missingness and observation.'],
    ['primary','Primary analysis','A justified analysis and the assumptions required.'],
    ['diagnostics','Diagnostics and sensitivity analyses','What will be checked, and what alternative assumptions will be explored?'],
    ['patient','Patient-facing presentation','Absolute outcomes, uncertainty, toxicity, quality of life and relevance.'],
    ['limits','Limitations and unresolved questions','What the data cannot identify or support.']
  ],
  teacherKey: [
    'Align eligibility, treatment assignment and time zero. An ever-treated group defined at diagnosis creates immortal time bias because patients must survive until treatment to enter that group.',
    'A time-varying exposure can describe an association when treatment status changes. It does not by itself remove confounding by indication or calendar time.',
    'A landmark analysis asks a different question among people alive and eligible at the landmark. State the resulting target population clearly.',
    'A target-trial framework forces explicit eligibility, strategies, assignment, follow-up, outcomes and estimand. Emulation still relies on assumptions.',
    'Confounding by indication, calendar time, positivity and unmeasured confounding may remain. No regression model automatically fixes them.',
    'Delayed entry or left truncation requires a defensible entry mechanism and assumptions about survival before entry.',
    'Overall survival is more reliably observed than cause-specific mortality in these fictional records. Competing risks and cumulative incidence are relevant for non-fatal outcomes.',
    'Progression is interval-observed between scans, and different scan schedules may produce differential detection. A recorded scan date is not the biological event time.',
    'Missing data, informative censoring and unknown vital status after emigration require explicit description and sensitivity analysis.',
    'If proportional hazards are implausible, report supported-horizon absolute survival or restricted mean survival time rather than forcing one summary hazard ratio.',
    'Treatment switching changes the estimand. Be explicit whether the question concerns an initial strategy, sustained treatment or actual exposure over time.',
    'A simple, well-justified analysis question is acceptable. A causal claim or quality-of-life endpoint unsupported by these records is not.'
  ],
  debrief: [
    'Which question changed the proposed analysis plan most?',
    'Which apparently important detail turned out not to matter?',
    'What remained unidentified even after all relevant facts were revealed?',
    'How did the patient representative change the discussion or the outcome measure?',
    'What would you communicate to a patient, and what would you explicitly avoid claiming?',
    'What additional data collection would be worth its cost, and what would not?'
  ]
};
