import { createScanner } from './scanner';
import { allCheckers } from './checkers';
import { getGuidelines, listGuidelines } from './guidelines';
import { ScanResult } from './types';

figma.showUI(__html__, {
  width: 360,
  height: 600,
  themeColors: true,
});

figma.ui.onmessage = async (msg) => {
  switch (msg.type) {
    case 'get-guidelines': {
      const guidelines = listGuidelines();
      figma.ui.postMessage({
        type: 'guidelines-list',
        guidelines,
      });
      break;
    }

    case 'scan': {
      const { guidelineId, scanType } = msg;
      
      const guidelines = getGuidelines(guidelineId);
      if (!guidelines) {
        figma.ui.postMessage({
          type: 'scan-error',
          error: `Guidelines "${guidelineId}" not found`,
        });
        return;
      }

      const scanner = createScanner(guidelines, allCheckers);
      
      let result: ScanResult;
      
      if (scanType === 'selection') {
        if (figma.currentPage.selection.length === 0) {
          figma.ui.postMessage({
            type: 'scan-error',
            error: 'Please select at least one element to scan',
          });
          return;
        }
        result = scanner.scan(figma.currentPage.selection);
      } else {
        result = scanner.scan(figma.currentPage);
      }

      figma.ui.postMessage({
        type: 'scan-result',
        result,
      });
      break;
    }

    case 'select-node': {
      const { nodeId } = msg;
      const node = figma.getNodeById(nodeId);
      
      if (node && 'type' in node && node.type !== 'DOCUMENT' && node.type !== 'PAGE') {
        figma.currentPage.selection = [node as SceneNode];
        figma.viewport.scrollAndZoomIntoView([node as SceneNode]);
      }
      break;
    }

    case 'export-report': {
      const { result } = msg as { result: ScanResult };
      
      const reportContent = JSON.stringify(result, null, 2);
      const fileName = `compliance-report-${result.fileName}-${new Date().toISOString().split('T')[0]}.json`;
      
      figma.ui.postMessage({
        type: 'download-report',
        content: reportContent,
        fileName,
      });
      
      figma.notify(`Report ready: ${result.summary.score}% compliance score`);
      break;
    }
  }
};

figma.on('selectionchange', () => {
  const count = figma.currentPage.selection.length;
  if (count > 0) {
    figma.ui.postMessage({
      type: 'selection-changed',
      count,
    });
  }
});
