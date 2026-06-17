import { Injectable, inject } from '@angular/core';
import { FieldValue, flattenSubsections } from '../models/protocol-template.model';
import { DocMetaRow, ProtocolDocument } from '../models/protocol-document.model';
import { AuthoringStore } from '../stores/authoring.store';

const escapeHtml = (value: string): string =>
  value.replace(/[&<>]/g, (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'));

/** Page-number lookup (section/subsection id → page), as estimated by the preview. */
type PageMap = ReadonlyMap<string, number>;

/**
 * Assembles the authored protocol into a single document and exports it as PDF
 * (via the browser print dialog → Save as PDF) or Word (.doc). The exported
 * document mirrors the on-screen Protocol Preview (same title page, table of
 * contents, numbered headings and typography) so the two never look different.
 */
@Injectable({ providedIn: 'root' })
export class ProtocolExportService {
  private readonly authoring = inject(AuthoringStore);

  /** Export to PDF using the browser's print-to-PDF on the assembled document. */
  exportPdf(pages?: PageMap): void {
    const win = window.open('', '_blank');
    if (!win) {
      return;
    }
    win.document.write(this.documentHtml(pages));
    win.document.close();
    win.focus();
    win.print();
  }

  /** Export to Word (.doc) — Word opens the HTML document natively. */
  exportWord(pages?: PageMap): void {
    const blob = new Blob([this.documentHtml(pages)], { type: 'application/msword' });
    this.download(blob, `${this.fileBase()}.doc`);
  }

  /** Study metadata rows for the title page (shared by export + on-screen preview). */
  metaRows(): readonly DocMetaRow[] {
    return (
      [
        ['Investigational Product', this.studyValue('si.productName')],
        ['Active Ingredient', this.studyValue('si.activeIngredient')],
        ['Indication', this.studyValue('si.indication')],
        ['Study Phase', this.studyValue('si.studyPhase')],
        ['Sponsor', this.studyValue('si.sponsor')],
        ['Protocol Version', `v${this.authoring.version()}`],
        ['Date', new Date().toLocaleDateString()],
      ] as const
    )
      .filter(([, value]) => value.length > 0)
      .map(([label, value]) => ({ label, value }));
  }

  /** Structured document for the on-screen preview (same source as the export). */
  buildDocument(): ProtocolDocument {
    const values = this.authoring.values();
    const sections = this.authoring
      .sections()
      .filter((section) => section.group !== 'front-matter')
      .map((section) => ({
        id: section.id,
        number: section.number,
        title: section.title,
        subsections: flattenSubsections(section.subsections).map((leaf) => {
          const raw = values[leaf.id];
          const content = typeof raw === 'string' ? raw.trim() : '';
          return {
            id: leaf.id,
            number: leaf.number,
            title: leaf.title ?? '',
            content,
            drafted: content.length > 0,
          };
        }),
      }));
    return {
      title: this.documentTitle(),
      version: this.authoring.version(),
      metaRows: this.metaRows(),
      sections,
    };
  }

  /** Title page — protocol title + study metadata + confidentiality statement. */
  titlePageHtml(): string {
    const rows = this.metaRows()
      .map((row) => `<tr><td class="k">${row.label}</td><td>${escapeHtml(row.value)}</td></tr>`)
      .join('');

    return (
      `<section class="title-page">` +
      `<p class="eyebrow">Clinical Trial Protocol</p>` +
      `<h1 class="doc-title">${escapeHtml(this.documentTitle())}</h1>` +
      `<table class="meta">${rows}</table>` +
      `<p class="confidential">Confidential — this document contains confidential information and may not be ` +
      `disclosed without the prior written consent of the sponsor.</p>` +
      `</section>`
    );
  }

  /** Table of contents — mirrors the preview: sections + their leaf subsections. */
  tableOfContentsHtml(pages?: PageMap): string {
    const items: string[] = [];
    for (const section of this.buildDocument().sections) {
      const page = this.pageCell(pages, section.id);
      items.push(
        `<li class="toc-row toc-section"><span class="lbl">${section.number}. ${escapeHtml(section.title)}</span>` +
          `<span class="dots"></span><span class="page">${page}</span></li>`,
      );
      for (const sub of section.subsections) {
        if (!sub.title) {
          continue;
        }
        const num = sub.number ? `<span class="num">${sub.number}</span> ` : '';
        items.push(
          `<li class="toc-row toc-sub"><span class="lbl">${num}${escapeHtml(sub.title)}</span>` +
            `<span class="dots"></span><span class="page">${this.pageCell(pages, sub.id)}</span></li>`,
        );
      }
    }
    return `<section class="toc"><h2>Table of Contents</h2><ul>${items.join('')}</ul></section>`;
  }

  /** Body HTML assembled from the authored protocol sections (no <html> wrapper). */
  assembleBody(): string {
    const parts: string[] = [];
    for (const section of this.buildDocument().sections) {
      parts.push(
        `<h2 class="sec-h"><span class="n">${section.number}</span> ${escapeHtml(section.title)}</h2>`,
      );
      for (const sub of section.subsections) {
        const num = sub.number ? `<span class="n">${sub.number}</span> ` : '';
        parts.push(`<h3 class="sub-h">${num}${escapeHtml(sub.title)}</h3>`);
        parts.push(
          sub.drafted
            ? `<p class="content">${escapeHtml(sub.content)}</p>`
            : `<p class="undrafted">Not yet drafted.</p>`,
        );
      }
    }
    return parts.join('\n');
  }

  private pageCell(pages: PageMap | undefined, id: string): string {
    const page = pages?.get(id);
    return page ? String(page) : '';
  }

  private studyValue(id: string): string {
    const value: FieldValue | undefined = this.authoring.values()[id];
    return typeof value === 'string' ? value.trim() : '';
  }

  private documentTitle(): string {
    const title = this.studyValue('si.protocolTitle');
    if (title.length > 0) {
      return title;
    }
    // Fall back to a meaningful title composed from the study info rather than a
    // generic placeholder.
    const indication = this.studyValue('si.indication');
    if (indication.length > 0) {
      const phase = this.studyValue('si.studyPhase');
      const product = this.studyValue('si.productName');
      const of = product.length > 0 ? ` of ${product}` : '';
      return phase.length > 0
        ? `A ${phase} Study${of} in ${indication}`
        : `A Clinical Study${of} in ${indication}`;
    }
    return 'Clinical Protocol';
  }

  private fileBase(): string {
    const slug = this.documentTitle().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return slug || 'protocol';
  }

  /** Document CSS — mirrors the Protocol Preview look (brand colours, serif body,
   *  numbered headings, dotted-leader TOC), with print page numbers. */
  private documentCss(): string {
    return (
      `*{box-sizing:border-box}` +
      `body{margin:0;color:#0f172a;font-family:Georgia,'Times New Roman',serif;background:#fff}` +
      `.wrap{max-width:760px;margin:0 auto;padding:48px 56px}` +
      // Title page
      `.title-page{text-align:center;padding:72px 0 56px;border-bottom:2px solid #e2e8f0;margin-bottom:48px;page-break-after:always}` +
      `.title-page .eyebrow{font-family:Arial,Helvetica,sans-serif;text-transform:uppercase;letter-spacing:.16em;font-size:12px;font-weight:700;color:#0d9488;margin:0}` +
      `.title-page .doc-title{font-size:30px;font-weight:700;line-height:1.2;letter-spacing:-.02em;margin:16px auto 32px;max-width:32ch;border:0}` +
      `.title-page .meta{margin:0 auto;border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:14px;text-align:left}` +
      `.title-page .meta td{padding:8px 16px;border-bottom:1px solid #eef2f6}` +
      `.title-page .meta .k{font-weight:600;color:#64748b;white-space:nowrap}` +
      `.title-page .confidential{margin:40px auto 0;max-width:60ch;font-size:12px;font-style:italic;color:#94a3b8}` +
      // Table of contents
      `.toc{page-break-after:always;margin-bottom:48px}` +
      `.toc h2{font-size:20px;font-weight:700;letter-spacing:-.01em;margin:0 0 16px}` +
      `.toc ul{list-style:none;padding:0;margin:0}` +
      `.toc .toc-row{display:flex;align-items:baseline;gap:8px;font-family:Arial,Helvetica,sans-serif;padding:3px 0}` +
      `.toc .toc-section{font-weight:600;color:#0f172a;margin-top:8px}` +
      `.toc .toc-sub{padding-left:20px;font-size:14px;color:#475569}` +
      `.toc .num{color:#94a3b8;font-weight:600}` +
      `.toc .lbl{flex:0 1 auto}` +
      `.toc .dots{flex:1 1 auto;align-self:flex-end;margin-bottom:4px;border-bottom:1px dotted #cbd5e1}` +
      `.toc .page{flex:none;font-weight:600;color:#64748b}` +
      // Body
      `h2.sec-h{display:flex;gap:8px;font-size:24px;font-weight:700;letter-spacing:-.02em;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin:32px 0 16px;page-break-after:avoid}` +
      `h2.sec-h .n{color:#2563eb}` +
      `h3.sub-h{font-size:18px;font-weight:600;margin:18px 0 6px;page-break-after:avoid}` +
      `h3.sub-h .n{font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;color:#2563eb;background:rgba(37,99,235,.12);border-radius:4px;padding:1px 8px;margin-right:4px}` +
      `.content{font-size:16px;line-height:1.6;white-space:pre-wrap;margin:0 0 8px}` +
      `.undrafted{font-size:14px;font-style:italic;color:#94a3b8;margin:0 0 8px}` +
      `@page{margin:22mm 18mm;@bottom-center{content:counter(page)}}`
    );
  }

  private documentHtml(pages?: PageMap): string {
    return (
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(this.documentTitle())}</title>` +
      `<style>${this.documentCss()}</style></head><body><div class="wrap">` +
      this.titlePageHtml() +
      this.tableOfContentsHtml(pages) +
      this.assembleBody() +
      `</div></body></html>`
    );
  }

  private download(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
