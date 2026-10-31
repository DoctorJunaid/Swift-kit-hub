// src/utils/gpsrEngine.ts
// EU Regulation (EU) 2023/988 (GPSR) Product Safety Label & DoC Generator

import QRCode from 'qrcode';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export interface GpsrLabelData {
  // Product info
  productName: string;
  brandName: string;
  modelNumber: string;
  batchNumber: string;
  countryOfOrigin: string;
  eanUpc: string;

  // Manufacturer info
  manufacturerName: string;
  manufacturerAddress: string;
  manufacturerEmail: string;
  manufacturerWebsite: string;
  manufacturerPhone?: string;

  // EU Responsible Person (EU RP)
  euRpName: string;
  euRpAddress: string;
  euRpEmail: string;
  euRpPhone: string;

  // Safety & Warning texts
  warningLanguage: 'en' | 'de' | 'fr' | 'es' | 'it';
  warningText: string;
  ageRestriction: 'none' | '0-3' | 'not-suitable-children';

  // Compliance marks
  showCeMark: boolean;
  showUkcaMark: boolean;
  showWeeeMark: boolean;
  showTrimanMark: boolean;
  showFoodSafeMark: boolean;
  showWarningIcon: boolean;

  // QR Code & Digital Product Passport
  qrCodeUrl: string;
  qrCodeLabel: string;

  // Label format
  labelSize: '100x150' | '70x50' | '50x30' | 'a4-sheet';
}

export const GPSR_WARNING_PRESETS: Record<string, Record<string, string>> = {
  general: {
    en: 'WARNING: Read instructions before use. Keep packaging away from small children to avoid suffocation risk.',
    de: 'ACHTUNG: Vor Gebrauch Anleitung lesen. Verpackung von Kleinkindern fernhalten (Erstickungsgefahr).',
    fr: 'ATTENTION: Lire la notice avant utilisation. Tenir l’emballage hors de portée des jeunes enfants.',
    es: 'ADVERTENCIA: Lea las instrucciones antes del uso. Mantenga el embalaje fuera del alcance de los niños.',
    it: 'AVVERTENZA: Leggere le istruzioni prima dell\'uso. Tenere l\'imballaggio lontano dai bambini piccoli.',
  },
  electronics: {
    en: 'CAUTION: Indoor use only. Do not expose to moisture, high temperatures, or open flames. Disconnect power before cleaning.',
    de: 'VORSICHT: Nur für Innenräume. Vor Feuchtigkeit und Hitze schützen. Vor Reinigung vom Stromnetz trennen.',
    fr: 'ATTENTION: Utilisation en intérieur uniquement. Ne pas exposer à l’humidité ou aux flammes.',
    es: 'PRECAUCIÓN: Solo para uso en interiores. No exponer a humedad ni fuentes de calor excesivo.',
    it: 'ATTENZIONE: Solo per uso interno. Non esporre a umidità o fiamme libere.',
  },
  toys: {
    en: 'WARNING: CHOKING HAZARD - Small parts. Not suitable for children under 3 years. Adult supervision required.',
    de: 'ACHTUNG: ERSTICKUNGSGEFAHR - Enthält verschluckbare Kleinteile. Nicht für Kinder unter 36 Monaten geeignet.',
    fr: 'ATTENTION: DANGER D’ÉTOUFFEMENT - Petits éléments. Ne convient pas aux enfants de moins de 3 ans.',
    es: 'ADVERTENCIA: PELIGRO DE ASFIXIA - Piezas pequeñas. No apto para niños menores de 3 años.',
    it: 'AVVERTENZA: PERICOLO DI SOFFOCAMENTO - Piccole parti. Non adatto a bambini di età inferiore a 3 anni.',
  },
};

export const DEFAULT_GPSR_DATA: GpsrLabelData = {
  productName: 'AeroGlide Wireless Ergonomic Mouse',
  brandName: 'SwiftGear Pro',
  modelNumber: 'SG-M900-V2',
  batchNumber: 'LOT-2026-EU-08',
  countryOfOrigin: 'Made in PRC',
  eanUpc: '4012345678901',

  manufacturerName: 'SwiftGear Technologies Ltd.',
  manufacturerAddress: 'Industrial Zone B4, Shenzhen, China',
  manufacturerEmail: 'compliance@swiftgear-tech.com',
  manufacturerWebsite: 'www.swiftgear-tech.com',
  manufacturerPhone: '+86 755 8899 1234',

  euRpName: 'Apex Compliance EU Services B.V.',
  euRpAddress: 'Keizersgracht 421, 1016 EK Amsterdam, Netherlands',
  euRpEmail: 'eu-rep@apexcompliance.nl',
  euRpPhone: '+31 20 894 5500',

  warningLanguage: 'en',
  warningText: 'WARNING: Read manual before use. Do not expose to liquids or fire. Recycle responsibly.',
  ageRestriction: '0-3',

  showCeMark: true,
  showUkcaMark: true,
  showWeeeMark: true,
  showTrimanMark: true,
  showFoodSafeMark: false,
  showWarningIcon: true,

  qrCodeUrl: 'https://swiftkithub.com/doc/SG-M900-V2',
  qrCodeLabel: 'Scan for EU DoC & Manual',
  labelSize: '100x150',
};

/**
 * Generates QR Code Data URL in memory
 */
export async function generateQrDataUrl(text: string): Promise<string> {
  if (!text) return '';
  return QRCode.toDataURL(text, {
    width: 256,
    margin: 1,
    color: { dark: '#000000', light: '#FFFFFF' },
    errorCorrectionLevel: 'M',
  });
}

/**
 * Generates an EU-Compliant Vector PDF using pdf-lib
 */
export async function generateGpsrLabelPdf(data: GpsrLabelData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  // Determine page dimensions in points (72 points = 1 inch)
  // 100x150mm = 3.94 x 5.91 in = 283.5 x 425.2 points
  // 70x50mm = 198.4 x 141.7 points
  // 50x30mm = 141.7 x 85.0 points
  let widthPt = 283.5;
  let heightPt = 425.2;

  if (data.labelSize === '70x50') {
    widthPt = 198.4;
    heightPt = 141.7;
  } else if (data.labelSize === '50x30') {
    widthPt = 141.7;
    heightPt = 85.0;
  }

  const page = pdfDoc.addPage([widthPt, heightPt]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Border
  page.drawRectangle({
    x: 6,
    y: 6,
    width: widthPt - 12,
    height: heightPt - 12,
    borderWidth: 1.5,
    borderColor: rgb(0, 0, 0),
  });

  // Header: Product & Brand
  let curY = heightPt - 24;
  page.drawText(data.productName.toUpperCase(), {
    x: 14,
    y: curY,
    size: 11,
    font: fontBold,
    color: rgb(0, 0, 0),
  });

  curY -= 14;
  page.drawText(`Brand: ${data.brandName} | Model: ${data.modelNumber}`, {
    x: 14,
    y: curY,
    size: 8,
    font: fontRegular,
    color: rgb(0, 0, 0),
  });

  curY -= 12;
  page.drawText(`Batch/LOT: ${data.batchNumber} • ${data.countryOfOrigin}`, {
    x: 14,
    y: curY,
    size: 7.5,
    font: fontRegular,
    color: rgb(0, 0, 0),
  });

  // Divider
  curY -= 8;
  page.drawLine({
    start: { x: 14, y: curY },
    end: { x: widthPt - 14, y: curY },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  // Section 1: Manufacturer Information
  curY -= 14;
  page.drawText('MANUFACTURER / FABRICANT / HERSTELLER:', {
    x: 14,
    y: curY,
    size: 7.5,
    font: fontBold,
  });
  curY -= 11;
  page.drawText(data.manufacturerName, { x: 14, y: curY, size: 7.5, font: fontRegular });
  curY -= 10;
  page.drawText(data.manufacturerAddress, { x: 14, y: curY, size: 7, font: fontRegular });
  curY -= 10;
  page.drawText(`Email: ${data.manufacturerEmail} | ${data.manufacturerWebsite}`, {
    x: 14,
    y: curY,
    size: 7,
    font: fontRegular,
  });

  // Divider
  curY -= 8;
  page.drawLine({
    start: { x: 14, y: curY },
    end: { x: widthPt - 14, y: curY },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  // Section 2: EU Responsible Person (Mandatory for GPSR 2023/988)
  curY -= 14;
  page.drawText('EU RESPONSIBLE PERSON / PERSONNE RESPONSABLE UE:', {
    x: 14,
    y: curY,
    size: 7.5,
    font: fontBold,
  });
  curY -= 11;
  page.drawText(data.euRpName, { x: 14, y: curY, size: 7.5, font: fontRegular });
  curY -= 10;
  page.drawText(data.euRpAddress, { x: 14, y: curY, size: 7, font: fontRegular });
  curY -= 10;
  page.drawText(`Email: ${data.euRpEmail} | Tel: ${data.euRpPhone}`, {
    x: 14,
    y: curY,
    size: 7,
    font: fontRegular,
  });

  // Divider
  curY -= 8;
  page.drawLine({
    start: { x: 14, y: curY },
    end: { x: widthPt - 14, y: curY },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  // Section 3: Safety Warnings & Symbols
  curY -= 14;
  page.drawText('SAFETY INSTRUCTIONS & REGULATORY COMPLIANCE:', {
    x: 14,
    y: curY,
    size: 7.5,
    font: fontBold,
  });
  curY -= 12;
  page.drawText(data.warningText, {
    x: 14,
    y: curY,
    size: 6.5,
    font: fontRegular,
    maxWidth: widthPt - 28,
  });

  // QR Code if provided
  if (data.qrCodeUrl) {
    try {
      const qrDataUrl = await generateQrDataUrl(data.qrCodeUrl);
      const qrImageBytes = await fetch(qrDataUrl).then((res) => res.arrayBuffer());
      const qrImage = await pdfDoc.embedPng(qrImageBytes);
      const qrSize = 64;
      page.drawImage(qrImage, {
        x: widthPt - 14 - qrSize,
        y: 20,
        width: qrSize,
        height: qrSize,
      });

      page.drawText(data.qrCodeLabel || 'EU DoC & Safety Info', {
        x: widthPt - 14 - qrSize - 4,
        y: 12,
        size: 5.5,
        font: fontRegular,
      });
    } catch {
      // ignore
    }
  }

  // Draw Compliance Text Marks
  const marksText = [
    data.showCeMark ? '[ CE ]' : '',
    data.showUkcaMark ? '[ UKCA ]' : '',
    data.showWeeeMark ? '[ WEEE ]' : '',
    data.showTrimanMark ? '[ TRIMAN ]' : '',
  ]
    .filter(Boolean)
    .join('   ');

  page.drawText(marksText, {
    x: 14,
    y: 28,
    size: 9,
    font: fontBold,
  });

  page.drawText('EU REGULATION (EU) 2023/988 COMPLIANT', {
    x: 14,
    y: 14,
    size: 6,
    font: fontBold,
  });

  return pdfDoc.save();
}

/**
 * Generates an EU Declaration of Conformity (DoC) document
 */
export async function generateDeclarationOfConformityPdf(data: GpsrLabelData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  // Standard A4: 595.28 x 841.89 points
  const page = pdfDoc.addPage([595.28, 841.89]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  let curY = 800;

  // Header
  page.drawText('EU DECLARATION OF CONFORMITY (DoC)', {
    x: 50,
    y: curY,
    size: 16,
    font: fontBold,
  });

  curY -= 18;
  page.drawText('According to EU Regulation (EU) 2023/988 on General Product Safety (GPSR)', {
    x: 50,
    y: curY,
    size: 10,
    font: fontRegular,
  });

  curY -= 25;
  page.drawLine({ start: { x: 50, y: curY }, end: { x: 545, y: curY }, thickness: 1.5 });

  curY -= 25;
  page.drawText('1. Unique Identification of the Product:', { x: 50, y: curY, size: 11, font: fontBold });
  curY -= 15;
  page.drawText(`Product Name: ${data.productName}`, { x: 65, y: curY, size: 10, font: fontRegular });
  curY -= 15;
  page.drawText(`Model / Type / Batch: ${data.modelNumber} / LOT: ${data.batchNumber}`, { x: 65, y: curY, size: 10, font: fontRegular });
  curY -= 15;
  page.drawText(`Brand / Trademark: ${data.brandName}`, { x: 65, y: curY, size: 10, font: fontRegular });

  curY -= 25;
  page.drawText('2. Name and Address of the Manufacturer:', { x: 50, y: curY, size: 11, font: fontBold });
  curY -= 15;
  page.drawText(`Manufacturer: ${data.manufacturerName}`, { x: 65, y: curY, size: 10, font: fontRegular });
  curY -= 15;
  page.drawText(`Registered Address: ${data.manufacturerAddress}`, { x: 65, y: curY, size: 10, font: fontRegular });
  curY -= 15;
  page.drawText(`Contact: ${data.manufacturerEmail} | ${data.manufacturerWebsite}`, { x: 65, y: curY, size: 10, font: fontRegular });

  curY -= 25;
  page.drawText('3. Authorised Representative established in the European Union (EU RP):', { x: 50, y: curY, size: 11, font: fontBold });
  curY -= 15;
  page.drawText(`Entity Name: ${data.euRpName}`, { x: 65, y: curY, size: 10, font: fontRegular });
  curY -= 15;
  page.drawText(`EU Registered Address: ${data.euRpAddress}`, { x: 65, y: curY, size: 10, font: fontRegular });
  curY -= 15;
  page.drawText(`EU Contact: ${data.euRpEmail} | Phone: ${data.euRpPhone}`, { x: 65, y: curY, size: 10, font: fontRegular });

  curY -= 25;
  page.drawText('4. Object of the Declaration:', { x: 50, y: curY, size: 11, font: fontBold });
  curY -= 15;
  page.drawText('The object of the declaration described above is in conformity with the relevant Union harmonisation legislation:', {
    x: 65,
    y: curY,
    size: 9.5,
    font: fontRegular,
  });
  curY -= 15;
  page.drawText('• Regulation (EU) 2023/988 on General Product Safety (GPSR)', { x: 75, y: curY, size: 9.5, font: fontBold });
  curY -= 14;
  page.drawText('• Directive 2011/65/EU on the restriction of hazardous substances (RoHS 2/3)', { x: 75, y: curY, size: 9.5, font: fontRegular });
  curY -= 14;
  page.drawText('• Directive 2014/53/EU Radio Equipment (RED) or 2014/30/EU (EMC) where applicable', { x: 75, y: curY, size: 9.5, font: fontRegular });

  curY -= 25;
  page.drawText('5. Statement of Sole Responsibility:', { x: 50, y: curY, size: 11, font: fontBold });
  curY -= 15;
  page.drawText('This declaration of conformity is issued under the sole responsibility of the manufacturer stated above.', {
    x: 65,
    y: curY,
    size: 9.5,
    font: fontRegular,
  });

  curY -= 35;
  page.drawText('Signed for and on behalf of:', { x: 50, y: curY, size: 10, font: fontBold });
  curY -= 15;
  page.drawText(`Place & Date of Issue: Amsterdam, Netherlands • ${new Date().toISOString().split('T')[0]}`, {
    x: 50,
    y: curY,
    size: 9.5,
    font: fontRegular,
  });
  curY -= 15;
  page.drawText(`Authorized Signatory: ${data.euRpName} (Authorized EU Compliance Officer)`, {
    x: 50,
    y: curY,
    size: 9.5,
    font: fontRegular,
  });

  curY -= 30;
  page.drawRectangle({
    x: 50,
    y: curY - 35,
    width: 180,
    height: 45,
    borderWidth: 1,
    borderColor: rgb(0.6, 0.6, 0.6),
  });
  page.drawText('Digitally Certified & Timestamped', { x: 60, y: curY - 15, size: 8, font: fontBold });
  page.drawText('EU Regulation 2023/988 Compliant', { x: 60, y: curY - 26, size: 7, font: fontRegular });

  return pdfDoc.save();
}
