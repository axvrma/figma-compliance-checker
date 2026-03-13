import { Checker, CheckerContext, Violation, TypographyScale } from '../types';

function findClosestScale(
  fontSize: number,
  scales: Record<string, TypographyScale>,
  tolerance: number
): { name: string; scale: TypographyScale } | null {
  let closest: { name: string; scale: TypographyScale; diff: number } | null = null;
  
  for (const [name, scale] of Object.entries(scales)) {
    const diff = Math.abs(scale.size - fontSize);
    if (!closest || diff < closest.diff) {
      closest = { name, scale, diff };
    }
  }
  
  if (closest && closest.diff <= tolerance) {
    return { name: closest.name, scale: closest.scale };
  }
  
  return closest ? { name: closest.name, scale: closest.scale } : null;
}

function fontWeightToName(weight: number): string {
  const weights: Record<number, string> = {
    100: 'Thin',
    200: 'ExtraLight',
    300: 'Light',
    400: 'Regular',
    500: 'Medium',
    600: 'SemiBold',
    700: 'Bold',
    800: 'ExtraBold',
    900: 'Black',
  };
  return weights[weight] || `Weight ${weight}`;
}

export const typographyChecker: Checker = {
  name: 'Typography Checker',
  category: 'typography',
  
  check(node: SceneNode, context: CheckerContext): Violation[] {
    const violations: Violation[] = [];
    const { typography } = context.guidelines.rules;
    
    if (!typography) return violations;
    if (node.type !== 'TEXT') return violations;
    
    const textNode = node as TextNode;

    if (textNode.fontName === figma.mixed) {
      violations.push({
        nodeId: node.id,
        nodeName: node.name,
        nodePath: context.getNodePath(node),
        rule: 'typography-mixed',
        category: 'typography',
        severity: 'warning',
        message: 'Text has mixed font styles which may indicate inconsistent typography',
        expected: 'Consistent font style',
        actual: 'Mixed styles',
        suggestion: 'Consider using a single type scale for this text element',
      });
      return violations;
    }

    const fontFamily = textNode.fontName.family;
    if (!typography.fontFamilies.includes(fontFamily)) {
      violations.push({
        nodeId: node.id,
        nodeName: node.name,
        nodePath: context.getNodePath(node),
        rule: 'typography-font-family',
        category: 'typography',
        severity: 'error',
        message: `Font family "${fontFamily}" is not in the allowed list`,
        expected: typography.fontFamilies.join(', '),
        actual: fontFamily,
        suggestion: `Use one of: ${typography.fontFamilies.join(', ')}`,
      });
    }

    const fontSize = textNode.fontSize as number;
    const tolerance = typography.sizeTolerance ?? 0;
    const matchedScale = findClosestScale(fontSize, typography.scales, tolerance);
    
    if (!matchedScale) {
      const scalesList = Object.entries(typography.scales)
        .map(([name, scale]) => `${name}: ${scale.size}px`)
        .join(', ');
      
      violations.push({
        nodeId: node.id,
        nodeName: node.name,
        nodePath: context.getNodePath(node),
        rule: 'typography-size',
        category: 'typography',
        severity: 'error',
        message: `Font size ${fontSize}px doesn't match any type scale`,
        expected: `One of the defined scales`,
        actual: `${fontSize}px`,
        suggestion: `Available scales: ${scalesList}`,
      });
    } else {
      const scale = matchedScale.scale;

      if (textNode.lineHeight !== figma.mixed) {
        const lineHeight = textNode.lineHeight;
        if (lineHeight.unit === 'PIXELS') {
          const expectedLineHeight = scale.lineHeight;
          if (Math.abs(lineHeight.value - expectedLineHeight) > 2) {
            violations.push({
              nodeId: node.id,
              nodeName: node.name,
              nodePath: context.getNodePath(node),
              rule: 'typography-line-height',
              category: 'typography',
              severity: 'warning',
              message: `Line height ${lineHeight.value}px doesn't match ${matchedScale.name} scale`,
              expected: `${expectedLineHeight}px`,
              actual: `${lineHeight.value}px`,
              suggestion: `Use ${expectedLineHeight}px for ${matchedScale.name} scale`,
            });
          }
        }
      }

      const fontStyle = textNode.fontName.style.toLowerCase();
      let fontWeight = 400;
      if (fontStyle.includes('bold')) fontWeight = 700;
      else if (fontStyle.includes('semibold')) fontWeight = 600;
      else if (fontStyle.includes('medium')) fontWeight = 500;
      else if (fontStyle.includes('light')) fontWeight = 300;
      else if (fontStyle.includes('thin')) fontWeight = 100;
      
      if (scale.weight && fontWeight !== scale.weight) {
        violations.push({
          nodeId: node.id,
          nodeName: node.name,
          nodePath: context.getNodePath(node),
          rule: 'typography-weight',
          category: 'typography',
          severity: 'info',
          message: `Font weight doesn't match ${matchedScale.name} scale recommendation`,
          expected: fontWeightToName(scale.weight),
          actual: fontWeightToName(fontWeight),
          suggestion: `Consider using ${fontWeightToName(scale.weight)} for ${matchedScale.name}`,
        });
      }
    }
    
    return violations;
  },
};
