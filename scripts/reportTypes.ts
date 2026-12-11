export type ContentBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'callout'; title: string; text: string; tone?: 'info' | 'security' | 'metric' }
  | { type: 'code'; title: string; lines: string[] }
  | { type: 'table'; caption: string; headers: string[]; rows: string[][]; colWidths?: number[] }
  | { type: 'figure'; imagePath: string; caption: string; maxHeightMm?: number };

export interface ReportPage {
  pageNumber: number;
  kind: 'cover' | 'certificate' | 'standard';
  runningHeader: string;
  chapterTag?: string;
  title?: string;
  blocks: ContentBlock[];
}
