import type { KanjiItem } from '../types';
import { EXPANDED_KANJI_N3_N2 } from './kanjiExpandedN3N2';
import { EXPANDED_KANJI_N2_B } from './kanjiExpandedN2B';
import { EXPANDED_KANJI_N1_A } from './kanjiExpandedN1A';
import { EXPANDED_KANJI_N1_B } from './kanjiExpandedN1B';
import { EXPANDED_KANJI_N1_C } from './kanjiExpandedN1C';
import { EXPANDED_KANJI_N1_D } from './kanjiExpandedN1D';

export const EXPANDED_KANJI_N3_N1: KanjiItem[] = [
  ...EXPANDED_KANJI_N3_N2,
  ...EXPANDED_KANJI_N2_B,
  ...EXPANDED_KANJI_N1_A,
  ...EXPANDED_KANJI_N1_B,
  ...EXPANDED_KANJI_N1_C,
  ...EXPANDED_KANJI_N1_D,
];
