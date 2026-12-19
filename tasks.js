'use strict';
/* Task bank from the teacher's textbook pages (Food / cooking unit). Answers stay on the server. */
const { shuffle } = require('./game.js');

function norm(s) {
  s = String(s || '').toLowerCase().replace(/[\u2018\u2019\u02bc`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/'/g, '');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/\bhave not\b/g, 'havent').replace(/\bhas not\b/g, 'hasnt').replace(/\bdo not\b/g, 'dont');
  return s;
}
const G = (label, sentence, blanks, extra) => Object.assign({ kind: 'gap', ex: label, sentence, blanks }, extra || {});
// blanks: [{hint, ans:[...]}]

const EX1 = [
  G('Ex. 1 · Cooking verbs and nouns', 'Peel the potatoes. Then {0} them for 15 minutes in hot water.', [{ hint: 'b _ _ _', ans: ['boil'] }]),
  G('Ex. 1 · Cooking verbs and nouns', '{0} the cake in a small cake {1} for 25 minutes.', [{ hint: 'B _ _ _', ans: ['bake'] }, { hint: 't _ _', ans: ['tin'] }]),
  G('Ex. 1 · Cooking verbs and nouns', '{0} the bread and make ten pieces of toast.', [{ hint: 'S _ _ _ _ _', ans: ['slice'] }]),
  G('Ex. 1 · Cooking verbs and nouns', 'Roast the chicken and potatoes in a hot {0}.', [{ hint: 'o _ _ _', ans: ['oven'] }]),
  G('Ex. 1 · Cooking verbs and nouns', '{0} the tomatoes into small pieces.', [{ hint: 'C _ _ _', ans: ['chop'] }]),
  G('Ex. 1 · Cooking verbs and nouns', 'Fry the eggs in a large {0} {1}.', [{ hint: 'f _ _ _ _ _ _', ans: ['frying'] }, { hint: 'p _ _', ans: ['pan'] }]),
  G('Ex. 1 · Cooking verbs and nouns', '{0} the butter and sugar together.', [{ hint: 'M _ _', ans: ['mix'] }]),
  G('Ex. 1 · Cooking verbs and nouns', '{0} the eggs. Then {1} flour and milk.', [{ hint: 'B _ _ _', ans: ['beat'] }, { hint: 'a _ _', ans: ['add'] }])
];

const OBJ = [
  ['pot', 'It is big and round. You cook soup in it. It has a lid.', '🍲'],
  ['bowl', 'You put soup, cereal or salad in it. It is round and deep.', '🥣'],
  ['glass', 'You drink water or juice from it. You can see through it.', '🥛'],
  ['spoon', 'You use it to eat soup and ice cream.', '🥄'],
  ['cup', 'You drink tea from it. It is small and often has a saucer.', '☕'],
  ['mug', 'A big cup with a handle for hot chocolate or coffee.', '🍵'],
  ['fork', 'You use it to eat pasta and salad. It has sharp points.', '🍴'],
  ['plate', 'It is flat and round. You put your dinner on it.', '🍽️'],
  ['knife', 'You use it to cut food. Be careful, it is sharp!', '🔪']
];
const BOX2 = OBJ.map(o => o[0]);
const EX2 = OBJ.map(o => ({ kind: 'mc', ex: 'Ex. 2 · Label the objects', prompt: 'Which word is it?', picture: o[2], note: o[1], options: shuffle(BOX2), answer: o[0] }));

const TASTE = ['delicious', 'disgusting', 'salty', 'sour', 'spicy', 'sweet'];
const EX3S = [
  ["I don't like these crisps. They're too ____.", 'salty'],
  ['Yummy! This fruit salad is ____.', 'delicious'],
  ["I can't eat lemons. They're too ____.", 'sour'],
  ['I love ____ things like honey and sugar.', 'sweet'],
  ["I don't want meat with chilli. I don't like ____ food.", 'spicy'],
  ["Yuk! The sandwich is ____ and I can't eat it.", 'disgusting']
];
const EX3 = EX3S.map(s => ({ kind: 'mc', ex: 'Ex. 3 · Complete the sentences', prompt: s[0], options: TASTE, answer: s[1] }));

const EX5S = [
  ['We {0} (do) a lot this evening, but now it is nearly time for bed.', ['have done', 've done']],
  ['Our guests {0} (go) home.', ['have gone', 've gone']],
  ['They {0} (not eat) all the food, so we do not have to cook tomorrow!', ['havent eaten', 'have not eaten']],
  ['Dave {0} (wash) the dirty dishes and I put them away.', ['has washed', 's washed']],
  ['Dave washed the dirty dishes and I {0} (put) them away.', ['have put', 've put']],
  ['Dad {0} (not clean) the barbecue.', ['hasnt cleaned', 'has not cleaned']],
  ['We {0} (not tidy) the living room. That can wait.', ['havent tidied', 'have not tidied']]
];
const EX5 = EX5S.map(s => G('Grammar 5 · Present Perfect', s[0], [{ hint: 'have / has + verb', ans: s[1] }]));

const EX6S = [
  ['Judy / finish her homework?', true, 'has judy finished her homework', 'Has Judy finished her homework?', 'yes she has', 'Yes, she has.'],
  ['you / ever / roast a chicken?', false, 'have you ever roasted a chicken', 'Have you ever roasted a chicken?', 'no i havent', "No, I haven't."],
  ['Eddie / ever / play chess?', true, 'has eddie ever played chess', 'Has Eddie ever played chess?', 'yes he has', 'Yes, he has.'],
  ['the children / have dinner?', true, 'have the children had dinner', 'Have the children had dinner?', 'yes they have', 'Yes, they have.'],
  ['you / ever / make pancakes?', false, 'have you ever made pancakes', 'Have you ever made pancakes?', 'no i havent', "No, I haven't."],
  ['Ann / set the table?', false, 'has ann set the table', 'Has Ann set the table?', 'no she hasnt', "No, she hasn't."]
];
const EX6 = EX6S.map(s => ({
  kind: 'gap', ex: 'Grammar 6 · Questions and answers', sentence: 'Write a question: {0}   Then answer ' + (s[1] ? '(✔ yes):' : '(✘ no):') + ' {1}',
  prompt: s[0],
  blanks: [{ hint: 'Present Perfect question', ans: [s[2], s[2].replace(' ever', '')], wide: true }, { hint: s[1] ? 'Yes, …' : 'No, …', ans: [s[4]], wide: true, startsWith: true }],
  reveal: s[3] + ' ' + s[5]
}));

const SPEAK = [
  'What is your favourite food? Why do you like it?',
  'Do you like spicy food? What do you think about it?',
  'What is the most disgusting food you have ever tried?',
  'Who cooks in your family? What is the best dish they make?',
  'Have you ever cooked dinner for your family? What did you make?',
  'What do you think: is it better to cook at home or to eat in a café? Why?',
  'Which is better: sweet or salty snacks? Why do you think so?',
  'Tell your team how to make a sandwich or an omelette. Use cooking verbs: slice, chop, mix, fry, bake.',
  'What is your favourite kitchen object? What do you use it for?',
  'Have you ever burnt something in the kitchen? What happened?',
  'What would you cook for a birthday party? Why?',
  'Do you think children should learn to cook? Why?'
].map(q => ({ kind: 'speak', ex: 'Speaking', prompt: q }));


/* ---------------- Topic 2: School (Boarding School, Places in a school) ---------------- */
const SG = (sentence, hint, ans) => G('Ex. 4 · Places in a school', sentence, [{ hint, ans }]);
const S_EX4 = [
  SG('We have assembly in the {0}.', 'h _ _ _', ['hall']),
  SG('We have lessons in our {0}.', 'c _ _ _ _ _ _ _ _', ['classroom']),
  SG('We have lunch in the {0}.', 'c _ _ _ _ _ _', ['canteen']),
  SG('After lunch, we play in the {0}.', 'p _ _ _ _ _ _ _ _ _', ['playground']),
  SG('We do P.E. in the {0}.', 'g _ _', ['gym']),
  SG('I sometimes do my homework in the {0}.', 'l _ _ _ _ _ _', ['library', 'computer room'])
];
const PLACES = [
  ['canteen', 'You have lunch there. You can eat and drink there.'],
  ['classroom', 'You have your lessons there. There are desks and a board.'],
  ['computer room', 'You use computers there.'],
  ['gym', 'You do P.E. there. You can play basketball there.'],
  ['hall', 'The whole school meets there for assembly.'],
  ['library', 'You read and borrow books there. It is quiet.'],
  ['playground', 'You play outside there at break time.'],
  ['staff room', 'Teachers relax and have coffee there.']
];
const BOX_P = PLACES.map(p => p[0]);
const S_PLACES = PLACES.map(p => ({ kind: 'mc', ex: 'Vocabulary · Places in a school', prompt: p[1], options: shuffle(BOX_P).slice(0, 8), answer: p[0], note: 'Which place is it?' }));
const SQ = (q, right, wrong) => ({ kind: 'mc', ex: 'Ex. 2 · Boarding school text', prompt: q, options: shuffle([right].concat(wrong)), answer: right, note: 'Think about the text in your book.' });
const S_READ = [
  SQ('What type of school does Laura go to?', 'A boarding school', ['A school in France', 'A school for monsters', 'A school for sailors']),
  SQ('What time does she wake up?', 'At 6.30', ['At 8.00', 'At 9.00', 'At 3.30']),
  SQ('What is her favourite lesson?', 'Science', ['P.E.', 'French', 'Cookery']),
  SQ('When does she play badminton?', 'In the evening', ['At breakfast', 'In the morning', 'At lunch']),
  SQ('Does Laura miss her parents?', "Yes, but she's got some good friends", ['No, never', 'No, she has no friends', "Yes, and she doesn't like school"]),
  SQ('Where do Laura\'s parents live?', 'In France', ['In the school', 'In London', 'In the library']),
  SQ('What time do lessons finish?', 'At 3.30', ['At 9.00', 'At 6.30', 'At 8.00']),
  SQ('Where does she have breakfast?', 'In the school canteen', ['In the hall', 'In the gym', 'At home'])
];
const TF = (q, tf) => ({ kind: 'mc', ex: 'True or false? · Boarding school', prompt: q, options: ['True', 'False'], answer: tf ? 'True' : 'False', note: 'Check the text in your book.' });
const S_TF = [
  TF('Laura is thirteen years old.', true),
  TF('Lessons start at 8.00.', false),
  TF('Laura sometimes goes to the library in the afternoon.', true),
  TF('There is magic and there are monsters at her school.', false),
  TF('She often plays badminton or goes to a cookery class in the evening.', true),
  TF('The bell rings for assembly in the hall at 8.00.', true)
];
const EX = (q, opts, right) => ({ kind: 'mc', ex: 'Ex. 5 · Exam Spot', prompt: q, options: opts, answer: right, note: 'Choose the best answer.' });
const S_EXAM = [
  EX('A: What do you do at the weekend, Laura?  B: …', ['Yes, I do.', 'I usually go sailing.', "No, I don't have lessons at the weekend."], 'I usually go sailing.'),
  EX('A: Where do you have breakfast?  B: …', ['Every morning.', 'I have toast and cereal.', 'In the canteen.'], 'In the canteen.'),
  EX('A: Who is your best friend?  B: …', ["She's very well, thank you.", 'Her name is Ruby.', "She's fourteen."], 'Her name is Ruby.'),
  EX('A: What time do you wake up?  B: …', ['At 6.30.', 'In the canteen.', 'Yes, I do.'], 'At 6.30.'),
  EX('A: Do you miss your parents?  B: …', ['Yes, a bit. But I have good friends.', 'At the weekend.', 'In France.'], 'Yes, a bit. But I have good friends.')
];
const S_SPEAK = [
  'What do you think about boarding schools? Would you like to go to one? Why?',
  'Which places are there in your school? Which one is your favourite?',
  'What is your favourite lesson? Why do you like it?',
  'What is the best thing about your school? What is the worst thing?',
  'What time do you wake up? What do you do in the morning?',
  'What do you do in the evening after school?',
  'Would you like to live far from your parents? Why or why not?',
  'What do you think about school uniforms? Is it a good idea?',
  'Do you play any sport at school? Tell your team about it.',
  'Laura is never late for school. What do you think: is it important to be on time? Why?',
  'What do you usually do at the weekend?',
  'If you could add one new place to your school, what would it be? Why?'
].map(q => ({ kind: 'speak', ex: 'Speaking', prompt: q }));


/* ---------------- Topic 3: Languages (Conlangs radio interview, say / tell) ---------------- */
const mcq = (ex, prompt, right, wrong, note) => ({ kind: 'mc', ex, prompt, options: shuffle([right].concat(wrong)), answer: right, note: note || null });
const LCOLL = [['hello', 'say'], ['a joke', 'tell'], ['a lie', 'tell'], ['a story', 'tell'], ['someone a secret', 'tell'], ['something in Italian', 'say'], ['sorry', 'say'], ['the truth', 'tell'], ['yes / no', 'say']];
const L_COLL = LCOLL.map(c => ({ kind: 'mc', ex: 'Ex. 4 · Collocations with say and tell', prompt: '____ ' + c[0], options: ['say', 'tell'], answer: c[1], note: 'Say or tell?' }));
const LDEF = [
  ['conlang', 'an invented language, not a natural one'], ['pronunciation', 'the way you say the sounds of words'],
  ['spelling', 'the letters of a word in the right order'], ['grammar', 'the rules for making sentences'],
  ['vocabulary', 'all the words of a language'], ['author', 'the person who writes a book'],
  ['organisers', 'people who plan an event'], ['conference', 'a big meeting of people with the same interest'],
  ['phrase', 'a short group of words'], ['joke', 'a funny story that makes people laugh'],
  ['secret', 'something that only a few people know'], ['truth', 'what is really true, not a lie'],
  ['invent', 'to make something completely new'], ['planet', 'Earth, Mars and Venus are examples']
];
const LW = LDEF.map(d => d[0]);
const L_DEF = LDEF.map(d => mcq('Vocabulary · Difficult words', d[1], d[0], shuffle(LW.filter(w => w !== d[0])).slice(0, 3), 'Which word is it?'));
const LG = (ex, sentence, blanks) => G(ex, sentence, blanks);
const L_GAP = [
  LG('Vocabulary · Difficult words', 'A {0} is an invented language.', [{ hint: 'c _ _ _ _ _ _', ans: ['conlang'] }]),
  LG('Vocabulary · Difficult words', 'My English is not perfect. I want to improve my {0} so people understand me.', [{ hint: 'p _ _ _ _ _ _ _ _ _ _ _ _ _', ans: ['pronunciation'] }]),
  LG('Vocabulary · Difficult words', 'The Present Perfect is part of English {0}.', [{ hint: 'g _ _ _ _ _ _', ans: ['grammar'] }]),
  LG('Vocabulary · Difficult words', 'J.R.R. Tolkien is the {0} of The Lord of the Rings.', [{ hint: 'a _ _ _ _ _', ans: ['author'] }]),
  LG('Vocabulary · Difficult words', 'I learn ten new words every week, so my {0} is growing.', [{ hint: 'v _ _ _ _ _ _ _ _ _', ans: ['vocabulary'] }]),
  LG('Collocations with say and tell', "Please don't {0} anyone my secret.", [{ hint: 's___ / t___', ans: ['tell'] }]),
  LG('Collocations with say and tell', 'How do you {0} "thank you" in Turkish?', [{ hint: 's___ / t___', ans: ['say'] }]),
  LG('Collocations with say and tell', 'He always {0} the truth, he never tells a lie.', [{ hint: 's___ / t___', ans: ['tells'] }])
];
const L_GRAM = [
  LG('Present Perfect · for and since', "How long {0} (you / study) Elvish?", [{ hint: 'have/has + you + verb', ans: ['have you studied'] }]),
  LG('Present Perfect · for and since', "I've studied Elvish {0} about five years.", [{ hint: 'for / since', ans: ['for'] }]),
  LG('Present Perfect · for and since', "I've loved languages {0} I was little.", [{ hint: 'for / since', ans: ['since'] }]),
  LG('Present Perfect · for and since', "I've loved languages {0} 2015.", [{ hint: 'for / since', ans: ['since'] }]),
  LG('Present Perfect', 'I {0} (teach) my parents to say hello and goodbye in Elvish.', [{ hint: 'have + past participle', ans: ['have taught', 've taught'] }]),
  LG('Present Perfect', 'I {0} (meet) lots of Elvish speakers since the conference started.', [{ hint: 'have + past participle', ans: ['have met', 've met'] }]),
  LG('Present Perfect', '{0} you {1} (decide) what to say yet?', [{ hint: 'Have / Has', ans: ['have'] }, { hint: 'past participle', ans: ['decided'] }]),
  LG('Present Perfect', 'James {0} (not / finish) his speech yet.', [{ hint: "hasn't + past participle", ans: ['hasnt finished', 'has not finished'] }]),
  LG('Present Perfect', "I've {0} (practise) my speech about ten times.", [{ hint: 'past participle', ans: ['practised', 'practiced'] }]),
  LG('Question tags', 'Elvish is a beautiful language, {0}?', [{ hint: 'tag', ans: ["isn't it"] }]),
  LG('Question tags', 'You can speak Elvish, {0}?', [{ hint: 'tag', ans: ["can't you"] }]),
  LG('Question tags', 'Tolkien invented everything, {0}?', [{ hint: 'tag', ans: ["didn't he"] }]),
  LG('Question tags', "He didn't invent English, {0}?", [{ hint: 'tag', ans: ['did he'] }]),
  LG('Past ability', 'Before he was 16, James {0} (can) speak four languages.', [{ hint: 'past of can', ans: ['could'] }]),
  LG('Future', 'James is {0} to say a few words in Elvish tonight.', [{ hint: 'going', ans: ['going'] }])
];
const LR = ex => (q, right, wrong) => mcq(ex, q, right, wrong, 'Remember the radio interview.');
const rq = LR('Ex. 1–2 · Radio interview');
const L_READ = [
  rq('Why do people invent languages like Elvish?', 'So people can understand each other, or for books and films', ['Because natural languages are too easy', 'Because they hate English', 'Because it is a school lesson']),
  rq('James says invented languages …', 'can help people to communicate', ['are similar to English', 'are new']),
  rq('James speaks Elvish with …', 'people at the conference', ['his family', 'readers of The Lord of the Rings']),
  rq('Before he was 16, James spoke …', 'four languages', ['five languages', 'six languages']),
  rq('Later, James is going to …', 'make a speech', ['learn Turkish', 'speak to the radio listeners']),
  rq('What is a conlang?', 'An invented language', ['A natural language', 'A kind of book']),
  rq('Who invented Elvish?', 'J.R.R. Tolkien', ['James', 'The radio woman']),
  rq('How long has James studied Elvish?', 'About five years', ['About ten years', 'Since he was 16']),
  rq('What does “Tenna\' telwan” mean?', 'See you later', ['Good morning', 'Thank you']),
  rq('Which language did James start learning at university?', 'Turkish', ['German', 'Greek']),
  rq('What did someone do in Elvish this morning?', 'Told a joke', ['Told a lie', 'Made a speech']),
  rq('Who did James teach to say hello and goodbye in Elvish?', 'His parents', ['His teachers', 'The radio listeners']),
  rq('How many times has James practised his speech?', 'About ten times', ['Once', 'About a hundred times'])
];
const LT = (q, tf) => ({ kind: 'mc', ex: 'True or false? · Radio interview', prompt: q, options: ['True', 'False'], answer: tf ? 'True' : 'False', note: 'Remember the radio interview.' });
const L_TF = [
  LT('James invented Elvish.', false), LT('Elvish is the perfect language for James.', true),
  LT('People have invented conlangs for hundreds of years.', true), LT('Tolkien invented the pronunciation too.', true),
  LT('James speaks five languages.', true), LT('James wrote his Elvish speech at the conference.', false),
  LT('James is learning Turkish.', true), LT('Elvish is a natural language.', false)
];
const L_SPEAK = [
  'How many languages do you speak? Which one is the easiest for you?',
  'Is it important to learn other languages? Why do you think so?',
  "What's difficult about learning a language? What helps you?",
  'Would you like to learn an invented language like Elvish? Why or why not?',
  'What do you think about people who invent languages? Is it a good hobby?',
  'Which language would you like to learn next? Why?',
  'When was the last time you said hello to someone? Who was it?',
  'When was the last time you told a joke? What was it about?',
  'Do you think it is ever OK to tell a lie? Why or why not?',
  'Do you think flash cards help you to learn words? What else can you do to practise?',
  'Which is more difficult in English: grammar, spelling or pronunciation? Why?',
  'If you could invent a language, what would you call it, and who would speak it?'
].map(q => ({ kind: 'speak', ex: 'Speaking', prompt: q }));

/* ---------------- Topic 4: Space Adventure USA (adjectives + prepositions, Zak's interview) ---------------- */
const ADJP = [['excited', 'about'], ['worried', 'about'], ['interested', 'in'], ['scared', 'of'], ['good', 'at'], ['bad', 'at'],
  ['afraid', 'of'], ['keen', 'on'], ['proud', 'of'], ['nervous', 'about'], ['bored', 'with'], ['famous', 'for']];
const ALLP = ['about', 'at', 'in', 'of', 'on', 'with', 'for'];
const SP_PAIR = ADJP.map(a => ({ kind: 'mc', ex: 'Vocabulary · Adjectives with prepositions', prompt: a[0] + ' ____', options: shuffle([a[1]].concat(shuffle(ALLP.filter(p => p !== a[1])).slice(0, 3))), answer: a[1], note: 'Which preposition goes with this adjective?' }));
const SP_EX5 = [
  G('Ex. 5 · Complete the questions', 'Are you interested {0} space?', [{ hint: 'preposition', ans: ['in'] }]),
  G('Ex. 5 · Complete the questions', 'Are you good {0} taking selfies?', [{ hint: 'preposition', ans: ['at'] }]),
  G('Ex. 5 · Complete the questions', 'Are you excited {0} the holidays?', [{ hint: 'preposition', ans: ['about'] }]),
  G('Ex. 5 · Complete the questions', 'Are you scared {0} spiders?', [{ hint: 'preposition', ans: ['of'] }]),
  G('Ex. 5 · Complete the questions', 'Are you worried {0} your exams?', [{ hint: 'preposition', ans: ['about'] }]),
  G('Ex. 5 · Complete the questions', 'Are you bad {0} computer games?', [{ hint: 'preposition', ans: ['at'] }])
];
const SP_GAP = [
  G('Collocations · Zak\u2019s interview', 'Zak is not good {0} computer games.', [{ hint: 'at / in / of', ans: ['at'] }]),
  G('Collocations · Zak\u2019s interview', 'He is scared {0} the space walk.', [{ hint: 'at / of / about', ans: ['of'] }]),
  G('Collocations · Zak\u2019s interview', 'Zak is excited {0} meeting real astronauts.', [{ hint: 'at / of / about', ans: ['about'] }]),
  G('Collocations · Zak\u2019s interview', 'Are you interested {0} space travel?', [{ hint: 'in / on / of', ans: ['in'] }]),
  G('Collocations · Your life', 'My mum is worried {0} my English test.', [{ hint: 'about / of / at', ans: ['about'] }]),
  G('Collocations · Your life', 'I am very bad {0} drawing.', [{ hint: 'at / in / of', ans: ['at'] }]),
  G('Collocations · Your life', 'My little brother is afraid {0} the dark.', [{ hint: 'of / from / about', ans: ['of'] }]),
  G('Collocations · Your life', 'She is proud {0} her good marks.', [{ hint: 'of / about / for', ans: ['of'] }]),
  G('Collocations · Your life', 'We are keen {0} football. We play every day.', [{ hint: 'on / in / at', ans: ['on'] }]),
  G('Collocations · Your life', 'Lviv is famous {0} its coffee and chocolate.', [{ hint: 'for / of / by', ans: ['for'] }]),
  G('Collocations · Your life', 'I am nervous {0} speaking in front of the class.', [{ hint: 'about / of / at', ans: ['about'] }]),
  G('Collocations · Your life', 'Are you bored {0} this lesson? Be honest!', [{ hint: 'with / of / at', ans: ['with'] }]),
  G('Collocations + -ing', 'Zak is good {0} {1} (make) small rockets.', [{ hint: 'preposition', ans: ['at'] }, { hint: 'verb + ing', ans: ['making'] }]),
  G('Collocations + -ing', 'I am scared {0} {1} (fly) in a simulator.', [{ hint: 'preposition', ans: ['of'] }, { hint: 'verb + ing', ans: ['flying'] }]),
  G('Collocations + -ing', 'Are you interested {0} {1} (meet) an astronaut?', [{ hint: 'preposition', ans: ['in'] }, { hint: 'verb + ing', ans: ['meeting'] }]),
  G('Collocations + -ing', 'Sofie is good {0} {1} (take) selfies.', [{ hint: 'preposition', ans: ['at'] }, { hint: 'verb + ing', ans: ['taking'] }])
];
const spq = (prompt, right, wrong) => ({ kind: 'mc', ex: 'Watch out! · Which sentence is correct?', prompt, options: shuffle([right].concat(wrong)), answer: right, note: 'Choose the correct sentence.' });
const SP_ERR = [
  spq('Which sentence is correct?', 'I am good at maths.', ['I am good in maths.', 'I am good of maths.']),
  spq('Which sentence is correct?', 'She is scared of dogs.', ['She is scared from dogs.', 'She is scared about dogs.']),
  spq('Which sentence is correct?', 'We are interested in space.', ['We are interested of space.', 'We are interested at space.']),
  spq('Which sentence is correct?', 'He is bad at computer games.', ['He is bad in computer games.', 'He is bad on computer games.']),
  spq('Which sentence is correct?', 'I am worried about my exams.', ['I am worried for my exams.', 'I am worried of my exams.']),
  spq('Which sentence is correct?', 'They are excited about the camp.', ['They are excited for the camp.', 'They are excited of the camp.']),
  spq('Which sentence is correct?', 'Are you good at taking selfies?', ['Are you good at take selfies?', 'Are you good in taking selfies?']),
  spq('Which sentence is correct?', 'My sister is afraid of spiders.', ['My sister is afraid from spiders.', 'My sister is afraid about spiders.']),
  spq('Which sentence is correct?', 'I am scared of flying.', ['I am scared of fly.', 'I am scared to flying.']),
  spq('Which sentence is correct?', 'Zak is not good at computer games.', ['Zak is not good in computer games.', 'Zak does not good at computer games.'])
];
const SWD = [
  ['simulator', 'a machine that feels like a real flight, like a big computer game'], ['astronaut', 'a person who travels into space'],
  ['rocket', 'a vehicle that flies into space'], ['cadet', 'a young person who is learning to do a special job'],
  ['alien', 'a creature from another planet'], ['space walk', 'when an astronaut leaves the spaceship and moves in space'],
  ['summer camp', 'a place where children stay and do activities in the holidays'], ['selfie', 'a photo of yourself that you take with your phone'],
  ['interview', 'a conversation where a journalist asks someone questions'], ['activities', 'things you do for fun, like games and sport'],
  ['exams', 'tests that you take at school'], ['spiders', 'small animals with eight legs']
];
const SPW = SWD.map(d => d[0]);
const SP_DEF = SWD.map(d => mcq('Vocabulary · Words from the text', d[1], d[0], shuffle(SPW.filter(w => w !== d[0])).slice(0, 3), 'Which word is it?'));
const sr = (q, right, wrong, ex) => mcq(ex || 'Ex. 2 · Zak\u2019s interview', q, right, wrong, 'Think about the interview.');
const SP_TEXT = [
  sr('Is Zak enjoying Space Camp?', 'Yes, he is.', ['No, he isn\u2019t.', 'Yes, he does.']),
  sr('What is he doing in the photo on the right?', 'He is sitting in a special chair in a simulator.', ['He is walking in space.', 'He is making a rocket.']),
  sr('Is he good at it?', 'No, he isn\u2019t.', ['Yes, he is.', 'Yes, he does.']),
  sr('Why is he scared of the space walk?', 'Because he doesn\u2019t want to be sick.', ['Because he is bad at selfies.', 'Because he is worried about aliens.']),
  sr('What things can he make at the camp?', 'Small rockets', ['Computer games', 'Space chairs']),
  sr('Who can he meet at the camp?', 'Real astronauts', ['Aliens', 'Zoom Magazine readers']),
  sr('How old is Zak?', '14', ['13', '16']),
  sr('Where is The Space Adventure Summer Camp?', 'In Orlando', ['In Houston', 'In Lima']),
  sr('Which magazine is the interview from?', 'Zoom Magazine', ['Space Weekly', 'Teen Today']),
  sr('Why is the camp a bit difficult for Zak?', 'He is not good at computer games.', ['He is scared of astronauts.', 'He is worried about his exams.']),
  sr('What is a simulator like?', 'A big computer game', ['A real rocket', 'A summer camp']),
  sr('How does Zak feel about meeting astronauts?', 'Excited', ['Scared', 'Bored']),
  sr('What does Zak say about aliens?', 'There aren\u2019t any aliens in Space Adventure.', ['There are a lot of aliens at the camp.', 'He has met an alien.'])
];
const SPT = (q, tf) => ({ kind: 'mc', ex: 'True or false? · Zak\u2019s interview', prompt: q, options: ['True', 'False'], answer: tf ? 'True' : 'False', note: 'Remember the interview.' });
const SP_TF = [
  SPT('Zak is 14 years old.', true), SPT('Zak is at a summer camp in Orlando.', true), SPT('Zak is really flying into space in the photo.', false),
  SPT('Zak is good at computer games.', false), SPT('Zak is having fun at the camp.', true), SPT('Zak is scared of the space walk.', true),
  SPT('Zak is excited about meeting real astronauts.', true), SPT('There are aliens at Space Adventure.', false),
  SPT('Campers can make small rockets.', true), SPT('Zak wants to be sick in the simulator.', false)
];
const SP_GRAM = [
  G('Grammar · Present Continuous', 'What {0} you {1} (do) in this photo?', [{ hint: 'am / is / are', ans: ['are'] }, { hint: 'verb + ing', ans: ['doing'] }]),
  G('Grammar · Present Continuous', "I'm {0} (sit) in a special chair.", [{ hint: 'verb + ing', ans: ['sitting'] }]),
  G('Grammar · Present Continuous', 'Zak {0} (not / fly) into space. He is in a simulator.', [{ hint: "isn't + verb + ing", ans: ['isnt flying', 'is not flying'] }]),
  G('Grammar · Present Continuous', '{0} you {1} (enjoy) it? Yes, I am.', [{ hint: 'am / is / are', ans: ['are'] }, { hint: 'verb + ing', ans: ['enjoying'] }]),
  G('Grammar · can / can\u2019t', 'We {0} make small rockets at the camp.', [{ hint: 'can / can\u2019t', ans: ['can'] }]),
  G('Grammar · can / can\u2019t', 'Zak {0} meet real astronauts there.', [{ hint: 'can / can\u2019t', ans: ['can'] }]),
  G('Grammar · there is / there are', 'There {0} any aliens in Space Adventure!', [{ hint: "aren't / isn't", ans: ['arent', 'are not'] }]),
  G('Grammar · there is / there are', '{0} there a simulator for space walking? Yes, there {1}.', [{ hint: 'Is / Are', ans: ['is'] }, { hint: 'is / are', ans: ['is'] }]),
  G('Grammar · want to', 'Zak {0} want {1} be sick.', [{ hint: "doesn't / isn't", ans: ['doesnt', 'does not'] }, { hint: 'to / –', ans: ['to'] }]),
  G('Grammar · Present Simple', 'He {0} (not / like) space walking.', [{ hint: "doesn't + verb", ans: ['doesnt like', 'does not like'] }]),
  G('Grammar · Present Simple', 'We {0} (learn) a lot about space at the camp.', [{ hint: 'verb', ans: ['learn'] }]),
  G('Grammar · Present Simple', 'Zak {0} (love) the camp.', [{ hint: 'verb + s', ans: ['loves'] }])
];
const SP_TALK = [
  'Are you good at computer games? What games are you good at, and what are you bad at? Use "good at" and "bad at".',
  'Are you scared of anything? Tell your team: "I\u2019m scared of …". What helps you when you are scared?',
  'What are you excited about this month? Use "I\u2019m excited about …".',
  'What are you worried about at school? Use "I\u2019m worried about …".',
  'What are you interested in? Tell your team about your hobby. Use "I\u2019m interested in …".',
  'Make a sentence about a classmate: "… is good at …". Do your friends agree?',
  'Make three sentences about your family: one with "good at", one with "scared of" and one with "worried about".',
  'Are you afraid of the dark, heights or spiders? Use "I\u2019m afraid of …" and explain why.',
  'What are you proud of? Use "I\u2019m proud of …" and tell the team why.',
  'Ask a team member three questions with the adjectives: "Are you interested in …?", "Are you good at …?", "Are you scared of …?"'
].map(q => ({ kind: 'speak', ex: 'Speaking · Use the collocation', prompt: q }));
const SP_SPEAK = [
  'Would you like to go to a Space Camp? Why or why not? (Ex. 1 question)',
  'What activities can Zak do at the camp? Which one would you like most?',
  'Zak is scared of the space walk. Do you think you would be scared too? Why?',
  'Would you like to meet a real astronaut? What would you ask?',
  'Zak is not good at computer games, but he is having fun. Is it important to be good at something to enjoy it? What do you think?',
  'Do you think space travel is interesting or boring? Why?',
  'Do you think there are aliens somewhere in space? Why do you think so?',
  'Is a simulator a good way to learn about space? What are the good and bad points?',
  'Zak is only 14. Do you think teenagers should go to summer camps? What do you think?',
  'Which summer camp would you like to go to: space, music, sport or art? Why?',
  'What would be difficult for you at Space Camp? What would be easy?',
  'If you could fly into space for one day, what would you do first?',
  'How do you feel before a big test or a presentation? Are you nervous or excited?',
  'Do you like making things with your hands, like Zak\u2019s rockets? What have you made?'
].map(q => ({ kind: 'speak', ex: 'Discussion · The interview', prompt: q }));

const PACKS = {
  food: { title: 'Food and cooking', vocab: [['ex1', EX1, .4], ['ex2', EX2, .35], ['ex3', EX3, .25]], grammar: [['ex5', EX5, .55], ['ex6', EX6, .45]], speak: SPEAK },
  school: { title: 'School: Places in a school', vocab: [['s4', S_EX4, .4], ['sp', S_PLACES, .6]], grammar: [['sr', S_READ, .35], ['stf', S_TF, .3], ['sx', S_EXAM, .35]], speak: S_SPEAK },
  lang: { title: 'Languages: Conlangs, say and tell', vocab: [['lc', L_COLL, .4], ['ld', L_DEF, .35], ['lg2', L_GAP, .25]], grammar: [['lgr', L_GRAM, .4], ['lr', L_READ, .4], ['ltf', L_TF, .2]], speak: L_SPEAK },
  space: { title: 'Space Adventure: adjectives + prepositions', vocab: [['sp1', SP_PAIR, .15], ['sp2', SP_EX5, .15], ['sp3', SP_GAP, .25], ['sp4', SP_ERR, .2], ['sp5', SP_DEF, .1], ['sp6', SP_TALK, .15]], grammar: [['st1', SP_TEXT, .3], ['st2', SP_TF, .2], ['st3', SP_GRAM, .2], ['st4', SP_ERR, .1], ['st5', SP_TALK, .1], ['st6', SP_SPEAK, .1]], speak: SP_SPEAK.concat(SP_TALK) }
};

class TaskPicker {
  constructor(topic) { this.pools = {}; this.n = 0; this.pack = PACKS[topic] || PACKS.food; this.topic = PACKS[topic] ? topic : 'food'; }
  take(name, arr) {
    if (!this.pools[name] || !this.pools[name].length) this.pools[name] = shuffle(arr.map((_, i) => i));
    return arr[this.pools[name].pop()];
  }
  /* kind: 'vocab' (city), 'grammar' (road), 'speak' (church / shield) */
  next(kind) {
    let src;
    if (kind === 'speak') src = this.take(this.topic + 'speak', this.pack.speak);
    else {
      const list = this.pack[kind]; let r = Math.random(), pick = list[list.length - 1];
      for (const it of list) { if (r < it[2]) { pick = it; break; } r -= it[2]; }
      src = this.take(this.topic + pick[0], pick[1]);
    }
    return this.build(src, kind);
  }
  build(src, kind) {
    const id = ++this.n;
    const pub = { id, kind: src.kind, ex: src.ex, cat: kind };
    if (src.kind === 'gap') { pub.sentence = src.sentence; pub.prompt = src.prompt || null; pub.blanks = src.blanks.map(b => ({ hint: b.hint, wide: !!b.wide })); }
    else if (src.kind === 'mc') { pub.prompt = src.prompt; pub.options = src.options; pub.picture = src.picture || null; pub.note = src.note || null; }
    else pub.prompt = src.prompt;
    const reveal = src.kind === 'gap' ? (src.reveal || src.blanks.map(b => b.ans[0]).join(' / ')) : (src.kind === 'mc' ? src.answer : null);
    return { pub, src, reveal };
  }
  check(task, answer) {
    const s = task.src;
    if (s.kind === 'speak') return true;
    if (s.kind === 'mc') return String(answer) === s.answer;
    if (!Array.isArray(answer) || answer.length !== s.blanks.length) return false;
    return s.blanks.every((b, i) => {
      const a = norm(answer[i]);
      if (!a) return false;
      return b.ans.some(x => { const e = norm(x); return b.startsWith ? a.startsWith(e) : a === e; });
    });
  }
}
module.exports = { TaskPicker, norm, PACKS, counts: { SPT: SP_TEXT.length, SPTF: SP_TF.length, SPG: SP_GAP.length, SPGR: SP_GRAM.length, SPE: SP_ERR.length, SPD: SP_DEF.length, SPP: SP_PAIR.length, SPS: SP_SPEAK.length, SPTK: SP_TALK.length, LC: L_COLL.length, LD: L_DEF.length, LGAP: L_GAP.length, LGR: L_GRAM.length, LR: L_READ.length, LTF: L_TF.length, LSP: L_SPEAK.length, S4: S_EX4.length, SP: S_PLACES.length, SR: S_READ.length, STF: S_TF.length, SX: S_EXAM.length, SSPEAK: S_SPEAK.length, EX1: EX1.length, EX2: EX2.length, EX3: EX3.length, EX5: EX5.length, EX6: EX6.length, SPEAK: SPEAK.length } };
