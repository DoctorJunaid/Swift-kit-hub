import { PDFDocument } from 'pdf-lib';
import fs from 'fs';
import path from 'path';

async function testPdfEngine() {
  console.log("Testing PDF Engine Logic...");

  // Create two dummy PDFs in memory
  const pdf1 = await PDFDocument.create();
  const page1 = pdf1.addPage([500, 500]);
  page1.drawText('Document 1 Page 1', { x: 50, y: 400, size: 30 });
  const pdf1Bytes = await pdf1.save();

  const pdf2 = await PDFDocument.create();
  const page2 = pdf2.addPage([500, 500]);
  page2.drawText('Document 2 Page 1', { x: 50, y: 400, size: 30 });
  const pdf2Bytes = await pdf2.save();

  // Test Merge
  try {
    const mergedPdf = await PDFDocument.create();
    const doc1 = await PDFDocument.load(pdf1Bytes);
    const doc2 = await PDFDocument.load(pdf2Bytes);

    const copied1 = await mergedPdf.copyPages(doc1, doc1.getPageIndices());
    copied1.forEach(p => mergedPdf.addPage(p));

    const copied2 = await mergedPdf.copyPages(doc2, doc2.getPageIndices());
    copied2.forEach(p => mergedPdf.addPage(p));

    const mergedBytes = await mergedPdf.save();
    const finalMergedDoc = await PDFDocument.load(mergedBytes);

    if (finalMergedDoc.getPageCount() !== 2) {
       throw new Error(`Merge failed. Expected 2 pages, got ${finalMergedDoc.getPageCount()}`);
    }
    console.log("✓ PDF Merge logic tested successfully (2 docs -> 1 doc with 2 pages).");
  } catch (e) {
    console.error("Merge test failed:", e);
    process.exit(1);
  }

  // Test Split (split the merged document)
  try {
    const docToSplit = await PDFDocument.load(await PDFDocument.create().then(async d => {
        d.addPage([100,100]);
        d.addPage([100,100]);
        return await d.save();
    }));

    const pageCount = docToSplit.getPageCount();
    let splitPdfs = [];
    for (let i = 0; i < pageCount; i++) {
        const singlePagePdf = await PDFDocument.create();
        const [copiedPage] = await singlePagePdf.copyPages(docToSplit, [i]);
        singlePagePdf.addPage(copiedPage);
        splitPdfs.push(await singlePagePdf.save());
    }

    if (splitPdfs.length !== 2) {
        throw new Error(`Split failed. Expected 2 separate docs, got ${splitPdfs.length}`);
    }
    console.log("✓ PDF Split logic tested successfully (1 doc with 2 pages -> 2 separate docs).");
  } catch (e) {
    console.error("Split test failed:", e);
    process.exit(1);
  }
}

testPdfEngine();
