import type { KanjiItem } from '../types';
import { KANJI_N5_DATA } from './kanjiDataN5';
import { KANJI_N4_A_DATA } from './kanjiDataN4A';
import { KANJI_N4_B_DATA } from './kanjiDataN4B';

export const KANJI_DATA: KanjiItem[] = [
  ...KANJI_N5_DATA,
  ...KANJI_N4_A_DATA,
  ...KANJI_N4_B_DATA,
];
