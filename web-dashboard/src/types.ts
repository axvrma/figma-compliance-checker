export type ViolationSeverity = 'error' | 'warning' | 'info';

export interface Violation {
  nodeId: string;
  nodeName: string;
  nodePath: string;
  rule: string;
  category: 'spacing' | 'typography' | 'color' | 'cornerRadius' | 'touchTarget' | 'naming';
  severity: ViolationSeverity;
  message: string;
  expected: string;
  actual: string;
  suggestion?: string;
}

export interface ScanResult {
  fileId: string;
  fileName: string;
  timestamp: string;
  guidelinesUsed: string;
  summary: {
    totalElements: number;
    violations: number;
    warnings: number;
    infos: number;
    passed: number;
    score: number;
  };
  violations: Violation[];
}

export interface SpacingRules {
  baseUnit: number;
  allowedValues: number[];
  tolerance?: number;
}

export interface TypographyScale {
  size: number;
  lineHeight: number;
  weight: number;
  letterSpacing?: number;
}

export interface TypographyRules {
  fontFamilies: string[];
  scales: Record<string, TypographyScale>;
  sizeTolerance?: number;
}

export interface ColorRules {
  palette: Record<string, string[]>;
  allowOpacity?: boolean;
  colorTolerance?: number;
}

export interface CornerRadiusRules {
  allowedValues: number[];
  tolerance?: number;
}

export interface TouchTargetRules {
  minimum: number;
}

export interface DesignGuidelines {
  id: string;
  name: string;
  version: string;
  description?: string;
  rules: {
    spacing?: SpacingRules;
    typography?: TypographyRules;
    colors?: ColorRules;
    cornerRadius?: CornerRadiusRules;
    touchTargets?: TouchTargetRules;
  };
}
