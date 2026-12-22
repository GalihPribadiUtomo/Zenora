import type { KanjiItem } from '../types';
import { EXPANDED_KANJI_N3_N2 } from './kanjiExpandedN3N2';
import { EXPANDED_KANJI_N1_A } from './kanjiExpandedN1A';
import { EXPANDED_KANJI_N1_B } from './kanjiExpandedN1B';

export const EXPANDED_KANJI_N3_N1: KanjiItem[] = [
  ...EXPANDED_KANJI_N3_N2,
  ...EXPANDED_KANJI_N1_A,
  ...EXPANDED_KANJI_N1_B,
];
