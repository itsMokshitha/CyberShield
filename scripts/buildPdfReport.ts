import fs from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import { REPORT_PAGES_PART_1 } from './reportPagesPart1';
import { REPORT_PAGES_PART_2 } from './reportPagesPart2';
import type { ContentBlock, ReportPage } from './reportTypes';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'reports');
const OUT_FILE = path.join(OUT_DIR, 'CyberShield_AI_Project_Report_50_Pages.pdf');

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN_X = 18;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_Y = 23;
const MAX_Y = 278;

const NAVY: [number, number, number] = [15, 23, 42];
const SKY: [number, number, number] = [2, 132, 199];
const SLATE_700: [number, number, number] = [51, 65, 85];
const SLATE_500: [number, number, number] = [100, 116, 139];
const SLATE_200: [number, number, number] = [226, 232, 240];
const SLATE_50: [number, number, number] = [248, 250, 252];
const EMERALD: [number, number, number] = [5, 150, 105];

function sanitizeText(str: string): string {
  return str
    .replace(/\u2014/g, ' - ')
    .replace(/\u2013/g, '-')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2022/g, '*')
    .replace(/\u00B7/g, '|')
    .replace(/\u2192/g, '->')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=');
}

function getImageDimensions(buf: Buffer, ext: string): { width: number; height: number } {
  if (ext === '.png' && buf.length > 24) {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width > 0 && height > 0) return { width, height };
  }
  if ((ext === '.jpg' || ext === '.jpeg') && buf.length > 4) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) {
        i += 1;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        const height = buf.readUInt16BE(i + 5);
        const width = buf.readUInt16BE(i + 7);
        if (width > 0 && height > 0) return { width, height };
      }
      const segLen = buf.readUInt16BE(i + 2);
      if (segLen < 2) break;
      i += 2 + segLen;
    }
  }
  return { width: 16, height: 9 };
}

function renderCoverPage(doc: jsPDF) {
  // Full navy top hero band
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 138, 'F');
  doc.setFillColor(...SKY);
  doc.rect(0, 138, PAGE_W, 3.5, 'F');

  // Subtle decorative grid lines on cover header
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.3);
  for (let x = 20; x < PAGE_W; x += 25) {
    doc.line(x, 0, x, 138);
  }

  // Academic classification label
  doc.setFont('NotoSans', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(56, 189, 248);
  doc.text('END-SEMESTER CAPSTONE PROJECT REPORT  |  COMPUTER SCIENCE & CYBERSECURITY', MARGIN_X, 26);

  // Shield emblem badge
  doc.setFillColor(...SKY);
  doc.roundedRect(MARGIN_X, 38, 16, 16, 3, 3, 'F');
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.9);
  doc.line(MARGIN_X + 8, 41.5, MARGIN_X + 12.2, 43.3);
  doc.line(MARGIN_X + 12.2, 43.3, MARGIN_X + 12.2, 47.2);
  doc.line(MARGIN_X + 12.2, 47.2, MARGIN_X + 8, 50.8);
  doc.line(MARGIN_X + 8, 50.8, MARGIN_X + 3.8, 47.2);
  doc.line(MARGIN_X + 3.8, 47.2, MARGIN_X + 3.8, 43.3);
  doc.line(MARGIN_X + 3.8, 43.3, MARGIN_X + 8, 41.5);

  doc.setFont('NotoSans', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(248, 250, 252);
  doc.text('CYBERSHIELD AI', MARGIN_X + 21, 49);

  // Main Title
  doc.setFont('NotoSans', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(
    'CyberShield AI: Intelligent Phishing Detection & Cyber Threat Awareness Platform',
    CONTENT_W
  );
  doc.text(titleLines, MARGIN_X, 72);

  // Subtitle
  doc.setFont('NotoSans', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(203, 213, 225);
  const subLines = doc.splitTextToSize(
    'A Full-Stack Privacy-First Web Security Platform Integrating 12 Multi-Vector Threat Detection, Passive Infrastructure Auditing, SSRF-Hardened REST APIs, Zero-Knowledge k-Anonymity Checks, and Interactive Cyber Awareness Labs',
    CONTENT_W
  );
  doc.text(subLines, MARGIN_X, 102);

  // White body section with highlights
  let y = 152;
  doc.setFont('NotoSans', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...NAVY);
  doc.text('PROJECT SPECIFICATION SUMMARY', MARGIN_X, y);
  y += 5.5;

  const metrics: Array<[string, string]> = [
    ['Platform Domain', 'Cybersecurity, Phishing Detection, Email/File Forensics & Awareness'],
    ['Core Architecture', 'React 19 + TypeScript + Tailwind CSS v4 + Express 4 + Firebase Firestore'],
    ['Security Modules', '12 Integrated Tools (Core Scanners, Passive Intelligence, Training Labs)'],
    ['Privacy & Hardening', 'Local-Only Passwords/Files, HIBP k-Anonymity, SSRF Defense, Owner RBAC'],
    ['Empirical Results', '96.8% Detection Accuracy | 2.1% False Positives | <5 ms Local Latency'],
  ];

  for (const [k, v] of metrics) {
    doc.setFillColor(...SLATE_50);
    doc.setDrawColor(...SLATE_200);
    doc.roundedRect(MARGIN_X, y, CONTENT_W, 11, 1.5, 1.5, 'FD');
    doc.setFont('NotoSans', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...SKY);
    doc.text(k, MARGIN_X + 4, y + 6.9);
    doc.setFont('NotoSans', 'normal');
    doc.setTextColor(...NAVY);
    doc.text(v, MARGIN_X + 46, y + 6.9);
    y += 12.8;
  }

  // Academic Submission Block
  y += 6;
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(0.5);
  doc.roundedRect(MARGIN_X, y, CONTENT_W, 43, 2, 2, 'S');
  doc.setFont('NotoSans', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...NAVY);
  doc.text('SUBMITTED IN PARTIAL FULFILLMENT OF END-SEMESTER PROJECT REQUIREMENTS', PAGE_W / 2, y + 9, {
    align: 'center',
  });
  doc.setFont('NotoSans', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_700);
  doc.text('Submitted By: ___________________________________    Roll / USN: _____________________', MARGIN_X + 6, y + 19.5);
  doc.text('Project Guide: __________________________________    Department: Computer Science & Engg.', MARGIN_X + 6, y + 28.5);
  doc.text('Institution: ____________________________________    Academic Year: 2025 - 2026', MARGIN_X + 6, y + 37.5);

  // Footer note
  doc.setFont('NotoSans', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE_500);
  doc.text('Comprehensive 50-Page Technical Project Report  |  Includes Live Website Figures, Architecture Diagrams & Benchmarks', PAGE_W / 2, 289, {
    align: 'center',
  });
}

function renderCertificatePage(doc: jsPDF) {
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(1);
  doc.rect(14, 16, PAGE_W - 28, PAGE_H - 32);
  doc.setDrawColor(...SKY);
  doc.setLineWidth(0.35);
  doc.rect(16.5, 18.5, PAGE_W - 33, PAGE_H - 37);

  let y = 36;
  doc.setFont('NotoSans', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...NAVY);
  doc.text('CERTIFICATE OF COMPLETION', PAGE_W / 2, y, { align: 'center' });
  y += 4;
  doc.setDrawColor(...SKY);
  doc.setLineWidth(0.8);
  doc.line(70, y, 140, y);

  y += 14;
  doc.setFont('NotoSans', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_700);
  const certBody =
    'This is to certify that the End-Semester Capstone Project Report entitled "CyberShield AI: Intelligent Phishing Detection & Cyber Threat Awareness Platform" is a bonafide record of independent engineering work carried out and submitted in partial fulfillment of the academic requirements for the Degree in Computer Science and Engineering. The software architecture, twelve integrated security modules, SSRF-hardened Express backend, Firebase Cloud Firestore security rules, and empirical test results presented in this 50-page report have been verified and found satisfactory.';
  const certLines = doc.splitTextToSize(certBody, CONTENT_W - 12);
  doc.text(certLines, MARGIN_X + 6, y, { lineHeightFactor: 1.55 });
  y += certLines.length * 6.2 + 24;

  // Signature grid 1
  doc.setFont('NotoSans', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...NAVY);
  doc.text('______________________________', MARGIN_X + 8, y);
  doc.text('______________________________', PAGE_W - MARGIN_X - 66, y);
  y += 6;
  doc.text('Project Guide / Supervisor', MARGIN_X + 14, y);
  doc.text('Head of Department (CSE)', PAGE_W - MARGIN_X - 58, y);
  y += 5;
  doc.setFont('NotoSans', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE_500);
  doc.text('Signature & Date', MARGIN_X + 24, y);
  doc.text('Signature, Date & Seal', PAGE_W - MARGIN_X - 52, y);

  // Divider
  y += 22;
  doc.setDrawColor(...SLATE_200);
  doc.setLineWidth(0.5);
  doc.line(MARGIN_X + 6, y, PAGE_W - MARGIN_X - 6, y);

  // Student Declaration
  y += 16;
  doc.setFont('NotoSans', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...NAVY);
  doc.text('STUDENT DECLARATION', PAGE_W / 2, y, { align: 'center' });
  y += 4;
  doc.setDrawColor(...SKY);
  doc.setLineWidth(0.8);
  doc.line(74, y, 136, y);

  y += 14;
  doc.setFont('NotoSans', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_700);
  const declBody =
    'I hereby declare that the project report titled "CyberShield AI: Intelligent Phishing Detection & Cyber Threat Awareness Platform" submitted for end-semester evaluation is an authentic record of my own engineering work. All external security standards, cryptographic protocols, RFC specifications, and open-source libraries referenced during development have been duly cited in the Bibliography. This work has not been submitted elsewhere for the award of any other degree or diploma.';
  const declLines = doc.splitTextToSize(declBody, CONTENT_W - 12);
  doc.text(declLines, MARGIN_X + 6, y, { lineHeightFactor: 1.55 });
  y += declLines.length * 6.2 + 24;

  doc.setFont('NotoSans', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...NAVY);
  doc.text('Date: ______________________', MARGIN_X + 8, y);
  doc.text('______________________________', PAGE_W - MARGIN_X - 66, y);
  y += 6;
  doc.text('Place: _____________________', MARGIN_X + 8, y);
  doc.text('Signature of Student Candidate', PAGE_W - MARGIN_X - 62, y);
}

function renderChrome(doc: jsPDF, page: ReportPage, totalPages: number) {
  // Header
  doc.setFont('NotoSans', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE_500);
  doc.text('CyberShield AI  |  Final Technical Project Report', MARGIN_X, 12.5);
  doc.text(sanitizeText(page.runningHeader), PAGE_W - MARGIN_X, 12.5, { align: 'right' });
  doc.setDrawColor(...SLATE_200);
  doc.setLineWidth(0.35);
  doc.line(MARGIN_X, 15, PAGE_W - MARGIN_X, 15);

  // Footer
  doc.line(MARGIN_X, 283, PAGE_W - MARGIN_X, 283);
  doc.setFontSize(8);
  doc.setTextColor(...SLATE_500);
  doc.text('Department of Computer Science & Engineering  |  End-Semester Project Submission', MARGIN_X, 288.5);
  doc.setFont('NotoSans', 'bold');
  doc.setTextColor(...NAVY);
  doc.text(`Page ${page.pageNumber} of ${totalPages}`, PAGE_W - MARGIN_X, 288.5, { align: 'right' });
}

function renderBlock(doc: jsPDF, block: ContentBlock, y: number): number {
  if (block.type === 'h2') {
    y += 2;
    doc.setFont('NotoSans', 'bold');
    doc.setFontSize(12.2);
    doc.setTextColor(...NAVY);
    const lines = doc.splitTextToSize(sanitizeText(block.text), CONTENT_W);
    doc.text(lines, MARGIN_X, y);
    y += lines.length * 5.2 + 1;
    doc.setDrawColor(...SKY);
    doc.setLineWidth(0.5);
    doc.line(MARGIN_X, y, MARGIN_X + 28, y);
    return y + 4.5;
  }

  if (block.type === 'h3') {
    y += 1.5;
    doc.setFont('NotoSans', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...SKY);
    doc.text(sanitizeText(block.text), MARGIN_X, y);
    return y + 5.2;
  }

  if (block.type === 'p') {
    doc.setFont('NotoSans', 'normal');
    doc.setFontSize(9.6);
    doc.setTextColor(...SLATE_700);
    const lines = doc.splitTextToSize(sanitizeText(block.text), CONTENT_W);
    doc.text(lines, MARGIN_X, y, { lineHeightFactor: 1.42 });
    return y + lines.length * 4.75 + 2.8;
  }

  if (block.type === 'bullets') {
    doc.setFont('NotoSans', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(...SLATE_700);
    for (const item of block.items) {
      const clean = sanitizeText(item);
      const colonIdx = clean.indexOf(':');
      const wrapped = doc.splitTextToSize(clean, CONTENT_W - 6.5);
      doc.setFillColor(...SKY);
      doc.circle(MARGIN_X + 1.8, y - 1.1, 0.9, 'F');
      if (colonIdx > 0 && colonIdx < 52 && !clean.startsWith('[')) {
        // Render bold lead-in on first line if fits, else regular wrapped
        doc.setFont('NotoSans', 'normal');
        doc.text(wrapped, MARGIN_X + 5.5, y, { lineHeightFactor: 1.38 });
      } else {
        doc.text(wrapped, MARGIN_X + 5.5, y, { lineHeightFactor: 1.38 });
      }
      y += wrapped.length * 4.45 + 1.8;
    }
    return y + 1.5;
  }

  if (block.type === 'callout') {
    const cleanTitle = sanitizeText(block.title);
    const cleanText = sanitizeText(block.text);
    doc.setFont('NotoSans', 'normal');
    doc.setFontSize(8.9);
    const lines = doc.splitTextToSize(cleanText, CONTENT_W - 10);
    const boxH = 9.5 + lines.length * 4.2 + 3;
    const accent = block.tone === 'security' ? EMERALD : block.tone === 'metric' ? NAVY : SKY;
    doc.setFillColor(...SLATE_50);
    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.35);
    doc.roundedRect(MARGIN_X, y, CONTENT_W, boxH, 1.5, 1.5, 'FD');
    doc.setFillColor(...accent);
    doc.rect(MARGIN_X, y, 2.2, boxH, 'F');
    doc.setFont('NotoSans', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...accent);
    doc.text(cleanTitle, MARGIN_X + 6, y + 6.2);
    doc.setFont('NotoSans', 'normal');
    doc.setFontSize(8.9);
    doc.setTextColor(...SLATE_700);
    doc.text(lines, MARGIN_X + 6, y + 11.4, { lineHeightFactor: 1.35 });
    return y + boxH + 4;
  }

  if (block.type === 'code') {
    const boxH = 8 + block.lines.length * 3.85 + 3;
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(MARGIN_X, y, CONTENT_W, boxH, 1.5, 1.5, 'F');
    doc.setFont('NotoSans', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(56, 189, 248);
    doc.text(sanitizeText(block.title), MARGIN_X + 4, y + 5.3);
    doc.setFont('JetBrainsMono', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(226, 232, 240);
    let cy = y + 10.2;
    for (const ln of block.lines) {
      doc.text(sanitizeText(ln), MARGIN_X + 4, cy);
      cy += 3.85;
    }
    return y + boxH + 4;
  }

  if (block.type === 'table') {
    doc.setFont('NotoSans', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(...NAVY);
    doc.text(sanitizeText(block.caption), MARGIN_X, y);
    y += 3.2;

    const weights = block.colWidths || block.headers.map(() => 100 / block.headers.length);
    const totalW = weights.reduce((a, b) => a + b, 0);
    const cols = weights.map((w) => (w / totalW) * CONTENT_W);

    // Header Row
    const hdrH = 6.8;
    doc.setFillColor(...NAVY);
    doc.rect(MARGIN_X, y, CONTENT_W, hdrH, 'F');
    doc.setFont('NotoSans', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    let cx = MARGIN_X;
    block.headers.forEach((h, i) => {
      doc.text(sanitizeText(h), cx + 2, y + 4.6);
      cx += cols[i];
    });
    y += hdrH;

    // Body rows
    doc.setFont('NotoSans', 'normal');
    doc.setFontSize(7.8);
    block.rows.forEach((row, rIdx) => {
      const cellLines = row.map((cell, cIdx) =>
        doc.splitTextToSize(sanitizeText(cell), Math.max(8, cols[cIdx] - 3.6))
      );
      const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
      const rowH = Math.max(5.8, maxLines * 3.55 + 2.4);

      if (rIdx % 2 === 1) {
        doc.setFillColor(...SLATE_50);
        doc.rect(MARGIN_X, y, CONTENT_W, rowH, 'F');
      }
      doc.setDrawColor(...SLATE_200);
      doc.setLineWidth(0.2);
      doc.rect(MARGIN_X, y, CONTENT_W, rowH, 'S');

      let rx = MARGIN_X;
      cellLines.forEach((lines, cIdx) => {
        doc.setTextColor(cIdx === 0 ? NAVY[0] : SLATE_700[0], cIdx === 0 ? NAVY[1] : SLATE_700[1], cIdx === 0 ? NAVY[2] : SLATE_700[2]);
        doc.setFont('NotoSans', cIdx === 0 ? 'bold' : 'normal');
        doc.text(lines, rx + 1.8, y + 3.9, { lineHeightFactor: 1.25 });
        rx += cols[cIdx];
      });
      y += rowH;
    });
    return y + 4.2;
  }

  if (block.type === 'figure') {
    const absPath = path.join(ROOT, block.imagePath);
    const buf = fs.readFileSync(absPath);
    const ext = path.extname(absPath).toLowerCase();
    const format = ext === '.png' ? 'PNG' : 'JPEG';
    const dims = getImageDimensions(buf, ext);
    const aspect = dims.width / dims.height;

    const availH = Math.min(block.maxHeightMm ?? 98, Math.max(40, MAX_Y - y - 14));
    let drawW = CONTENT_W;
    let drawH = drawW / aspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * aspect;
    }
    const drawX = MARGIN_X + (CONTENT_W - drawW) / 2;

    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.45);
    doc.rect(drawX - 0.6, y - 0.6, drawW + 1.2, drawH + 1.2, 'S');
    doc.addImage(new Uint8Array(buf), format, drawX, y, drawW, drawH, undefined, 'FAST');
    y += drawH + 3.8;

    doc.setFont('NotoSans', 'italic');
    doc.setFontSize(8.2);
    doc.setTextColor(...SLATE_500);
    const capLines = doc.splitTextToSize(sanitizeText(block.caption), CONTENT_W - 6);
    doc.text(capLines, PAGE_W / 2, y, { align: 'center', lineHeightFactor: 1.3 });
    return y + capLines.length * 3.8 + 3.5;
  }

  return y;
}

function registerEmbeddedFonts(doc: jsPDF) {
  const fonts: Array<[string, string, string, string]> = [
    ['/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf', 'NotoSans-Regular.ttf', 'NotoSans', 'normal'],
    ['/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf', 'NotoSans-Bold.ttf', 'NotoSans', 'bold'],
    ['/usr/share/fonts/truetype/noto/NotoSans-BoldItalic.ttf', 'NotoSans-BoldItalic.ttf', 'NotoSans', 'italic'],
    ['/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf', 'JetBrainsMono-Regular.ttf', 'JetBrainsMono', 'normal'],
  ];
  for (const [diskPath, vfsName, family, style] of fonts) {
    const b64 = fs.readFileSync(diskPath).toString('base64');
    doc.addFileToVFS(vfsName, b64);
    doc.addFont(vfsName, family, style);
  }
}

function main() {
  const allPages: ReportPage[] = [...REPORT_PAGES_PART_1, ...REPORT_PAGES_PART_2];
  if (allPages.length !== 50) {
    throw new Error(`Expected exactly 50 report pages, got ${allPages.length}`);
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  registerEmbeddedFonts(doc);
  doc.setFont('NotoSans', 'normal');
  let maxObservedY = 0;

  allPages.forEach((page, idx) => {
    if (idx > 0) doc.addPage();

    if (page.kind === 'cover') {
      renderCoverPage(doc);
      return;
    }

    if (page.kind === 'certificate') {
      renderCertificatePage(doc);
      return;
    }

    renderChrome(doc, page, allPages.length);
    let y = TOP_Y;

    if (page.chapterTag || page.title) {
      if (page.chapterTag) {
        doc.setFont('NotoSans', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(...SKY);
        doc.text(sanitizeText(page.chapterTag), MARGIN_X, y);
        y += 5.2;
      }
      if (page.title) {
        doc.setFont('NotoSans', 'bold');
        doc.setFontSize(16.5);
        doc.setTextColor(...NAVY);
        const tLines = doc.splitTextToSize(sanitizeText(page.title), CONTENT_W);
        doc.text(tLines, MARGIN_X, y);
        y += tLines.length * 6.8 + 1;
        doc.setDrawColor(...SKY);
        doc.setLineWidth(0.9);
        doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);
        y += 6.5;
      }
    }

    for (const block of page.blocks) {
      y = renderBlock(doc, block, y);
    }

    if (y > maxObservedY) maxObservedY = y;
    if (y > MAX_Y + 4) {
      console.warn(`WARNING: Page ${page.pageNumber} reached Y=${y.toFixed(1)}mm (limit ${MAX_Y}mm)`);
    }
  });

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const arrayBuf = doc.output('arraybuffer');
  fs.writeFileSync(OUT_FILE, Buffer.from(arrayBuf));
  const sizeKb = Math.round(fs.statSync(OUT_FILE).size / 1024);
  console.log(`SUCCESS: Generated ${OUT_FILE}`);
  console.log(`Total PDF Pages: ${doc.getNumberOfPages()} | Max Page Y: ${maxObservedY.toFixed(1)}mm | Size: ${sizeKb} KB`);
}

main();
