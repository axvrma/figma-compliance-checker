export { spacingChecker } from './spacing';
export { colorChecker } from './colors';
export { typographyChecker } from './typography';
export { cornerRadiusChecker } from './cornerRadius';
export { touchTargetChecker } from './touchTargets';

import { Checker } from '../types';
import { spacingChecker } from './spacing';
import { colorChecker } from './colors';
import { typographyChecker } from './typography';
import { cornerRadiusChecker } from './cornerRadius';
import { touchTargetChecker } from './touchTargets';

export const allCheckers: Checker[] = [
  spacingChecker,
  colorChecker,
  typographyChecker,
  cornerRadiusChecker,
  touchTargetChecker,
];
