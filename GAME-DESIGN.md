# Survival of the Statistician
*The assumptions might not survive.*

## Purpose and format
A three-hour face-to-face statistical consultation game for master's students in applied biostatistics. Four or five students per group. Two statisticians, two clinicians, one patient representative who doubles as game master (GM). With four, combine clinician roles. No actual analysis, no assessment. The deliverable is a defensible analysis plan, including what cannot be answered. The fun comes from asymmetric information, academic satire, and surprises.

## Roles
Assign randomly or negotiate based on experience and preferences. Clinical experience is optional. If consulting with impatient clinicians makes you nervous, consider volunteering as a statistician: this is a chance to practise. Play your character and exaggerate a little; allow swaps.
- Professor: principal investigator, knows clinical policy and research ambitions, wants a hazard ratio and significant p-value, weak knowledge of data. “I'm sure we have that information somewhere.”
- Junior doctor: knows records, exceptions and collection routines; busy, reluctant to collect more data. “Well, technically, that's not quite true.”
- Statistician 1: clarify research question, estimand, assumptions and methods.
- Statistician 2: investigate data provenance, dates, missingness, follow-up and examples. Both may ask unlimited basic questions.
- Patient representative/GM: runs timer, deals secret facts, introduces twists, asks for meaningful patient-facing outcomes, keeps discussion moving, reveals debrief. “Wonderful. Another acronym.”

## Game flow (180 minutes)
0–15 introduction; 15–25 private preparation; 25–60 consultation 1; 60–75 preliminary plan; 75–90 break; 90–120 consultation 2; 120–140 final plan; 140–165 group presentations; 165–180 debrief. GM can adjust timing. Deal a coherent set of core facts initially, with optional facts later. Clinicians reveal relevant facts when asked, not automatically. They may withhold unsolicited details but must answer relevant questions honestly; if unknown, say so. Keep dealt facts available for later questions. Draw behaviour/patient cards roughly every seven minutes; introduce two compatible twists after provisional plan. Give hints only if needed. Public twists are read aloud. Avoid turning every card into a statistical trap.

## Hybrid interface
One device for GM, physical role sheets/handbooks and action cards for others. Start screen: scenario, group size, random/manual role assignment, print materials. Console: phase, countdown, pause/resume, next phase, secret card reveal/hide, dealt-card history, draw controls, hints, patient questions, database exhibits, side quests, notes, debrief. Private material may be shown to its recipient or printed. No real security needed for this non-assessed game. Make the distinction between secret and public obvious. Provide a simple fallback printable session. Same URL/QR can serve every group. Optional trailer slot, no autoplay or external dependency required.

## First scenario: The Miracle Cancer Treatment
Public brief: A new treatment for advanced lung cancer was introduced at a university hospital in 2021. Data on roughly 600 patients diagnosed 2017–2025; about one third received the new treatment. Clinicians want to know whether it improves survival. All facts and records are fictional. Design an analysis, do not run it.

### Clinical handbooks and fact cards
Each card has: recipient, title, what to say (plausible clinical jargon), what it means (plain English), what you actually know (specific fictional facts), how to play it (what to disclose when asked). Keep methodological interpretation in separate GM/teacher key. Give each clinician a printable one/two-page handbook with glossary and their dealt facts, so non-clinicians can convincingly act the role. Include benign facts as well as traps. Example card inventory:
- Professor: ECOG performance status: 0 fully active, 1 restricted strenuous activity, 2 ambulatory/self-care but unable to work, 3 limited self-care, 4 completely disabled. New treatment mainly ECOG 0–1. Say “Obviously we wouldn't offer immunotherapy to patients with poor performance status.”
- Professor: first-line vs second-line treatment (initial treatment in disease setting vs subsequent treatment); new treatment often second-line. Clarify that eligibility and time zero matter.
- Professor: historical controls, new treatment unavailable before 2021; supportive care changed too.
- Professor: MDT (multidisciplinary team), eligibility based on fitness, prior response and judgement; reasons incompletely recorded.
- Professor: toxicity (harmful treatment effects), early adverse effects may offset later benefit.
- Professor: palliative treatment (symptom relief or disease control rather than cure); both groups offered symptom support.
- Professor: histology (tissue examination), same confirmation procedure in both groups; benign detail.
- Junior: diagnosis vs treatment dates, new treatment starts two weeks to six months after diagnosis; some die before treatment.
- Junior: structured ECOG only from 2022; earlier notes incomplete.
- Junior: patients moved abroad; vital status unknown after last reliable contact.
- Junior: RECIST (standard imaging criteria for tumour response/progression); scans every six weeks in new group vs twelve in old; recorded progression is detection date.
- Junior: referral after diagnosis, sometimes years later; only those alive at referral enter database.
- Junior: switching/crossover; old-treatment patients later receive new drug; dates in separate table.
- Junior: registry-linked death dates reliable for residents, cause of death incomplete.
- Junior: spreadsheet colour changed but definitions did not (benign detail).
- Junior: quality-of-life data not routinely collected; do not promise an analysis of unavailable outcomes.
- Glossary additions: comorbidity, contraindication, treatment-naive (specify treatment/class), complete response, partial response, progression, CT, adverse event. Explain in context; no medical knowledge prerequisite.

### Evidence exhibits
Create coherent synthetic tables for patients, treatment episodes, scans, and follow-up. Example patient rows (dates YYYY-MM): ID 01 diagnosis 2019-03, ever new no, new start blank, death 2020-06; 02 diagnosis 2021-02, ever new yes, new start 2021-08, death blank; 03 diagnosis 2022-04, ever new yes, start 2022-06, death blank; 04 diagnosis 2020-01, ever new no, death 2020-03. Add entry, last contact, registry coverage and data cutoff fields as appropriate. Blank death does not mean alive. Make exhibits consistent with scenario facts and each other. Reveal on request or Show Me the Data action; no computation required.

### Behaviour deck (expand to 18+)
Professor: “Surely this is just a Cox regression?”; mention previous paper; “We have 600 patients”; “Everyone knows what that means”; suggest excluding inconvenient cases; ask for lower p-value; insist on five-year survival; ask for one number. Junior: correct professor; use acronym then explain when asked; resist extra chart review; distinguish recorded from actual date; ask which variable they mean; admit uncertainty. Avoid inventing clinical facts.

### Patient question deck (expand to 18+)
“Does anyone in this room actually speak English?”; “What does a hazard ratio of 0.72 mean for me?”; “Are we studying longer lives or better-looking scans?”; “How likely am I to be alive next Christmas?”; “What happens to the other half?” (median); “My husband was not a failure”; “Overlive at what cost?” (quality of life/toxicity); ask for absolute differences, uncertainty, time outside hospital, relevance to older patients, and whether the result applies to a particular patient. Keep tone dry and substantive.

### Twist deck (expand with compatible variants)
Crossing preliminary KM curves at eight months; incomplete cause-of-death data; changed eligibility guideline; exact treatment start missing for some patients (qualifies prior information); professor now wants causal claim rather than association; limited follow-up in new group but five-year estimate requested. Distinguish new evidence from a change of question. Avoid presenting naive KM as definitive evidence of non-proportional causal effects.

### Physical statistician action cards
The Stupid Question (ask an obvious basic question); Explain It to Me (plain English); Show Me the Data (concrete exhibit); Draw the Timeline (patient history); Challenge the Assumption (ask for evidence); Translate the Result (patient-facing measure). Give each statistician three cards, or all six shared, with optional bonus for useful play. Cards encourage behaviour, never restrict ordinary questions.

### Secret side quests
Professor: mention prior paper three times; get a KM sketch. Junior: correct three factual statements; use three clinical abbreviations and explain on request. Statistician: ask a question neither clinician can answer; get professor to abandon an unsupported request. Patient: obtain a jargon-free explanation; get absolute benefit into plan. Reveal after game. Keep separate role-specific decks.

### Hints and teacher key
Hints: draw one patient timeline; what does a blank cell mean; what hypothetical trial would answer the question; what if death precedes progression; who is observed at chosen horizon. Key: align eligibility, assignment and time zero; immortal time bias from ever-treated groups at diagnosis; time-varying exposure for suitable association questions, landmark analysis changes target population, target trial framework for causal questions; confounding by indication, calendar time, positivity, unmeasured confounding; delayed entry/left truncation assumptions; overall vs cancer-specific survival, competing risks and cumulative incidence vs cause-specific hazards; interval censoring and differential observation for progression; missing data and informative censoring; non-PH and supported-horizon RMST/absolute survival; treatment switching and estimand. No model automatically fixes all issues. Acknowledge unsupported causal claims or unavailable outcomes. Simple justified analysis is acceptable.

## Final consultation record and debrief
Research question/estimand, target and study population, treatment/comparator, time zero, outcome, follow-up/censoring, biases, primary analysis, assumptions/diagnostics, sensitivity analyses, patient-facing presentation, limitations/unresolved questions. Do not reveal this checklist before initial consultation if possible. Optional informal feedback on relevance, reasoning, communication and response to new information; no formal grade or compulsory points. Ask what question changed the plan, what was irrelevant, what remained unidentified, and how the patient representative influenced the outcome.

## Replay and roadmap
Start with one coherent scenario and optional bundles: causal claim; what counts as an event; time is not simple. Core facts should not vanish through randomisation; optional facts/twists can vary. Later scenarios: kidney transplant waiting list (competing risks, time-varying exposure), hip revision (competing mortality), cancer screening (lead-time/length bias), heart failure readmissions (recurrent and terminal events), cancer registry (delayed entry). Each needs its own clinical handbooks, exhibits and answer key. Do not implement all before first pilot is usable.

## Optional trailer
60 seconds, 16:9, British narrator, editorial cartoons, dry Hollywood thriller parody. Narration: “Somewhere in a university hospital, two clinicians have made a groundbreaking discovery. Or at least they think they have. They have six hundred patients, a spreadsheet, and a strong preference for statistical significance. Enter two unsuspecting statisticians. The professor has ambition. The junior doctor has the data. Most of it, anyway. The patient representative has questions nobody seems prepared to answer. Ask stupid questions. Challenge assumptions. Uncover hidden information. You don't have to run a single statistical analysis. You just have to design one that makes sense. Five players. Three hours. One clinical study. Welcome to Survival of the Statistician. The assumptions might not survive.” Trailer is optional and not yet produced.

## Current status
Repository created publicly. Previous attempts to write via ChatGPT GitHub integration returned HTTP 403; no application was committed by those attempts. This specification supersedes the earlier print-only concept. Build and test in Codex; deployment not yet verified.

## Onboarding, guided play and information flow (v2 design)
**Routes.** `#home` (three entries: How to Play, Prepare the Game, Start Playing), `#rules`, `#quickstart`, `#teacher`, `#gm`, `#players`, `#role/<id>`, `#setup`, `#game`. Public pages work without a session.

**Card types and who may see what.** Clinical fact sheets: private to the owning clinician, all given up front, paraphrased when asked, reusable. Behaviour cards: drawn by the GM, shown only to the recipient, performed not announced, change tone not facts. Patient questions: public, read aloud. Twists: drawn in the break, revealed in Act VI, read verbatim, genuinely new information or a change of question, treated as fact. Statistician action cards: public, one use each, never required. Side quests: private, revealed at the debrief. GM hints: GM only, paraphrased. Exhibits: public on request, not to be calculated. The authoritative per-type answers (who draws, receives, reads, when, aloud, keep, reuse, after) are in `data/game.js` `cardTypes`.

**Guided scenes.** Each of the nine phases has objective, say-aloud text, saved checklist, in-scene action buttons, other-player guidance, stall help and a "before moving on" gate. Behaviour/patient cards trigger a ~7-minute nudge.

**Teacher support.** Group calculator (4s and 5s), print centre with public pack, full pack and individual items, a checklist saved locally, and duration plans for 180, 120 and 90 minutes.

**Debrief.** Short group presentations then discussion of methodology and of the consultation experience. Not scored. "This cannot be answered with these data" is a valid conclusion.
