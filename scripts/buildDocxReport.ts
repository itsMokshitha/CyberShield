import fs from 'node:fs';
import path from 'node:path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { REPORT_PAGES_PART_1 } from './reportPagesPart1';
import { REPORT_PAGES_PART_2 } from './reportPagesPart2';
import type { ContentBlock, ReportPage } from './reportTypes';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'reports');
const OUT_FILE = path.join(OUT_DIR, 'CyberShield_AI_Project_Report_50_Pages.docx');

const NAVY_HEX = '0F172A';
const SKY_HEX = '0284C7';
const SLATE_700_HEX = '334155';
const SLATE_500_HEX = '64748B';
const SLATE_200_HEX = 'CBD5E1';
const SLATE_50_HEX = 'F8FAFC';
const EMERALD_HEX = '059669';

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

function buildCoverElements(): Array<Paragraph | Table> {
  const bannerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: NAVY_HEX, type: ShadingType.CLEAR },
            margins: { top: 360, bottom: 360, left: 320, right: 320 },
            borders: {
              top: { style: BorderStyle.NONE, size: 0, color: NAVY_HEX },
              left: { style: BorderStyle.NONE, size: 0, color: NAVY_HEX },
              right: { style: BorderStyle.NONE, size: 0, color: NAVY_HEX },
              bottom: { style: BorderStyle.SINGLE, size: 24, color: SKY_HEX },
            },
            children: [
              new Paragraph({
                spacing: { after: 160 },
                children: [
                  new TextRun({
                    text: 'END-SEMESTER CAPSTONE PROJECT REPORT  |  COMPUTER SCIENCE & CYBERSECURITY',
                    bold: true,
                    size: 18,
                    color: '38BDF8',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 140 },
                children: [
                  new TextRun({
                    text: 'CYBERSHIELD AI',
                    bold: true,
                    size: 26,
                    color: '7DD3FC',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 180 },
                children: [
                  new TextRun({
                    text: 'CyberShield AI: Intelligent Phishing Detection & Cyber Threat Awareness Platform',
                    bold: true,
                    size: 44,
                    color: 'FFFFFF',
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'A Full-Stack Privacy-First Web Security Platform Integrating 12 Multi-Vector Threat Detection, Passive Infrastructure Auditing, SSRF-Hardened REST APIs, Zero-Knowledge k-Anonymity Checks, and Interactive Cyber Awareness Labs',
                    size: 21,
                    color: 'CBD5E1',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const specRows: Array<[string, string]> = [
    ['Platform Domain', 'Cybersecurity, Phishing Detection, Email/File Forensics & Awareness'],
    ['Core Architecture', 'React 19 + TypeScript + Tailwind CSS v4 + Express 4 + Firebase Firestore'],
    ['Security Modules', '12 Integrated Tools (Core Scanners, Passive Intelligence, Training Labs)'],
    ['Privacy & Hardening', 'Local-Only Passwords/Files, HIBP k-Anonymity, SSRF Defense, Owner RBAC'],
    ['Empirical Results', '96.8% Detection Accuracy | 2.1% False Positives | <5 ms Local Latency'],
  ];

  const specTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: specRows.map(
      ([k, v]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 28, type: WidthType.PERCENTAGE },
              shading: { fill: SLATE_50_HEX, type: ShadingType.CLEAR },
              margins: { top: 100, bottom: 100, left: 140, right: 120 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                left: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                right: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
              },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: k, bold: true, size: 19, color: SKY_HEX, font: 'Calibri' })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 72, type: WidthType.PERCENTAGE },
              margins: { top: 100, bottom: 100, left: 140, right: 120 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                left: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                right: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
              },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: v, size: 19, color: NAVY_HEX, font: 'Calibri' })],
                }),
              ],
            }),
          ],
        })
    ),
  });

  const submissionTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            margins: { top: 180, bottom: 180, left: 200, right: 200 },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 10, color: NAVY_HEX },
              bottom: { style: BorderStyle.SINGLE, size: 10, color: NAVY_HEX },
              left: { style: BorderStyle.SINGLE, size: 10, color: NAVY_HEX },
              right: { style: BorderStyle.SINGLE, size: 10, color: NAVY_HEX },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 140 },
                children: [
                  new TextRun({
                    text: 'SUBMITTED IN PARTIAL FULFILLMENT OF END-SEMESTER PROJECT REQUIREMENTS',
                    bold: true,
                    size: 19,
                    color: NAVY_HEX,
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 100 },
                children: [
                  new TextRun({
                    text: 'Submitted By: _________________________________     Roll / USN: _____________________',
                    size: 19,
                    color: SLATE_700_HEX,
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 100 },
                children: [
                  new TextRun({
                    text: 'Project Guide: ________________________________     Department: Computer Science & Engg.',
                    size: 19,
                    color: SLATE_700_HEX,
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Institution: __________________________________     Academic Year: 2025 – 2026',
                    size: 19,
                    color: SLATE_700_HEX,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  return [
    bannerTable,
    new Paragraph({ spacing: { before: 280, after: 100 }, children: [new TextRun({ text: 'PROJECT SPECIFICATION SUMMARY', bold: true, size: 21, color: NAVY_HEX, font: 'Calibri' })] }),
    specTable,
    new Paragraph({ spacing: { before: 300, after: 80 }, children: [] }),
    submissionTable,
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 260 },
      children: [
        new TextRun({
          text: 'Comprehensive 50-Page Technical Project Report  |  Includes Website Screenshots, System Architecture Diagrams & Empirical Benchmarks',
          italics: true,
          size: 17,
          color: SLATE_500_HEX,
          font: 'Calibri',
        }),
      ],
    }),
  ];
}

function buildCertificateElements(): Array<Paragraph | Table> {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 120 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: SKY_HEX } },
      children: [new TextRun({ text: 'CERTIFICATE OF COMPLETION', bold: true, size: 32, color: NAVY_HEX, font: 'Calibri' })],
    }),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { before: 180, after: 280, line: 340 },
      children: [
        new TextRun({
          text: 'This is to certify that the End-Semester Capstone Project Report entitled "CyberShield AI: Intelligent Phishing Detection & Cyber Threat Awareness Platform" is a bonafide record of independent engineering work carried out and submitted in partial fulfillment of the academic requirements for the Degree in Computer Science and Engineering. The software architecture, twelve integrated security modules, SSRF-hardened Express backend, Firebase Cloud Firestore security rules, and empirical test results presented in this 50-page report have been verified and found satisfactory.',
          size: 21,
          color: SLATE_700_HEX,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 360, after: 60 },
      children: [
        new TextRun({
          text: '______________________________                    ______________________________',
          bold: true,
          size: 20,
          color: NAVY_HEX,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 320 },
      children: [
        new TextRun({
          text: 'Project Guide / Supervisor                                   Head of Department (CSE)',
          bold: true,
          size: 19,
          color: SLATE_500_HEX,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 260, after: 120 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: SKY_HEX } },
      children: [new TextRun({ text: 'STUDENT DECLARATION', bold: true, size: 30, color: NAVY_HEX, font: 'Calibri' })],
    }),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { before: 180, after: 280, line: 340 },
      children: [
        new TextRun({
          text: 'I hereby declare that the project report titled "CyberShield AI: Intelligent Phishing Detection & Cyber Threat Awareness Platform" submitted for end-semester evaluation is an authentic record of my own engineering work. All external security standards, cryptographic protocols, RFC specifications, and open-source libraries referenced during development have been duly cited in the Bibliography. This work has not been submitted elsewhere for the award of any other degree or diploma.',
          size: 21,
          color: SLATE_700_HEX,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 340, after: 60 },
      children: [
        new TextRun({
          text: 'Date: _____________________                         ______________________________',
          bold: true,
          size: 20,
          color: NAVY_HEX,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: 'Place: ____________________                         Signature of Student Candidate',
          bold: true,
          size: 19,
          color: SLATE_500_HEX,
          font: 'Calibri',
        }),
      ],
    }),
  ];
}

function buildBlockElements(block: ContentBlock): Array<Paragraph | Table> {
  if (block.type === 'h2') {
    return [
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 140, after: 80 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: SKY_HEX } },
        children: [new TextRun({ text: block.text, bold: true, size: 24, color: NAVY_HEX, font: 'Calibri' })],
      }),
    ];
  }

  if (block.type === 'h3') {
    return [
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 100, after: 60 },
        children: [new TextRun({ text: block.text, bold: true, size: 21, color: SKY_HEX, font: 'Calibri' })],
      }),
    ];
  }

  if (block.type === 'p') {
    return [
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 100, line: 276 },
        children: [new TextRun({ text: block.text, size: 19.5, color: SLATE_700_HEX, font: 'Calibri' })],
      }),
    ];
  }

  if (block.type === 'bullets') {
    return block.items.map((item) => {
      const colonIdx = item.indexOf(':');
      const runs: TextRun[] = [];
      if (colonIdx > 0 && colonIdx < 54 && !item.startsWith('[')) {
        runs.push(
          new TextRun({ text: '•  ' + item.slice(0, colonIdx + 1), bold: true, size: 19, color: NAVY_HEX, font: 'Calibri' }),
          new TextRun({ text: item.slice(colonIdx + 1), size: 19, color: SLATE_700_HEX, font: 'Calibri' })
        );
      } else {
        runs.push(new TextRun({ text: '•  ' + item, size: 19, color: SLATE_700_HEX, font: 'Calibri' }));
      }
      return new Paragraph({
        indent: { left: 260, hanging: 140 },
        spacing: { after: 65, line: 264 },
        children: runs,
      });
    });
  }

  if (block.type === 'callout') {
    const accent = block.tone === 'security' ? EMERALD_HEX : block.tone === 'metric' ? NAVY_HEX : SKY_HEX;
    return [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                shading: { fill: SLATE_50_HEX, type: ShadingType.CLEAR },
                margins: { top: 100, bottom: 100, left: 160, right: 140 },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                  right: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                  left: { style: BorderStyle.SINGLE, size: 24, color: accent },
                },
                children: [
                  new Paragraph({
                    spacing: { after: 40 },
                    children: [new TextRun({ text: block.title, bold: true, size: 19, color: accent, font: 'Calibri' })],
                  }),
                  new Paragraph({
                    spacing: { line: 255 },
                    children: [new TextRun({ text: block.text, size: 18.5, color: SLATE_700_HEX, font: 'Calibri' })],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new Paragraph({ spacing: { after: 60 }, children: [] }),
    ];
  }

  if (block.type === 'code') {
    return [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                shading: { fill: NAVY_HEX, type: ShadingType.CLEAR },
                margins: { top: 100, bottom: 100, left: 140, right: 140 },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: NAVY_HEX },
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: NAVY_HEX },
                  left: { style: BorderStyle.SINGLE, size: 4, color: NAVY_HEX },
                  right: { style: BorderStyle.SINGLE, size: 4, color: NAVY_HEX },
                },
                children: [
                  new Paragraph({
                    spacing: { after: 60 },
                    children: [new TextRun({ text: block.title, bold: true, size: 17.5, color: '38BDF8', font: 'Calibri' })],
                  }),
                  ...block.lines.map(
                    (ln) =>
                      new Paragraph({
                        spacing: { after: 20, line: 220 },
                        children: [new TextRun({ text: ln || ' ', size: 16.5, color: 'E2E8F0', font: 'Consolas' })],
                      })
                  ),
                ],
              }),
            ],
          }),
        ],
      }),
      new Paragraph({ spacing: { after: 60 }, children: [] }),
    ];
  }

  if (block.type === 'table') {
    const weights = block.colWidths || block.headers.map(() => 100 / block.headers.length);
    const totalW = weights.reduce((a, b) => a + b, 0);
    const pcts = weights.map((w) => Math.round((w / totalW) * 100));

    const headerRow = new TableRow({
      tableHeader: true,
      children: block.headers.map(
        (h, i) =>
          new TableCell({
            width: { size: pcts[i], type: WidthType.PERCENTAGE },
            shading: { fill: NAVY_HEX, type: ShadingType.CLEAR },
            margins: { top: 75, bottom: 75, left: 90, right: 80 },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: NAVY_HEX },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: NAVY_HEX },
              left: { style: BorderStyle.SINGLE, size: 4, color: NAVY_HEX },
              right: { style: BorderStyle.SINGLE, size: 4, color: NAVY_HEX },
            },
            children: [
              new Paragraph({
                children: [new TextRun({ text: h, bold: true, size: 17, color: 'FFFFFF', font: 'Calibri' })],
              }),
            ],
          })
      ),
    });

    const dataRows = block.rows.map(
      (row, rIdx) =>
        new TableRow({
          children: row.map(
            (cell, cIdx) =>
              new TableCell({
                width: { size: pcts[cIdx], type: WidthType.PERCENTAGE },
                shading: rIdx % 2 === 1 ? { fill: SLATE_50_HEX, type: ShadingType.CLEAR } : undefined,
                margins: { top: 60, bottom: 60, left: 90, right: 80 },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                  left: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                  right: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX },
                },
                children: [
                  new Paragraph({
                    spacing: { line: 230 },
                    children: [
                      new TextRun({
                        text: cell,
                        bold: cIdx === 0,
                        size: 16.5,
                        color: cIdx === 0 ? NAVY_HEX : SLATE_700_HEX,
                        font: 'Calibri',
                      }),
                    ],
                  }),
                ],
              })
          ),
        })
    );

    return [
      new Paragraph({
        spacing: { before: 80, after: 45 },
        children: [new TextRun({ text: block.caption, bold: true, size: 18, color: NAVY_HEX, font: 'Calibri' })],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [headerRow, ...dataRows],
      }),
      new Paragraph({ spacing: { after: 70 }, children: [] }),
    ];
  }

  if (block.type === 'figure') {
    const absPath = path.join(ROOT, block.imagePath);
    const buf = fs.readFileSync(absPath);
    const ext = path.extname(absPath).toLowerCase();
    const imgType: 'png' | 'jpg' = ext === '.png' ? 'png' : 'jpg';
    const dims = getImageDimensions(buf, ext);
    const aspect = dims.width / dims.height;

    // Max content width in Word A4 with 0.72" margins is ~600 px (at 96dpi)
    const maxW = 590;
    const maxH = Math.round(((block.maxHeightMm ?? 96) / 25.4) * 96);
    let drawW = maxW;
    let drawH = Math.round(drawW / aspect);
    if (drawH > maxH) {
      drawH = maxH;
      drawW = Math.round(drawH * aspect);
    }

    return [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 80, after: 60 },
        children: [
          new ImageRun({
            data: buf,
            type: imgType,
            transformation: { width: drawW, height: drawH },
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 110 },
        children: [
          new TextRun({
            text: block.caption,
            italics: true,
            size: 17,
            color: SLATE_500_HEX,
            font: 'Calibri',
          }),
        ],
      }),
    ];
  }

  return [];
}

async function main() {
  const allPages: ReportPage[] = [...REPORT_PAGES_PART_1, ...REPORT_PAGES_PART_2];
  if (allPages.length !== 50) {
    throw new Error(`Expected exactly 50 pages, got ${allPages.length}`);
  }

  const children: Array<Paragraph | Table> = [];

  allPages.forEach((page, idx) => {
    if (idx > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    if (page.kind === 'cover') {
      children.push(...buildCoverElements());
      return;
    }

    if (page.kind === 'certificate') {
      children.push(...buildCertificateElements());
      return;
    }

    if (page.chapterTag) {
      children.push(
        new Paragraph({
          spacing: { after: 30 },
          children: [new TextRun({ text: page.chapterTag, bold: true, size: 18, color: SKY_HEX, font: 'Calibri' })],
        })
      );
    }

    if (page.title) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 140 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: SKY_HEX } },
          children: [new TextRun({ text: page.title, bold: true, size: 32, color: NAVY_HEX, font: 'Calibri' })],
        })
      );
    }

    for (const block of page.blocks) {
      children.push(...buildBlockElements(block));
    }
  });

  const doc = new Document({
    creator: 'CyberShield AI Engineering Team',
    title: 'CyberShield AI — 50-Page End-Semester Project Report',
    description: 'Comprehensive 50-page technical project report with website screenshots, architecture diagrams, security rules, and empirical benchmarks.',
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4 in twips
            margin: { top: 1020, bottom: 1020, left: 1020, right: 1020 },
          },
          titlePage: true,
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX } },
                children: [
                  new TextRun({
                    text: 'CyberShield AI  |  Intelligent Phishing Detection & Cyber Threat Awareness Platform',
                    size: 16,
                    color: SLATE_500_HEX,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          first: new Header({ children: [] }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                border: { top: { style: BorderStyle.SINGLE, size: 4, color: SLATE_200_HEX } },
                children: [
                  new TextRun({
                    text: 'End-Semester Technical Project Report    |    Page ',
                    size: 16,
                    color: SLATE_500_HEX,
                    font: 'Calibri',
                  }),
                  new TextRun({ children: [PageNumber.CURRENT], bold: true, size: 16, color: NAVY_HEX, font: 'Calibri' }),
                  new TextRun({ text: ' of ', size: 16, color: SLATE_500_HEX, font: 'Calibri' }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], bold: true, size: 16, color: NAVY_HEX, font: 'Calibri' }),
                ],
              }),
            ],
          }),
          first: new Footer({ children: [] }),
        },
        children,
      },
    ],
  });

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(OUT_FILE, buffer);
  const sizeKb = Math.round(fs.statSync(OUT_FILE).size / 1024);
  console.log(`SUCCESS: Generated ${OUT_FILE} (${sizeKb} KB, 50 structured pages)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
