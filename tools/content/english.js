'use strict';
const { H, pairs } = require('../lib');

const syn = (ch, table) => pairs('Vocabulary: ' + ch, 'Easy', k => `Choose the word closest in meaning to "${k}".`, table, (k, a) => `"${k}" means ${a}.`);
const ant = (ch, table) => pairs('Vocabulary: ' + ch, 'Medium', k => `Choose the word opposite in meaning to "${k}".`, table, (k, a) => `The opposite of "${k}" is "${a}".`);
const idi = table => pairs('Idioms and Phrases', 'Medium', k => `The idiom "${k}" means`, table, (k, a) => `"${k}" means ${a}.`);
const ows = table => pairs('One-word Substitution', 'Medium', k => `One word for "${k}" is`, table, (k, a) => `${a} = ${k}.`);
const pp = (verbs, label) => pairs('Verbs', 'Easy', k => `The past participle of the verb "${k}" is`, verbs, (k, a) => `${k} → past participle "${a}".`);
const P = (p, ch, d, q, opts, e) => H(ch, d, q, opts, e, { p });

/* ---------- CLASS 11 ---------- */
const pass11 = 'Nepal is a small country lying between India and China. It is famous for the Himalayas, which include Mount Everest, the highest peak in the world. Every year thousands of tourists visit Nepal to trek in the mountains and to experience its rich culture. Tourism gives work to many people and is an important source of income for the country.';
const c11 = [
  ...syn('Synonyms', [['rapid', 'swift'], ['enormous', 'huge'], ['commence', 'begin'], ['courageous', 'brave'], ['silent', 'quiet'], ['assist', 'help'], ['select', 'choose'], ['joyful', 'cheerful'], ['intelligent', 'clever'], ['purchase', 'buy']]),
  ...ant('Antonyms', [['generous', 'stingy'], ['victory', 'defeat'], ['ancient', 'modern'], ['expand', 'contract'], ['accept', 'reject'], ['permanent', 'temporary'], ['optimist', 'pessimist'], ['transparent', 'opaque']]),
  ...idi([['a piece of cake', 'something very easy'], ['break the ice', 'to start a conversation in an awkward situation'], ['once in a blue moon', 'very rarely'], ['under the weather', 'slightly ill'], ['hit the nail on the head', 'to say exactly the right thing'], ['spill the beans', 'to reveal a secret']]),
  ...ows([['one who loves books', 'bibliophile'], ['a person who speaks many languages', 'polyglot'], ['government by the people', 'democracy'], ['one who cannot read or write', 'illiterate'], ['the study of birds', 'ornithology'], ['a person who eats no meat', 'vegetarian']]),
  ...pp([['write', 'written'], ['take', 'taken'], ['break', 'broken'], ['choose', 'chosen'], ['speak', 'spoken'], ['give', 'given'], ['drive', 'driven'], ['go', 'gone']]),
  H('Grammar: Tenses', 'E', 'She ___ to school every day.', ['goes', 'go', 'going', 'gone'], 'A third-person singular subject takes "goes" in the simple present.'),
  H('Grammar: Prepositions', 'E', 'I have lived in Janakpur ___ 2015.', ['since', 'for', 'from', 'during'], '"Since" is used with a point in time.'),
  H('Grammar: Articles', 'E', 'He is ___ honest man.', ['an', 'a', 'the', 'no article'], '"Honest" begins with a vowel sound (silent h).'),
  H('Grammar: Conditionals', 'M', 'If it rains tomorrow, we ___ at home.', ['will stay', 'would stay', 'stayed', 'had stayed'], 'First conditional: if + simple present, will + verb.'),
  H('Grammar: Agreement', 'M', 'Neither of the boys ___ present.', ['was', 'were', 'are', 'have been'], '"Neither" takes a singular verb.'),
  H('Grammar: Tenses', 'E', 'The sun ___ in the east.', ['rises', 'rise', 'rose', 'is rise'], 'A universal truth uses the simple present.'),
  H('Grammar: Prepositions', 'E', 'She is good ___ mathematics.', ['at', 'in', 'on', 'for'], '"Good at" a subject.'),
  H('Grammar: Voice', 'M', 'Change to passive voice: "He writes a letter."', ['A letter is written by him.', 'A letter was written by him.', 'A letter is being written by him.', 'A letter has been written by him.'], 'Simple present active → is/are + past participle.'),
  H('Grammar: Narration', 'M', 'Change to indirect speech: He said, "I am tired."', ['He said that he was tired.', 'He said that I was tired.', 'He said that he is tired.', 'He said he had tired.'], 'Present tense shifts to past in reported speech.'),
  H('Spelling', 'M', 'Choose the correctly spelt word.', ['Accommodation', 'Acommodation', 'Accomodation', 'Acomodation'], 'Double c and double m.'),
  H('Grammar: Question Tags', 'M', 'You are a student, ___?', ["aren't you", "don't you", "isn't it", "are you"], 'A positive statement takes a negative tag with the same auxiliary.'),
  H('Grammar: Gerunds', 'M', 'I look forward to ___ you soon.', ['seeing', 'see', 'saw', 'seen'], '"To" is a preposition here, so the gerund follows.'),
  H('Grammar: Comparison', 'E', 'He is the ___ of the two brothers.', ['taller', 'tallest', 'more tall', 'most tall'], 'Comparative form is used for two persons.'),
  H('Grammar: Plurals', 'E', 'The plural of "child" is', ['children', 'childs', 'childes', 'childrens'], 'An irregular plural.'),
  P(pass11, 'Reading Comprehension', 'E', 'According to the passage, the highest peak in the world is', ['Mount Everest', 'the Himalayas', 'a trek', 'the whole of Nepal'], 'The passage says Mount Everest is the highest peak.'),
  P(pass11, 'Reading Comprehension', 'E', 'Tourists visit Nepal mainly to', ['trek in the mountains and experience its culture', 'study mathematics', 'fish in the sea', 'trade in oil'], 'Stated in the second sentence.'),
  P(pass11, 'Reading Comprehension', 'M', 'The passage suggests that tourism is important because it', ['gives jobs and income', 'makes the mountains taller', 'closes the border', 'reduces culture'], 'The last sentence states this.')
];

/* ---------- CLASS 12 ---------- */
const pass12 = 'Reading is one of the most valuable habits a student can develop. It expands vocabulary, improves concentration and sharpens the imagination. A student who reads widely can express ideas clearly and argue convincingly. However, reading must be active: a reader should question the text, note unfamiliar words and reflect on the meaning rather than simply turn the pages.';
const c12 = [
  ...syn('Synonyms', [['abundant', 'plentiful'], ['reluctant', 'unwilling'], ['diligent', 'hardworking'], ['obstinate', 'stubborn'], ['meagre', 'scanty'], ['candid', 'frank'], ['frugal', 'thrifty'], ['vacant', 'empty'], ['feeble', 'weak'], ['lucid', 'clear']]),
  ...ant('Antonyms', [['benevolent', 'malevolent'], ['scarce', 'abundant'], ['arrogant', 'humble'], ['rigid', 'flexible'], ['vague', 'precise'], ['hostile', 'friendly'], ['genuine', 'counterfeit'], ['concise', 'verbose']]),
  ...idi([['burn the midnight oil', 'to study or work late at night'], ['a blessing in disguise', 'something good that seemed bad at first'], ['let the cat out of the bag', 'to reveal a secret by mistake'], ['bite the bullet', 'to face an unpleasant situation bravely'], ['cost an arm and a leg', 'to be very expensive'], ['the ball is in your court', 'it is your turn to act or decide']]),
  ...ows([['a speech delivered without preparation', 'extempore'], ['one who hates mankind', 'misanthrope'], ['a place where birds are kept', 'aviary'], ['that which cannot be avoided', 'inevitable'], ['fear of open spaces', 'agoraphobia'], ['one who does something for pleasure, not as a profession', 'amateur']]),
  ...pp([['forget', 'forgotten'], ['swim', 'swum'], ['ring', 'rung'], ['begin', 'begun'], ['fly', 'flown'], ['steal', 'stolen'], ['sing', 'sung']]),
  H('Grammar: Conditionals', 'M', 'Had I known the truth, I ___ you.', ['would have told', 'will tell', 'would tell', 'told'], 'Third conditional (inverted): had + past participle, would have + past participle.'),
  H('Grammar: Voice', 'M', 'Change to passive: "They are building a bridge."', ['A bridge is being built by them.', 'A bridge is built by them.', 'A bridge was being built by them.', 'A bridge has been built by them.'], 'Present continuous passive: is/are being + past participle.'),
  H('Grammar: Narration', 'M', 'Change to indirect speech: She said, "I will call you tomorrow."', ['She said that she would call me the next day.', 'She said that she will call you tomorrow.', 'She said she would call you tomorrow.', 'She said that I would call her the next day.'], 'Will → would; you → me; tomorrow → the next day.'),
  H('Grammar: Subjunctive', 'H', 'I wish I ___ a bird.', ['were', 'was', 'am', 'will be'], 'Unreal wishes use "were" for all persons.'),
  H('Grammar: Inversion', 'H', 'Scarcely had he reached the station ___ the train left.', ['when', 'than', 'then', 'while'], '"Scarcely/hardly … when".'),
  H('Grammar: Agreement', 'M', 'Each of the students ___ given a prize.', ['was', 'were', 'have been', 'are'], '"Each" takes a singular verb.'),
  H('Grammar: Agreement', 'M', 'The news ___ shocking.', ['was', 'were', 'are', 'have been'], '"News" is uncountable and singular.'),
  H('Error Detection', 'M', 'Choose the correct sentence.', ["He doesn't like tea.", "He don't like tea.", "He didn't liked tea.", "He not like tea."], 'Third-person singular negative present: does not + base verb.'),
  H('Grammar: Prepositions', 'M', 'He is married ___ a doctor.', ['to', 'with', 'by', 'from'], '"Married to".'),
  H('Grammar: Prepositions', 'M', 'She was accused ___ theft.', ['of', 'for', 'with', 'about'], '"Accused of".'),
  H('Phrasal Verbs', 'M', 'The phrasal verb "put off" means', ['postpone', 'extinguish', 'wear', 'insult'], 'We put off the meeting till Monday.'),
  H('Phrasal Verbs', 'M', 'The phrasal verb "call off" means', ['cancel', 'phone', 'shout', 'invite'], 'The match was called off because of rain.'),
  H('Figures of Speech', 'M', '"Her smile is sunshine" is an example of', ['metaphor', 'simile', 'personification', 'hyperbole'], 'A direct comparison without "like" or "as".'),
  H('Figures of Speech', 'M', '"As brave as a lion" is an example of', ['simile', 'metaphor', 'irony', 'alliteration'], 'It uses "as … as".'),
  H('Figures of Speech', 'M', '"The wind whispered through the trees" is an example of', ['personification', 'simile', 'oxymoron', 'pun'], 'The wind is given a human action.'),
  P(pass12, 'Reading Comprehension', 'E', 'According to the passage, reading helps a student to', ['expand vocabulary and improve concentration', 'avoid examinations', 'become taller', 'stop thinking'], 'Stated in the second sentence.'),
  P(pass12, 'Reading Comprehension', 'M', 'The writer says active reading means the reader should', ['question the text and reflect on meaning', 'read very quickly', 'read only once', 'avoid new words'], 'The last sentence describes active reading.'),
  P(pass12, 'Reading Comprehension', 'M', 'The word "convincingly" in the passage most nearly means', ['persuasively', 'quietly', 'slowly', 'angrily'], 'It refers to arguing in a way that persuades.')
];

/* ---------- IOE ---------- */
const passIoe = 'Technology has changed the way people learn. Online platforms now offer lessons, practice tests and instant feedback to students anywhere in the world. Nevertheless, technology cannot replace a dedicated teacher or the discipline of regular study. The most successful learners combine digital tools with consistent effort, using them to identify their weak areas and then working patiently to improve.';
const ioe = [
  ...syn('Synonyms', [['ephemeral', 'short-lived'], ['ubiquitous', 'omnipresent'], ['pragmatic', 'practical'], ['eloquent', 'articulate'], ['ambiguous', 'unclear'], ['benign', 'harmless'], ['cunning', 'crafty'], ['scrutinise', 'examine closely'], ['mitigate', 'alleviate'], ['conceal', 'hide']]),
  ...ant('Antonyms', [['ephemeral', 'permanent'], ['prolific', 'barren'], ['frugal', 'extravagant'], ['lenient', 'strict'], ['diminish', 'augment'], ['candid', 'deceitful'], ['obsolete', 'current'], ['zenith', 'nadir']]),
  ...idi([['a white elephant', 'a costly possession of little use'], ['at the eleventh hour', 'at the last possible moment'], ["pull someone's leg", 'to tease someone playfully'], ['red tape', 'excessive official formality'], ['a dark horse', 'a person whose abilities are not known'], ["the lion's share", 'the largest part']]),
  ...ows([['one who is present everywhere', 'omnipresent'], ['government by a small group of people', 'oligarchy'], ['a speech by one actor alone on stage', 'soliloquy'], ["the killing of one's brother", 'fratricide'], ['one who knows everything', 'omniscient'], ['a life story written by oneself', 'autobiography']]),
  H('Grammar: Articles', 'M', 'He gave me ___ useful advice.', ['some', 'an', 'a', 'many'], '"Advice" is uncountable, so it cannot take a/an.'),
  H('Grammar: Tenses', 'M', 'By the time we reached the station, the train ___.', ['had left', 'has left', 'left', 'was leaving'], 'An earlier past action uses the past perfect.'),
  H('Grammar: Tenses', 'M', 'I ___ in Janakpur for ten years now.', ['have been living', 'am living', 'lived', 'live'], 'Present perfect continuous with a duration.'),
  H('Grammar: Conditionals', 'H', 'If I ___ rich, I would help every poor student.', ['were', 'am', 'will be', 'had been'], 'Second conditional uses "were".'),
  H('Grammar: Voice', 'H', 'Passive form of "Who wrote this letter?" is', ['By whom was this letter written?', 'Who was this letter written?', 'By whom is this letter written?', 'Whom was this letter written by?'], 'Simple past passive with by whom.'),
  H('Grammar: Narration', 'H', 'He said to me, "Where do you live?" The indirect form is', ['He asked me where I lived.', 'He told me where do I live.', 'He asked me where did I live.', 'He said me where I lived.'], 'Questions become statements in reported speech.'),
  H('Error Detection', 'M', 'Find the error: "Each of the boys have finished their work."', ['have', 'Each of', 'their', 'work'], '"Each" is singular, so the verb should be "has".'),
  H('Error Detection', 'M', 'Find the error: "He suggested me to take rest."', ['suggested me to', 'He', 'take', 'rest'], 'Correct: "He advised me to take rest" or "He suggested that I take rest."'),
  H('Sentence Completion', 'M', 'The manager was ___ with the new employee because of his careless mistakes.', ['annoyed', 'delighted', 'grateful', 'amused'], 'Careless mistakes cause annoyance.'),
  H('Sentence Completion', 'M', 'Hardly had she entered the room ___ the lights went out.', ['when', 'than', 'that', 'as soon'], '"Hardly … when".'),
  H('Grammar: Prepositions', 'M', 'The teacher is angry ___ the students for being late.', ['with', 'on', 'to', 'at'], '"Angry with" a person.'),
  H('Grammar: Modals', 'M', 'You ___ obey the traffic rules. It is compulsory.', ['must', 'might', 'could', 'may'], '"Must" expresses obligation.'),
  H('Grammar: Parallelism', 'H', 'Choose the correct sentence.', ['She likes reading, writing and swimming.', 'She likes to read, writing and to swim.', 'She likes reading, to write and swimming.', 'She like reading, writing and swimming.'], 'Parallel forms are required in a list.'),
  P(passIoe, 'Reading Comprehension', 'M', 'The passage suggests that technology', ['supports but cannot replace teachers', 'makes teachers unnecessary', 'harms discipline', 'should be avoided'], 'The second sentence says it cannot replace a dedicated teacher.'),
  P(passIoe, 'Reading Comprehension', 'M', 'According to the passage, successful learners use digital tools to', ['identify weak areas', 'avoid study', 'replace practice', 'find shortcuts'], 'The final sentence states this.'),
  P(passIoe, 'Reading Comprehension', 'H', 'The word "Nevertheless" in the passage shows', ['contrast', 'addition', 'cause', 'time'], 'It introduces a point opposing the previous statement.'),
  H('Vocabulary', 'M', 'Choose the correctly spelt word.', ['Necessary', 'Neccessary', 'Necesary', 'Neccesary'], 'One c and two s.'),
  H('Vocabulary', 'H', 'Choose the word that means "to make less severe".', ['mitigate', 'aggravate', 'exacerbate', 'intensify'], '"Mitigate" means to lessen the severity.'),
  H('Grammar: Comparison', 'M', 'This is the ___ book I have ever read.', ['most interesting', 'more interesting', 'interestingest', 'much interesting'], 'Superlative of a long adjective.'),
  H('Grammar: Relative Clauses', 'M', 'The girl ___ won the first prize is my cousin.', ['who', 'whom', 'whose', 'which'], '"Who" is the subject of the relative clause and refers to a person.'),
  H('Grammar: Gerund and Infinitive', 'M', 'She avoided ___ the question.', ['answering', 'to answer', 'answer', 'answered'], '"Avoid" is followed by a gerund.')
];

/* ---------- CEE ---------- */
const passCee = 'Medical science has made remarkable progress in the last century. Vaccines have wiped out or controlled diseases that once killed millions, and modern surgery can now repair damage that was previously untreatable. Even so, prevention remains better than cure. Clean drinking water, balanced nutrition and regular exercise protect health at a fraction of the cost of treatment.';
const cee = [
  ...syn('Synonyms', [['remarkable', 'extraordinary'], ['vital', 'essential'], ['hazardous', 'dangerous'], ['tranquil', 'peaceful'], ['feasible', 'possible'], ['prompt', 'quick'], ['abandon', 'desert'], ['rare', 'uncommon'], ['trivial', 'unimportant'], ['inquire', 'ask']]),
  ...ant('Antonyms', [['expand', 'shrink'], ['guilty', 'innocent'], ['artificial', 'natural'], ['superior', 'inferior'], ['voluntary', 'compulsory'], ['majority', 'minority'], ['humble', 'proud'], ['ascend', 'descend']]),
  ...idi([['to beat around the bush', 'to avoid the main point'], ['to be on cloud nine', 'to be extremely happy'], ['to kill two birds with one stone', 'to achieve two things with one action'], ['to turn over a new leaf', 'to start afresh with better behaviour'], ['to call it a day', 'to stop working for the day'], ['to add fuel to the fire', 'to make a bad situation worse']]),
  ...ows([['a person who treats diseases of the eyes', 'ophthalmologist'], ['a doctor who specialises in the heart', 'cardiologist'], ['a person who cannot be satisfied', 'insatiable'], ['a place where medicines are sold', 'pharmacy'], ['the study of living things', 'biology'], ['a person who walks in sleep', 'somnambulist']]),
  ...pp([['eat', 'eaten'], ['fall', 'fallen'], ['know', 'known'], ['throw', 'thrown'], ['wear', 'worn'], ['grow', 'grown'], ['draw', 'drawn']]),
  H('Grammar: Tenses', 'E', 'Water ___ at 100 °C.', ['boils', 'boil', 'is boil', 'boiled'], 'A scientific fact takes the simple present.'),
  H('Grammar: Tenses', 'M', 'I ___ my homework before my friend came.', ['had finished', 'have finished', 'finish', 'was finishing'], 'Past perfect for the earlier action.'),
  H('Grammar: Articles', 'E', 'Mount Everest is ___ highest mountain in the world.', ['the', 'a', 'an', 'no article'], 'A superlative takes "the".'),
  H('Grammar: Articles', 'M', 'She goes to ___ university in Kathmandu.', ['a', 'an', 'the', 'no article'], '"University" begins with a /j/ sound, so "a" is used.'),
  H('Grammar: Prepositions', 'E', 'The book is ___ the table.', ['on', 'at', 'in', 'to'], 'On a surface.'),
  H('Grammar: Prepositions', 'M', 'He is afraid ___ snakes.', ['of', 'from', 'with', 'at'], '"Afraid of".'),
  H('Grammar: Agreement', 'M', 'The teacher as well as the students ___ present.', ['was', 'were', 'are', 'have'], 'The verb agrees with the first subject, "teacher".'),
  H('Grammar: Agreement', 'M', 'Mathematics ___ my favourite subject.', ['is', 'are', 'were', 'have been'], 'Subject names ending in -ics take a singular verb.'),
  H('Grammar: Voice', 'M', 'Passive form of "She sings a song" is', ['A song is sung by her.', 'A song was sung by her.', 'A song is singing by her.', 'A song has sung by her.'], 'Simple present passive.'),
  H('Grammar: Narration', 'M', 'Change to indirect: He said, "I have finished my work."', ['He said that he had finished his work.', 'He said that he has finished his work.', 'He said that I had finished my work.', 'He said he finished his work.'], 'Present perfect becomes past perfect.'),
  H('Grammar: Modals', 'M', 'You ___ see a doctor if the pain continues.', ['should', 'would have', 'can be', 'did'], '"Should" gives advice.'),
  H('Grammar: Conjunctions', 'E', 'He worked hard ___ he failed.', ['but', 'so', 'because', 'and so'], 'The two clauses are contrasted.'),
  H('Grammar: Conjunctions', 'M', 'Unless you work hard, you ___ pass.', ['will not', 'will', 'would', 'did not'], '"Unless" already carries negative meaning.'),
  H('Spelling', 'M', 'Choose the correctly spelt word.', ['Environment', 'Enviroment', 'Envirnment', 'Enviornment'], 'En-vi-ron-ment.'),
  H('Grammar: Plurals', 'M', 'The plural of "tooth" is', ['teeth', 'tooths', 'teeths', 'toothes'], 'An irregular plural.'),
  H('Grammar: Adjectives', 'M', 'He is ___ than his brother.', ['taller', 'tallest', 'more tall', 'tall'], 'Comparative for two persons.'),
  P(passCee, 'Reading Comprehension', 'E', 'According to the passage, vaccines have', ['wiped out or controlled many diseases', 'caused new diseases', 'replaced surgery', 'increased costs'], 'The second sentence says so.'),
  P(passCee, 'Reading Comprehension', 'M', 'Which of the following is NOT named in the passage as a way to protect health?', ['avoiding sunlight', 'clean drinking water', 'balanced nutrition', 'regular exercise'], 'Sunlight is not mentioned.'),
  P(passCee, 'Reading Comprehension', 'M', 'The author believes that', ['prevention is better than cure', 'cure is better than prevention', 'surgery is unnecessary', 'vaccines are costly'], 'Stated directly in the passage.'),
  H('Error Detection', 'M', 'Find the error: "She don\'t know the answer."', ["don't", 'She', 'know', 'the answer'], 'Should be "doesn\'t".')
];

module.exports = { c11, c12, ioe, cee };
