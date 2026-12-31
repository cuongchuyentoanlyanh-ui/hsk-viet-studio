import hsk1 from './hsk1.json';
import hsk2 from './hsk2.json';
import hsk3 from './hsk3.json';
import hsk4 from './hsk4.json';
import pinyinData from './pinyin.json';
import radicals from './radicals.json';
import content from './lessonsContent.json';

export const HSK_LEVELS = { 1: hsk1, 2: hsk2, 3: hsk3, 4: hsk4 };
export const ALL_WORDS = [
  ...hsk1.lessons.flatMap((l) => l.words.map((w) => ({ ...w, lesson: l.lesson }))),
  ...hsk2.lessons.flatMap((l) => l.words.map((w) => ({ ...w, lesson: l.lesson }))),
  ...hsk3.lessons.flatMap((l) => l.words.map((w) => ({ ...w, lesson: l.lesson }))),
  ...hsk4.lessons.flatMap((l) => l.words.map((w) => ({ ...w, lesson: l.lesson }))),
];

export { pinyinData, radicals, content };
