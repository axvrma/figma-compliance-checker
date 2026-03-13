import { Checker, CheckerContext, Violation } from '../types';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255,
  } : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const hex = Math.round(n * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function colorDistance(c1: { r: number; g: number; b: number }, c2: { r: number; g: number; b: number }): number {
  const rDiff = (c1.r - c2.r) * 255;
  const gDiff = (c1.g - c2.g) * 255;
  const bDiff = (c1.b - c2.b) * 255;
  return Math.sqrt(rDiff * rDiff + gDiff * gDiff + bDiff * bDiff);
}

function findClosestColor(
  color: { r: number; g: number; b: number },
  palette: string[]
): { hex: string; distance: number } | null {
  let closest: { hex: string; distance: number } | null = null;
  
  for (const hex of palette) {
    const paletteColor = hexToRgb(hex);
    if (!paletteColor) continue;
    
    const distance = colorDistance(color, paletteColor);
    if (!closest || distance < closest.distance) {
      closest = { hex, distance };
    }
  }
  
  return closest;
}

function getAllPaletteColors(palette: Record<string, string[]>): string[] {
  const colors: string[] = [];
  for (const category of Object.values(palette)) {
    colors.push(...category);
  }
  return colors;
}

function checkColor(
  color: RGB,
  opacity: number,
  property: string,
  node: SceneNode,
  context: CheckerContext
): Violation | null {
  const { colors } = context.guidelines.rules;
  if (!colors) return null;
  
  const allColors = getAllPaletteColors(colors.palette);
  const tolerance = colors.colorTolerance ?? 5;
  
  const closest = findClosestColor(color, allColors);
  if (!closest) return null;
  
  const actualHex = rgbToHex(color.r, color.g, color.b);
  
  if (closest.distance > tolerance) {
    const opacityNote = opacity < 1 ? ` (${Math.round(opacity * 100)}% opacity)` : '';
    
    return {
      nodeId: node.id,
      nodeName: node.name,
      nodePath: context.getNodePath(node),
      rule: 'color',
      category: 'color',
      severity: closest.distance > 50 ? 'error' : 'warning',
      message: `${property} color ${actualHex}${opacityNote} is not in the design palette`,
      expected: `Color from palette`,
      actual: actualHex,
      suggestion: `Consider using ${closest.hex} instead`,
    };
  }
  
  if (opacity < 1 && !colors.allowOpacity) {
    return {
      nodeId: node.id,
      nodeName: node.name,
      nodePath: context.getNodePath(node),
      rule: 'color-opacity',
      category: 'color',
      severity: 'warning',
      message: `${property} uses ${Math.round(opacity * 100)}% opacity which may not be allowed`,
      expected: '100% opacity',
      actual: `${Math.round(opacity * 100)}%`,
      suggestion: 'Consider using a solid color from the palette',
    };
  }
  
  return null;
}

export const colorChecker: Checker = {
  name: 'Color Checker',
  category: 'color',
  
  check(node: SceneNode, context: CheckerContext): Violation[] {
    const violations: Violation[] = [];
    const { colors } = context.guidelines.rules;
    
    if (!colors) return violations;

    if ('fills' in node && Array.isArray(node.fills)) {
      for (const fill of node.fills as Paint[]) {
        if (fill.type === 'SOLID' && fill.visible !== false) {
          const violation = checkColor(
            fill.color,
            fill.opacity ?? 1,
            'Fill',
            node,
            context
          );
          if (violation) violations.push(violation);
        }
      }
    }

    if ('strokes' in node && Array.isArray(node.strokes)) {
      for (const stroke of node.strokes as Paint[]) {
        if (stroke.type === 'SOLID' && stroke.visible !== false) {
          const violation = checkColor(
            stroke.color,
            stroke.opacity ?? 1,
            'Stroke',
            node,
            context
          );
          if (violation) violations.push(violation);
        }
      }
    }
    
    return violations;
  },
};
