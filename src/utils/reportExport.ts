function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface ExportableReportSection {
  heading: string;
  items: Array<{ label: string; value: string; status?: 'safe' | 'warning' | 'danger' | 'neutral' }>;
}

export interface ExportableSecurityReport {
  moduleName: string;
  target: string;
  verdict: string;
  scoreLabel: string;
  summary: string;
  sections: ExportableReportSection[];
  recommendations: string[];
}

export function downloadSecurityReportHtml(report: ExportableSecurityReport) {
  const generatedAt = new Date().toLocaleString();
  const safeSlug = report.moduleName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const timestampSlug = new Date().toISOString().slice(0, 10);

  const sectionsHtml = report.sections
    .map((sec) => {
      const rows = sec.items
        .map((item) => {
          const badgeColor =
            item.status === 'danger'
              ? '#DC2626'
              : item.status === 'warning'
                ? '#D97706'
                : item.status === 'safe'
                  ? '#16A34A'
                  : '#475569';
          return `
            <tr>
              <td style="padding:10px 12px;border-bottom:1px solid #E2E8F0;font-weight:600;color:#0F172A;width:32%;vertical-align:top;">${escapeHtml(item.label)}</td>
              <td style="padding:10px 12px;border-bottom:1px solid #E2E8F0;color:${badgeColor};font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;word-break:break-word;">${escapeHtml(item.value)}</td>
            </tr>`;
        })
        .join('');
      return `
        <section style="margin-top:24px;">
          <h2 style="font-size:15px;font-weight:700;color:#0F172A;margin:0 0 10px 0;">${escapeHtml(sec.heading)}</h2>
          <table style="width:100%;border-collapse:collapse;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
            <tbody>${rows}</tbody>
          </table>
        </section>`;
    })
    .join('');

  const recsHtml = report.recommendations
    .map(
      (rec, i) =>
        `<li style="margin-bottom:8px;color:#334155;line-height:1.55;"><strong>0${i + 1}.</strong> ${escapeHtml(rec)}</li>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>CyberShield AI Security Report — ${escapeHtml(report.moduleName)}</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #F8FAFC; color: #0F172A; margin: 0; padding: 32px 20px; }
    .container { max-width: 820px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 32px; }
    @media print { body { background: #FFFFFF; padding: 0; } .container { border: none; padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="container">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #E2E8F0;padding-bottom:16px;gap:16px;">
      <div>
        <div style="font-size:12px;font-weight:700;color:#0284C7;letter-spacing:0.04em;">CYBERSHIELD AI · SECURITY ASSESSMENT REPORT</div>
        <h1 style="font-size:22px;margin:6px 0 4px 0;color:#0F172A;">${escapeHtml(report.moduleName)}</h1>
        <div style="font-size:13px;color:#64748B;">Generated ${escapeHtml(generatedAt)}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:12px;color:#64748B;">Assessment Result</div>
        <div style="font-size:18px;font-weight:800;font-family:ui-monospace,monospace;color:#0F172A;margin-top:2px;">${escapeHtml(report.scoreLabel)}</div>
      </div>
    </div>

    <div style="margin-top:20px;padding:16px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;">
      <div style="font-size:12px;color:#64748B;">Inspected Target</div>
      <div style="font-family:ui-monospace,monospace;font-size:13px;color:#0F172A;margin-top:4px;word-break:break-all;">${escapeHtml(report.target)}</div>
      <div style="font-size:15px;font-weight:700;color:#0F172A;margin-top:12px;">${escapeHtml(report.verdict)}</div>
      <p style="font-size:14px;color:#334155;margin:6px 0 0 0;line-height:1.55;">${escapeHtml(report.summary)}</p>
    </div>

    ${sectionsHtml}

    <section style="margin-top:24px;">
      <h2 style="font-size:15px;font-weight:700;color:#0F172A;margin:0 0 10px 0;">Recommended Actions</h2>
      <ul style="list-style:none;padding:0;margin:0;font-size:14px;">${recsHtml}</ul>
    </section>

    <div style="margin-top:28px;padding-top:14px;border-top:1px solid #E2E8F0;font-size:12px;color:#64748B;display:flex;justify-content:space-between;">
      <span>CyberShield AI — Intelligent Phishing Detection &amp; Cyber Threat Awareness Platform</span>
      <span>Print or Save as PDF via browser print dialog</span>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cybershield-${safeSlug}-report-${timestampSlug}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
