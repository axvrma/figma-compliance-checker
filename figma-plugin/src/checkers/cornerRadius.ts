import { Checker, CheckerContext, Violation } from '../types';

function findClosestRadius(value: number, allowedValues: number[]): number {
  return allowedValues.reduce((closest, current) =>
    Math.abs(current - value) < Math.abs(closest - value) ? current : closest
  );
}

export const cornerRadiusChecker: Checker = {
  name: 'Corner Radius Checker',
  category: 'cornerRadius',
  
  check(node: SceneNode, context: CheckerContext): Violation[] {
    const violations: Violation[] = [];
    const { cornerRadius } = context.guidelines.rules;
    
    if (!cornerRadius) return violations;
    if (!('cornerRadius' in node)) return violations;
    
    const frameNode = node as FrameNode | RectangleNode | ComponentNode | InstanceNode;
    const tolerance = cornerRadius.tolerance ?? 0;

    if (frameNode.cornerRadius === figma.mixed) {
      const corners = [
        { name: 'Top-left', value: frameNode.topLeftRadius },
        { name: 'Top-right', value: frameNode.topRightRadius },
        { name: 'Bottom-left', value: frameNode.bottomLeftRadius },
        { name: 'Bottom-right', value: frameNode.bottomRightRadius },
      ];
      
      for (const corner of corners) {
        if (corner.value === 0) continue;
        
        const isAllowed = cornerRadius.allowedValues.some(
          allowed => Math.abs(allowed - corner.value) <= tolerance
        );
        
        if (!isAllowed) {
          const closest = findClosestRadius(corner.value, cornerRadius.allowedValues);
          violations.push({
            nodeId: node.id,
            nodeName: node.name,
            nodePath: context.getNodePath(node),
            rule: 'corner-radius',
            category: 'cornerRadius',
            severity: 'warning',
            message: `${corner.name} radius ${corner.value}px is not a standard value`,
            expected: `One of: ${cornerRadius.allowedValues.join(', ')}px`,
            actual: `${corner.value}px`,
            suggestion: `Consider using ${closest}px`,
          });
        }
      }
    } else {
      const radius = frameNode.cornerRadius as number;
      
      if (radius === 0) return violations;
      
      const isAllowed = cornerRadius.allowedValues.some(
        allowed => Math.abs(allowed - radius) <= tolerance
      );
      
      if (!isAllowed) {
        const closest = findClosestRadius(radius, cornerRadius.allowedValues);
        violations.push({
          nodeId: node.id,
          nodeName: node.name,
          nodePath: context.getNodePath(node),
          rule: 'corner-radius',
          category: 'cornerRadius',
          severity: 'warning',
          message: `Corner radius ${radius}px is not a standard value`,
          expected: `One of: ${cornerRadius.allowedValues.join(', ')}px`,
          actual: `${radius}px`,
          suggestion: `Consider using ${closest}px`,
        });
      }
    }
    
    return violations;
  },
};
