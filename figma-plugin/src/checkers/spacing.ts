import { Checker, CheckerContext, Violation } from '../types';

function isWithinTolerance(value: number, allowedValues: number[], tolerance: number): number | null {
  for (const allowed of allowedValues) {
    if (Math.abs(value - allowed) <= tolerance) {
      return allowed;
    }
  }
  return null;
}

function findClosestValue(value: number, allowedValues: number[]): number {
  return allowedValues.reduce((closest, current) => 
    Math.abs(current - value) < Math.abs(closest - value) ? current : closest
  );
}

function checkSpacingValue(
  value: number,
  property: string,
  node: SceneNode,
  context: CheckerContext
): Violation | null {
  const { spacing } = context.guidelines.rules;
  if (!spacing) return null;
  
  const tolerance = spacing.tolerance ?? 0;
  const matchedValue = isWithinTolerance(value, spacing.allowedValues, tolerance);
  
  if (matchedValue === null && value !== 0) {
    const closest = findClosestValue(value, spacing.allowedValues);
    const baseUnit = spacing.baseUnit;
    
    return {
      nodeId: node.id,
      nodeName: node.name,
      nodePath: context.getNodePath(node),
      rule: 'spacing',
      category: 'spacing',
      severity: Math.abs(value - closest) > baseUnit * 2 ? 'error' : 'warning',
      message: `${property} value ${value}px is not on the ${baseUnit}px grid`,
      expected: `One of: ${spacing.allowedValues.join(', ')}px`,
      actual: `${value}px`,
      suggestion: `Consider using ${closest}px instead`,
    };
  }
  
  return null;
}

export const spacingChecker: Checker = {
  name: 'Spacing Checker',
  category: 'spacing',
  
  check(node: SceneNode, context: CheckerContext): Violation[] {
    const violations: Violation[] = [];
    const { spacing } = context.guidelines.rules;
    
    if (!spacing) return violations;

    if ('paddingLeft' in node && node.layoutMode !== 'NONE') {
      const autoLayoutNode = node as FrameNode;
      
      const paddingChecks = [
        { value: autoLayoutNode.paddingLeft, name: 'Padding left' },
        { value: autoLayoutNode.paddingRight, name: 'Padding right' },
        { value: autoLayoutNode.paddingTop, name: 'Padding top' },
        { value: autoLayoutNode.paddingBottom, name: 'Padding bottom' },
      ];
      
      for (const { value, name } of paddingChecks) {
        const violation = checkSpacingValue(value, name, node, context);
        if (violation) violations.push(violation);
      }

      if (autoLayoutNode.itemSpacing !== undefined) {
        const violation = checkSpacingValue(autoLayoutNode.itemSpacing, 'Item spacing', node, context);
        if (violation) violations.push(violation);
      }
    }

    if ('x' in node && 'y' in node && node.parent && 'children' in node.parent) {
      const parent = node.parent as FrameNode;
      
      if (parent.layoutMode === 'NONE') {
        const xOffset = Math.round(node.x);
        const yOffset = Math.round(node.y);
        
        if (xOffset % spacing.baseUnit !== 0 && xOffset !== 0) {
          const closest = Math.round(xOffset / spacing.baseUnit) * spacing.baseUnit;
          violations.push({
            nodeId: node.id,
            nodeName: node.name,
            nodePath: context.getNodePath(node),
            rule: 'spacing',
            category: 'spacing',
            severity: 'info',
            message: `X position ${xOffset}px is not aligned to ${spacing.baseUnit}px grid`,
            expected: `Multiple of ${spacing.baseUnit}px`,
            actual: `${xOffset}px`,
            suggestion: `Consider using ${closest}px`,
          });
        }
        
        if (yOffset % spacing.baseUnit !== 0 && yOffset !== 0) {
          const closest = Math.round(yOffset / spacing.baseUnit) * spacing.baseUnit;
          violations.push({
            nodeId: node.id,
            nodeName: node.name,
            nodePath: context.getNodePath(node),
            rule: 'spacing',
            category: 'spacing',
            severity: 'info',
            message: `Y position ${yOffset}px is not aligned to ${spacing.baseUnit}px grid`,
            expected: `Multiple of ${spacing.baseUnit}px`,
            actual: `${yOffset}px`,
            suggestion: `Consider using ${closest}px`,
          });
        }
      }
    }
    
    return violations;
  },
};
