import { Screenplay } from './types';
import { ElementType } from './types';

// All measurements in points (72pt = 1 inch)
const PAGE_W = 612; // 8.5"
const PAGE_H = 792; // 11"
const MARGIN_TOP = 72; // 1"
const MARGIN_BOTTOM = 72; // 1"
const MARGIN_LEFT = 108; // 1.5"
const MARGIN_RIGHT = 72; // 1"
const CONTENT_RIGHT = PAGE_W - MARGIN_RIGHT; // 540pt = 7.5"
const FONT_SIZE = 12;
const LINE_H = 14.4; // 12pt font @ 6 lines/inch
const USABLE_H = PAGE_H - MARGIN_TOP - MARGIN_BOTTOM; // 648pt
const LINES_PER_PAGE = Math.floor(USABLE_H / LINE_H); // ~45 lines

// Element x positions from left paper edge (in pt)
const X: Record<ElementType, number> = {
  'scene-heading': MARGIN_LEFT,
  'action': MARGIN_LEFT,
  'character': 266, // 3.7"
  'parenthetical': 216, // 3.0"
  'dialogue': 180, // 2.5"
  'transition': MARGIN_LEFT,
  'shot': MARGIN_LEFT,
  'general': MARGIN_LEFT,
};

// Max width for wrapping (in pt)
const MAX_W: Record<ElementType, number> = {
  'scene-heading': CONTENT_RIGHT - MARGIN_LEFT,
  'action': CONTENT_RIGHT - MARGIN_LEFT,
  'character': CONTENT_RIGHT - 266,
  'parenthetical': 432 - 216, // ends at 6.0"
  'dialogue': 432 - 180, // ends at 6.0"
  'transition': CONTENT_RIGHT - MARGIN_LEFT,
  'shot': CONTENT_RIGHT - MARGIN_LEFT,
  'general': CONTENT_RIGHT - MARGIN_LEFT,
};

// Extra blank lines before element type
const SPACE_BEFORE: Record<ElementType, number> = {
  'scene-heading': 2,
  'action': 1,
  'character': 1,
  'parenthetical': 0,
  'dialogue': 0,
  'transition': 1,
  'shot': 1,
  'general': 0,
};

function transformContent(type: ElementType, content: string): string {
  switch (type) {
    case 'scene-heading':
    case 'character':
    case 'transition':
    case 'shot':
      return content.toUpperCase();
    default:
      return content;
  }
}

function isItalic(type: ElementType): boolean {
  return type === 'parenthetical';
}

function isBold(type: ElementType): boolean {
  return type === 'scene-heading';
}

export async function exportToPDF(screenplay: Screenplay): Promise<void> {
  // Dynamic import to avoid SSR issues
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'letter', orientation: 'portrait' });

  let pageNum = 1;
  let y = MARGIN_TOP;

  function newPage() {
    doc.addPage();
    pageNum++;
    y = MARGIN_TOP;
    // Page number top-right (starting from page 2)
    doc.setFont('Courier', 'normal');
    doc.setFontSize(FONT_SIZE);
    doc.text(`${pageNum}.`, CONTENT_RIGHT, MARGIN_TOP - LINE_H, { align: 'right' });
  }

  function checkPageBreak(linesNeeded: number) {
    if (y + linesNeeded * LINE_H > PAGE_H - MARGIN_BOTTOM) {
      newPage();
    }
  }

  function printLines(lines: string[], x: number, fontStyle: string) {
    doc.setFont('Courier', fontStyle);
    doc.setFontSize(FONT_SIZE);
    for (const line of lines) {
      checkPageBreak(1);
      if (fontStyle === 'italic') {
        doc.text(line, x, y);
      } else {
        doc.text(line, x, y);
      }
      y += LINE_H;
    }
  }

  for (const block of screenplay.blocks) {
    if (!block.content.trim()) continue;

    const type = block.type;
    const text = transformContent(type, block.content.trim());
    const x = X[type];
    const maxW = MAX_W[type];
    const fontStyle = isBold(type) ? 'bold' : isItalic(type) ? 'italic' : 'normal';

    // Space before this element
    const spaceBefore = SPACE_BEFORE[type];
    checkPageBreak(spaceBefore + 1);
    y += spaceBefore * LINE_H;

    // Set font to measure text
    doc.setFont('Courier', fontStyle);
    doc.setFontSize(FONT_SIZE);

    if (type === 'transition') {
      // Right-align transitions
      const lines = doc.splitTextToSize(text, maxW) as string[];
      for (const line of lines) {
        checkPageBreak(1);
        doc.text(line, CONTENT_RIGHT, y, { align: 'right' });
        y += LINE_H;
      }
    } else {
      const lines = doc.splitTextToSize(text, maxW) as string[];
      printLines(lines, x, fontStyle);
    }
  }

  const safeTitle = screenplay.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'screenplay';
  doc.save(`${safeTitle}.pdf`);
}
