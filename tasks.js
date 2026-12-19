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

const PACKS = {
  food: { title: 'Food and cooking', vocab: [['ex1', EX1, .4], ['ex2', EX2, .35], ['ex3', EX3, .25]], grammar: [['ex5', EX5, .55], ['ex6', EX6, .45]], speak: SPEAK },
  school: { title: 'School: Places in a school', vocab: [['s4', S_EX4, .4], ['sp', S_PLACES, .6]], grammar: [['sr', S_READ, .35], ['stf', S_TF, .3], ['sx', S_EXAM, .35]], speak: S_SPEAK }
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
module.exports = { TaskPicker, norm, PACKS, counts: { S4: S_EX4.length, SP: S_PLACES.length, SR: S_READ.length, STF: S_TF.length, SX: S_EXAM.length, SSPEAK: S_SPEAK.length, EX1: EX1.length, EX2: EX2.length, EX3: EX3.length, EX5: EX5.length, EX6: EX6.length, SPEAK: SPEAK.length } };
