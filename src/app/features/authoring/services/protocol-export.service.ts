import { Injectable, inject } from '@angular/core';
import { FieldValue, flattenSubsections } from '../models/protocol-template.model';
import { AuthoringStore } from '../stores/authoring.store';

const escapeHtml = (value: string): string =>
  value.replace(/[&<>]/g, (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'));

/**
 * Assembles the authored protocol into a single document and exports it as PDF
 * (via the browser print dialog → Save as PDF) or Word (.doc). Real server-side
 * DOCX/PDF rendering is a backend concern (BRD Export Service); this gives a
 * working client-side export from the authored content.
 */
@Injectable({ providedIn: 'root' })
export class ProtocolExportService {
  private readonly authoring = inject(AuthoringStore);

  /** Export to PDF using the browser's print-to-PDF on the assembled document. */
  exportPdf(): void {
    const win = window.open('', '_blank');
    if (!win) {
      return;
    }
    win.document.write(this.documentHtml());
    win.document.close();
    win.focus();
    win.print();
  }

  /** Export to Word (.doc) — Word opens the HTML document natively. */
  exportWord(): void {
    const blob = new Blob([this.documentHtml()], { type: 'application/msword' });
    this.download(blob, `${this.fileBase()}.doc`);
  }

  /** Title page — protocol title + study metadata + confidentiality statement. */
  titlePageHtml(): string {
    const rows = (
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
      .map(([label, value]) => `<tr><td class="k">${label}</td><td>${escapeHtml(value)}</td></tr>`)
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

  /** Table of contents — sections and their first-level subsections. */
  tableOfContentsHtml(): string {
    const items: string[] = [];
    for (const section of this.authoring.sections()) {
      if (section.group === 'front-matter') {
        continue;
      }
      items.push(`<li class="toc-section">${section.number}. ${escapeHtml(section.title)}</li>`);
      for (const sub of section.subsections) {
        if (sub.number && sub.title) {
          items.push(`<li class="toc-sub">${sub.number} ${escapeHtml(sub.title)}</li>`);
        }
      }
    }
    return `<section class="toc"><h2>Table of Contents</h2><ul>${items.join('')}</ul></section>`;
  }

  /** Body HTML assembled from the authored protocol sections (no <html> wrapper). */
  assembleBody(): string {
    const values = this.authoring.values();
    const parts: string[] = [];
    for (const section of this.authoring.sections()) {
      if (section.group === 'front-matter') {
        continue;
      }
      parts.push(`<h2>${section.number}. ${escapeHtml(section.title)}</h2>`);
      for (const leaf of flattenSubsections(section.subsections)) {
        const heading = leaf.number ? `${leaf.number} ${leaf.title ?? ''}`.trim() : (leaf.title ?? '');
        parts.push(`<h3>${escapeHtml(heading)}</h3>`);
        parts.push(this.contentHtml(values[leaf.id]));
      }
    }
    return parts.join('\n');
  }

  private contentHtml(value: FieldValue | undefined): string {
    return typeof value === 'string' && value.trim().length > 0
      ? value
      : '<p><em>Not yet drafted.</em></p>';
  }

  private studyValue(id: string): string {
    const value = this.authoring.values()[id];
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

  private documentHtml(): string {
    return (
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(this.documentTitle())}</title>` +
      `<style>` +
      `body{font-family:Georgia,'Times New Roman',serif;color:#1a1a1a;max-width:820px;margin:40px auto;padding:0 24px;line-height:1.5}` +
      `h1{font-size:24px}h2{font-size:18px;margin-top:28px}h3{font-size:14px;color:#444;margin-top:18px}` +
      `.title-page{text-align:center;padding:120px 0;page-break-after:always}` +
      `.title-page .eyebrow{text-transform:uppercase;letter-spacing:.12em;color:#666;font-size:12px}` +
      `.title-page .doc-title{font-size:28px;border:0;margin:16px 0 40px}` +
      `.title-page .meta{margin:0 auto;border-collapse:collapse;text-align:left;font-size:13px}` +
      `.title-page .meta td{padding:4px 12px;border-bottom:1px solid #eee}` +
      `.title-page .meta .k{color:#666;font-weight:bold;white-space:nowrap}` +
      `.title-page .confidential{margin-top:48px;font-size:11px;color:#888;font-style:italic}` +
      `.toc{page-break-after:always}.toc h2{border-bottom:2px solid #333;padding-bottom:8px}` +
      `.toc ul{list-style:none;padding:0}` +
      `.toc .toc-section{font-weight:bold;margin-top:10px}.toc .toc-sub{margin-left:24px;color:#444;font-size:13px}` +
      `</style></head><body>` +
      this.titlePageHtml() +
      this.tableOfContentsHtml() +
      this.assembleBody() +
      `</body></html>`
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
