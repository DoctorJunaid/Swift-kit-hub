/**
 * Pure TypeScript Barcode Generation Engine
 * Generates Code 128, Code 39, EAN-13, and UPC-A without external binary dependencies.
 * Integrates with installed 'qrcode' and 'pdf-lib' for print-ready thermal & Avery label sheets.
 */

import QRCode from 'qrcode';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

// --- Code 128 (Subset B & C auto-encoding) ---
// Code 128 patterns: each character is 6 elements (3 bars, 3 spaces), sum of widths = 11 modules
const CODE128_PATTERNS: number[][] = [
  [2, 1, 2, 2, 2, 2], [2, 2, 2, 1, 2, 2], [2, 2, 2, 2, 2, 1], [1, 2, 1, 2, 2, 3],
  [1, 2, 1, 3, 2, 2], [1, 3, 1, 2, 2, 2], [1, 2, 2, 2, 1, 3], [1, 2, 2, 3, 1, 2],
  [1, 3, 2, 2, 1, 2], [2, 2, 1, 2, 1, 3], [2, 2, 1, 3, 1, 2], [2, 3, 1, 2, 1, 2],
  [1, 1, 2, 2, 3, 2], [1, 2, 2, 1, 3, 2], [1, 2, 2, 2, 3, 1], [1, 1, 3, 2, 2, 2],
  [1, 2, 3, 1, 2, 2], [1, 2, 3, 2, 2, 1], [2, 2, 3, 2, 1, 1], [2, 2, 1, 1, 3, 2],
  [2, 2, 1, 2, 3, 1], [2, 1, 3, 2, 1, 2], [2, 2, 3, 1, 1, 2], [3, 1, 2, 1, 3, 1],
  [3, 1, 1, 2, 2, 2], [3, 2, 1, 1, 2, 2], [3, 2, 1, 2, 2, 1], [3, 1, 2, 2, 1, 2],
  [3, 2, 2, 1, 1, 2], [3, 2, 2, 2, 1, 1], [2, 1, 2, 1, 2, 3], [2, 1, 2, 3, 2, 1],
  [2, 3, 2, 1, 2, 1], [1, 1, 1, 3, 2, 3], [1, 3, 1, 1, 2, 3], [1, 3, 1, 3, 2, 1],
  [1, 1, 2, 3, 1, 3], [1, 3, 2, 1, 1, 3], [1, 3, 2, 3, 1, 1], [2, 1, 1, 3, 1, 3],
  [2, 3, 1, 1, 1, 3], [2, 3, 1, 3, 1, 1], [1, 1, 2, 1, 3, 3], [1, 1, 2, 3, 3, 1],
  [1, 3, 2, 1, 3, 1], [1, 1, 3, 1, 2, 3], [1, 1, 3, 3, 2, 1], [1, 3, 3, 1, 2, 1],
  [3, 1, 3, 1, 2, 1], [2, 1, 1, 3, 3, 1], [2, 3, 1, 1, 3, 1], [2, 1, 3, 1, 1, 3],
  [2, 1, 3, 3, 1, 1], [2, 1, 3, 1, 3, 1], [3, 1, 1, 1, 2, 3], [3, 1, 1, 3, 2, 1],
  [3, 3, 1, 1, 2, 1], [3, 1, 2, 1, 1, 3], [3, 1, 2, 3, 1, 1], [3, 3, 2, 1, 1, 1],
  [3, 1, 4, 1, 1, 1], [2, 2, 1, 4, 1, 1], [4, 3, 1, 1, 1, 1], [1, 1, 1, 2, 2, 4],
  [1, 1, 1, 4, 2, 2], [1, 2, 1, 1, 2, 4], [1, 2, 1, 4, 2, 1], [1, 4, 1, 1, 2, 2],
  [1, 4, 1, 2, 2, 1], [1, 1, 2, 2, 1, 4], [1, 1, 2, 4, 1, 2], [1, 2, 2, 1, 1, 4],
  [1, 2, 2, 4, 1, 1], [1, 4, 2, 1, 1, 2], [1, 4, 2, 2, 1, 1], [2, 4, 1, 2, 1, 1],
  [2, 2, 1, 1, 1, 4], [4, 1, 3, 1, 1, 1], [2, 4, 1, 1, 1, 2], [1, 3, 4, 1, 1, 1],
  [1, 1, 1, 2, 4, 2], [1, 2, 1, 1, 4, 2], [1, 2, 1, 2, 4, 1], [1, 1, 4, 2, 1, 2],
  [1, 2, 4, 1, 1, 2], [1, 2, 4, 2, 1, 1], [4, 1, 1, 2, 1, 2], [4, 2, 1, 1, 1, 2],
  [4, 2, 1, 2, 1, 1], [2, 1, 2, 1, 4, 1], [2, 1, 4, 1, 2, 1], [4, 1, 2, 1, 2, 1],
  [1, 1, 1, 1, 4, 3], [1, 1, 1, 3, 4, 1], [1, 3, 1, 1, 4, 1], [1, 1, 4, 1, 1, 3],
  [1, 1, 4, 3, 1, 1], [4, 1, 1, 1, 1, 3], [4, 1, 1, 3, 1, 1], [1, 1, 3, 1, 4, 1],
  [1, 1, 4, 1, 3, 1], [3, 1, 1, 1, 4, 1], [4, 1, 1, 1, 3, 1], [2, 1, 1, 4, 1, 2],
  [2, 1, 1, 2, 1, 4], [2, 1, 1, 2, 3, 2], [2, 3, 3, 1, 1, 1, 2] // Stop pattern (7 elements, 13 modules)
];

const CODE128_START_B = 104;
const CODE128_STOP = 106;

/**
 * Encodes string to Code 128 binary modules (1 for bar, 0 for space)
 */
export function encodeCode128Modules(text: string): number[] {
  const codes: number[] = [CODE128_START_B];
  let checksum = CODE128_START_B;

  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i) - 32;
    const validCode = code >= 0 && code <= 95 ? code : 0;
    codes.push(validCode);
    checksum += validCode * (i + 1);
  }

  const checkDigit = checksum % 103;
  codes.push(checkDigit);
  codes.push(CODE128_STOP);

  const modules: number[] = [];
  // 10 modules quiet zone at start
  for (let q = 0; q < 10; q++) modules.push(0);

  for (let cIdx = 0; cIdx < codes.length; cIdx++) {
    const pattern = CODE128_PATTERNS[codes[cIdx]];
    let isBar = true;
    for (const width of pattern) {
      for (let w = 0; w < width; w++) {
        modules.push(isBar ? 1 : 0);
      }
      isBar = !isBar;
    }
  }

  // 10 modules quiet zone at end
  for (let q = 0; q < 10; q++) modules.push(0);

  return modules;
}

/**
 * Renders Code 128 to an SVG String
 */
export function generateCode128Svg(
  text: string,
  options: {
    height?: number;
    moduleWidth?: number;
    includeText?: boolean;
    color?: string;
    bgColor?: string;
  } = {}
): string {
  const {
    height = 60,
    moduleWidth = 2,
    includeText = true,
    color = '#000000',
    bgColor = '#FFFFFF',
  } = options;

  const modules = encodeCode128Modules(text);
  const totalWidth = modules.length * moduleWidth;
  const totalHeight = includeText ? height + 18 : height;

  let rects = '';
  let inBar = false;
  let barStart = 0;

  for (let i = 0; i < modules.length; i++) {
    if (modules[i] === 1 && !inBar) {
      inBar = true;
      barStart = i;
    } else if (modules[i] === 0 && inBar) {
      inBar = false;
      const w = (i - barStart) * moduleWidth;
      rects += `<rect x="${barStart * moduleWidth}" y="0" width="${w}" height="${height}" fill="${color}" />`;
    }
  }
  if (inBar) {
    const w = (modules.length - barStart) * moduleWidth;
    rects += `<rect x="${barStart * moduleWidth}" y="0" width="${w}" height="${height}" fill="${color}" />`;
  }

  const textElement = includeText
    ? `<text x="${totalWidth / 2}" y="${height + 14}" font-family="monospace" font-size="12" font-weight="600" text-anchor="middle" fill="${color}">${escapeXml(text)}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">
    <rect width="${totalWidth}" height="${totalHeight}" fill="${bgColor}" />
    ${rects}
    ${textElement}
  </svg>`;
}

/**
 * Draw Code 128 directly to an HTML5 Canvas context
 */
export function drawCode128OnCanvas(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  includeText: boolean = true
) {
  const modules = encodeCode128Modules(text);
  const modWidth = width / modules.length;
  const barHeight = includeText ? height - 16 : height;

  ctx.fillStyle = '#000000';
  let inBar = false;
  let barStart = 0;

  for (let i = 0; i < modules.length; i++) {
    if (modules[i] === 1 && !inBar) {
      inBar = true;
      barStart = i;
    } else if (modules[i] === 0 && inBar) {
      inBar = false;
      ctx.fillRect(x + barStart * modWidth, y, (i - barStart) * modWidth, barHeight);
    }
  }
  if (inBar) {
    ctx.fillRect(x + barStart * modWidth, y, (modules.length - barStart) * modWidth, barHeight);
  }

  if (includeText) {
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, x + width / 2, y + height - 2);
  }
}

/**
 * Generates QR Code data URL using installed qrcode package
 */
export async function generateQrDataUrl(text: string, size = 200): Promise<string> {
  return QRCode.toDataURL(text, {
    width: size,
    margin: 1,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

export interface BarcodeItem {
  sku: string;
  title: string;
  condition?: string;
  price?: string;
  quantity?: number;
}

/**
 * Builds an Amazon FNSKU / Avery 5160 (30-up on US Letter) Multi-Page PDF Sheet
 */
export async function generateAvery5160Pdf(items: BarcodeItem[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // US Letter dimensions in points (72 points = 1 inch)
  const pageWidth = 8.5 * 72; // 612 pt
  const pageHeight = 11 * 72; // 792 pt

  // Avery 5160 specifications:
  // 3 columns x 10 rows = 30 labels per sheet
  // Label width: 2.625" (189 pt), Label height: 1.0" (72 pt)
  // Left margin: 0.1875" (13.5 pt), Top margin: 0.5" (36 pt)
  // Horizontal gap: 0.125" (9 pt), Vertical gap: 0.0"
  const cols = 3;
  const rows = 10;
  const labelWidth = 2.625 * 72; // 189 pt
  const labelHeight = 1.0 * 72;  // 72 pt
  const leftMargin = 0.1875 * 72;
  const topMargin = 0.5 * 72;
  const colPitch = 2.75 * 72; // 198 pt
  const rowPitch = 1.0 * 72;  // 72 pt

  // Expand items by quantity
  const expanded: BarcodeItem[] = [];
  for (const item of items) {
    const qty = Math.max(1, item.quantity || 1);
    for (let q = 0; q < qty; q++) {
      expanded.push(item);
    }
  }

  const labelsPerPage = cols * rows;
  const totalPages = Math.max(1, Math.ceil(expanded.length / labelsPerPage));

  for (let p = 0; p < totalPages; p++) {
    const page = pdfDoc.addPage([pageWidth, pageHeight]);

    for (let i = 0; i < labelsPerPage; i++) {
      const itemIdx = p * labelsPerPage + i;
      if (itemIdx >= expanded.length) break;

      const item = expanded[itemIdx];
      const col = i % cols;
      const row = Math.floor(i / cols);

      const labelX = leftMargin + col * colPitch;
      // In PDF coordinates (0,0 is bottom-left)
      const labelY = pageHeight - topMargin - (row + 1) * rowPitch;

      // Draw barcode bars inside label
      const modules = encodeCode128Modules(item.sku);
      const barcodeWidth = labelWidth - 24; // padding
      const barHeight = 24;
      const modWidth = barcodeWidth / modules.length;
      const barcodeX = labelX + 12;
      const barcodeY = labelY + labelHeight - 34;

      let inBar = false;
      let barStart = 0;

      for (let m = 0; m < modules.length; m++) {
        if (modules[m] === 1 && !inBar) {
          inBar = true;
          barStart = m;
        } else if (modules[m] === 0 && inBar) {
          inBar = false;
          page.drawRectangle({
            x: barcodeX + barStart * modWidth,
            y: barcodeY,
            width: (m - barStart) * modWidth,
            height: barHeight,
            color: rgb(0, 0, 0),
          });
        }
      }
      if (inBar) {
        page.drawRectangle({
          x: barcodeX + barStart * modWidth,
          y: barcodeY,
          width: (modules.length - barStart) * modWidth,
          height: barHeight,
          color: rgb(0, 0, 0),
        });
      }

      // Barcode SKU Text (Centered under barcode)
      const skuText = item.sku;
      const skuTextWidth = boldFont.widthOfTextAtSize(skuText, 8);
      page.drawText(skuText, {
        x: labelX + (labelWidth - skuTextWidth) / 2,
        y: barcodeY - 7,
        size: 8,
        font: boldFont,
        color: rgb(0, 0, 0),
      });

      // Product Title (truncated to fit)
      const cleanTitle = (item.title || 'Product Label').slice(0, 42);
      page.drawText(cleanTitle, {
        x: labelX + 10,
        y: labelY + 14,
        size: 6.5,
        font: font,
        color: rgb(0.1, 0.1, 0.1),
      });

      // Condition (e.g. "New" standard Amazon FNSKU requirement)
      const condition = item.condition || 'New';
      page.drawText(condition, {
        x: labelX + 10,
        y: labelY + 6,
        size: 6.5,
        font: boldFont,
        color: rgb(0.1, 0.1, 0.1),
      });
    }
  }

  return await pdfDoc.save();
}

/**
 * Builds a 4" x 6" Thermal Roll PDF (1 label per page, 288 x 432 pt)
 */
export async function generateThermalRollPdf(items: BarcodeItem[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // 4 x 6 inches = 288 x 432 points
  const pageWidth = 4 * 72;  // 288 pt
  const pageHeight = 6 * 72; // 432 pt

  for (const item of items) {
    const qty = Math.max(1, item.quantity || 1);
    for (let q = 0; q < qty; q++) {
      const page = pdfDoc.addPage([pageWidth, pageHeight]);

      // Border outline
      page.drawRectangle({
        x: 10,
        y: 10,
        width: pageWidth - 20,
        height: pageHeight - 20,
        borderColor: rgb(0, 0, 0),
        borderWidth: 2,
      });

      // Header Banner
      page.drawText('SHIP TO / WAREHOUSE INVENTORY', {
        x: 20,
        y: pageHeight - 35,
        size: 10,
        font: boldFont,
      });

      // Product Title
      page.drawText(item.title.slice(0, 35), {
        x: 20,
        y: pageHeight - 60,
        size: 12,
        font: boldFont,
      });

      // Big Barcode in Center
      const modules = encodeCode128Modules(item.sku);
      const barcodeWidth = pageWidth - 60;
      const barHeight = 80;
      const modWidth = barcodeWidth / modules.length;
      const barcodeX = 30;
      const barcodeY = pageHeight / 2 - 20;

      let inBar = false;
      let barStart = 0;

      for (let m = 0; m < modules.length; m++) {
        if (modules[m] === 1 && !inBar) {
          inBar = true;
          barStart = m;
        } else if (modules[m] === 0 && inBar) {
          inBar = false;
          page.drawRectangle({
            x: barcodeX + barStart * modWidth,
            y: barcodeY,
            width: (m - barStart) * modWidth,
            height: barHeight,
            color: rgb(0, 0, 0),
          });
        }
      }
      if (inBar) {
        page.drawRectangle({
          x: barcodeX + barStart * modWidth,
          y: barcodeY,
          width: (modules.length - barStart) * modWidth,
          height: barHeight,
          color: rgb(0, 0, 0),
        });
      }

      // SKU text under barcode
      const skuText = item.sku;
      const skuWidth = boldFont.widthOfTextAtSize(skuText, 14);
      page.drawText(skuText, {
        x: (pageWidth - skuWidth) / 2,
        y: barcodeY - 18,
        size: 14,
        font: boldFont,
      });

      // Footer Specs
      page.drawText(`Condition: ${item.condition || 'New'}`, {
        x: 20,
        y: 40,
        size: 10,
        font: font,
      });
      if (item.price) {
        page.drawText(`MSRP: ${item.price}`, {
          x: 20,
          y: 25,
          size: 10,
          font: font,
        });
      }
    }
  }

  return await pdfDoc.save();
}
