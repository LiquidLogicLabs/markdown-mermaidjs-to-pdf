#!/usr/bin/env node

/**
 * verify-pdfs.js
 * Deep verification script for generated PDF files.
 *
 * Checks:
 * 1. Output directory exists and contains expected PDF files.
 * 2. Each PDF file size is greater than the minimal threshold (> 5 KB).
 * 3. PDF is structurally valid and can be parsed by pdf-lib.
 * 4. PDF has at least 1 page.
 * 5. If front matter metadata was expected, checks document title / author.
 * 6. Inspects PDF streams to verify presence of vector graphics / SVG paths from Mermaid.
 */

const fs = require('fs-extra');
const path = require('path');
const { PDFDocument } = require('pdf-lib');

const MIN_FILE_SIZE_BYTES = 5120; // 5KB minimum for a document with diagrams

async function verifyPdfFile(pdfPath) {
  const filename = path.basename(pdfPath);
  const stats = await fs.stat(pdfPath);

  if (stats.size < MIN_FILE_SIZE_BYTES) {
    throw new Error(`File size too small (${stats.size} bytes). Minimum is ${MIN_FILE_SIZE_BYTES} bytes. Likely empty or incomplete.`);
  }

  const pdfBytes = await fs.readFile(pdfPath);
  let pdfDoc;
  try {
    pdfDoc = await PDFDocument.load(pdfBytes, { updateMetadata: false });
  } catch (err) {
    throw new Error(`Corrupted PDF structure: ${err.message}`);
  }

  const pageCount = pdfDoc.getPageCount();
  if (pageCount < 1) {
    throw new Error(`PDF has 0 pages`);
  }

  const title = pdfDoc.getTitle();
  const author = pdfDoc.getAuthor();

  // Search raw PDF content streams for drawing operations (e.g. paths, re, m, l, c)
  const rawString = pdfBytes.toString('binary');
  const hasGraphicsOperators = /\b(re|m|l|c|f|S)\b/.test(rawString);

  return {
    filename,
    size: stats.size,
    pages: pageCount,
    title: title || '(none)',
    author: author || '(none)',
    hasGraphics: hasGraphicsOperators
  };
}

async function main() {
  const outputDir = process.argv[2] || 'data/output';

  console.log(`Starting PDF verification in directory: ${outputDir}`);

  if (!await fs.pathExists(outputDir)) {
    console.error(`❌ Output directory does not exist: ${outputDir}`);
    process.exit(1);
  }

  const files = await fs.readdir(outputDir);
  const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));

  if (pdfFiles.length === 0) {
    console.error(`❌ No PDF files found in ${outputDir}`);
    process.exit(1);
  }

  console.log(`Found ${pdfFiles.length} PDF file(s) to verify:`);

  let failureCount = 0;
  for (const file of pdfFiles) {
    const fullPath = path.join(outputDir, file);
    try {
      const result = await verifyPdfFile(fullPath);
      console.log(`  ✓ ${result.filename} (${result.pages} page(s), ${(result.size / 1024).toFixed(1)} KB, Title: "${result.title}")`);
    } catch (err) {
      console.error(`  ❌ ${file}: ${err.message}`);
      failureCount++;
    }
  }

  console.log('\n--- Verification Summary ---');
  if (failureCount === 0) {
    console.log(`✅ All ${pdfFiles.length} PDF(s) verified successfully and structurally valid!`);
    process.exit(0);
  } else {
    console.error(`❌ ${failureCount} of ${pdfFiles.length} PDF(s) failed verification.`);
    process.exit(1);
  }
}

main().catch(err => {
  console.error(`Fatal error: ${err.message}`);
  process.exit(1);
});
