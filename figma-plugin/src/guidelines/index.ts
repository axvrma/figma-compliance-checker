export { materialDesign3 } from './material3';
export { appleHIG } from './appleHIG';

import { DesignGuidelines } from '../types';
import { materialDesign3 } from './material3';
import { appleHIG } from './appleHIG';

export const presetGuidelines: Record<string, DesignGuidelines> = {
  'material-design-3': materialDesign3,
  'apple-hig': appleHIG,
};

export function getGuidelines(id: string): DesignGuidelines | undefined {
  return presetGuidelines[id];
}

export function listGuidelines(): Array<{ id: string; name: string; description?: string }> {
  return Object.values(presetGuidelines).map(g => ({
    id: g.id,
    name: g.name,
    description: g.description,
  }));
}
