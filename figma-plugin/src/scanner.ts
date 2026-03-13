import { Checker, CheckerContext, DesignGuidelines, ScanResult, Violation } from './types';

export class DesignScanner {
  private checkers: Checker[] = [];
  private guidelines: DesignGuidelines;

  constructor(guidelines: DesignGuidelines) {
    this.guidelines = guidelines;
  }

  registerChecker(checker: Checker): void {
    this.checkers.push(checker);
  }

  private getNodePath(node: SceneNode): string {
    const parts: string[] = [node.name];
    let current: BaseNode | null = node.parent;
    
    while (current && current.type !== 'DOCUMENT' && current.type !== 'PAGE') {
      if ('name' in current) {
        parts.unshift(current.name);
      }
      current = current.parent;
    }
    
    return parts.join(' > ');
  }

  private isSceneNode(node: BaseNode): node is SceneNode {
    return node.type !== 'DOCUMENT' && node.type !== 'PAGE';
  }

  private shouldSkipNode(node: SceneNode): boolean {
    if (node.visible === false) return true;
    if (node.name.startsWith('_')) return true;
    return false;
  }

  private getCheckableNodes(root: SceneNode | PageNode): SceneNode[] {
    const nodes: SceneNode[] = [];
    
    const traverse = (node: BaseNode) => {
      if (this.isSceneNode(node)) {
        if (!this.shouldSkipNode(node)) {
          nodes.push(node);
        }
      }
      
      if ('children' in node) {
        for (const child of node.children) {
          traverse(child);
        }
      }
    };
    
    traverse(root);
    return nodes;
  }

  scan(selection: readonly SceneNode[] | PageNode): ScanResult {
    const allViolations: Violation[] = [];
    let totalChecked = 0;
    let totalPassed = 0;

    const context: CheckerContext = {
      guidelines: this.guidelines,
      getNodePath: this.getNodePath.bind(this),
    };

    let nodesToCheck: SceneNode[];
    
    if (Array.isArray(selection) || (selection as any).length !== undefined) {
      nodesToCheck = [];
      for (const node of selection as readonly SceneNode[]) {
        nodesToCheck.push(...this.getCheckableNodes(node));
      }
    } else {
      nodesToCheck = this.getCheckableNodes(selection as PageNode);
    }

    for (const node of nodesToCheck) {
      let nodeHasViolation = false;
      
      for (const checker of this.checkers) {
        const violations = checker.check(node, context);
        if (violations.length > 0) {
          allViolations.push(...violations);
          nodeHasViolation = true;
        }
        totalChecked++;
      }
      
      if (!nodeHasViolation) {
        totalPassed++;
      }
    }

    const errors = allViolations.filter(v => v.severity === 'error').length;
    const warnings = allViolations.filter(v => v.severity === 'warning').length;
    const infos = allViolations.filter(v => v.severity === 'info').length;

    const score = nodesToCheck.length > 0 
      ? Math.round((totalPassed / nodesToCheck.length) * 100)
      : 100;

    return {
      fileId: figma.fileKey || 'unknown',
      fileName: figma.root.name,
      timestamp: new Date().toISOString(),
      guidelinesUsed: this.guidelines.name,
      summary: {
        totalElements: nodesToCheck.length,
        violations: errors,
        warnings,
        infos,
        passed: totalPassed,
        score,
      },
      violations: allViolations,
    };
  }
}

export function createScanner(guidelines: DesignGuidelines, checkers: Checker[]): DesignScanner {
  const scanner = new DesignScanner(guidelines);
  for (const checker of checkers) {
    scanner.registerChecker(checker);
  }
  return scanner;
}
