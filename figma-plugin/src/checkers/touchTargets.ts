import { Checker, CheckerContext, Violation } from '../types';

const INTERACTIVE_KEYWORDS = [
  'button',
  'btn',
  'link',
  'tab',
  'checkbox',
  'radio',
  'switch',
  'toggle',
  'input',
  'select',
  'dropdown',
  'menu',
  'item',
  'icon-button',
  'fab',
  'chip',
  'card',
  'clickable',
  'touchable',
  'pressable',
];

function isLikelyInteractive(node: SceneNode): boolean {
  const nameLower = node.name.toLowerCase();
  return INTERACTIVE_KEYWORDS.some(keyword => nameLower.includes(keyword));
}

export const touchTargetChecker: Checker = {
  name: 'Touch Target Checker',
  category: 'touchTarget',
  
  check(node: SceneNode, context: CheckerContext): Violation[] {
    const violations: Violation[] = [];
    const { touchTargets } = context.guidelines.rules;
    
    if (!touchTargets) return violations;
    if (!('width' in node && 'height' in node)) return violations;
    
    if (!isLikelyInteractive(node)) return violations;
    
    const width = node.width;
    const height = node.height;
    const minimum = touchTargets.minimum;
    
    const isTooSmall = width < minimum || height < minimum;
    
    if (isTooSmall) {
      const smallestDimension = Math.min(width, height);
      const severity = smallestDimension < minimum * 0.75 ? 'error' : 'warning';
      
      violations.push({
        nodeId: node.id,
        nodeName: node.name,
        nodePath: context.getNodePath(node),
        rule: 'touch-target',
        category: 'touchTarget',
        severity,
        message: `Interactive element may be too small for comfortable touch (${Math.round(width)}×${Math.round(height)}px)`,
        expected: `Minimum ${minimum}×${minimum}px`,
        actual: `${Math.round(width)}×${Math.round(height)}px`,
        suggestion: `Increase size to at least ${minimum}×${minimum}px or add padding`,
      });
    }
    
    return violations;
  },
};
