import type { JukugoItem } from './jukugoAndRadicalsData';
import { EXPANDED_JUKUGO_PART1 } from './jukugoExpandedPart1';
import { EXPANDED_JUKUGO_PART2 } from './jukugoExpandedPart2';
import { EXPANDED_JUKUGO_PART3 } from './jukugoExpandedPart3';
import { EXPANDED_JUKUGO_PART4 } from './jukugoExpandedPart4';
import { EXPANDED_JUKUGO_PART5 } from './jukugoExpandedPart5';

export const EXPANDED_JUKUGO_DATA: JukugoItem[] = [
  ...EXPANDED_JUKUGO_PART1,
  ...EXPANDED_JUKUGO_PART2,
  ...EXPANDED_JUKUGO_PART3,
  ...EXPANDED_JUKUGO_PART4,
  ...EXPANDED_JUKUGO_PART5,
];
