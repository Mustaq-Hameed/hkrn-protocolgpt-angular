import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProtocolExportService } from './protocol-export.service';
import { AuthoringStore } from '../stores/authoring.store';

describe('ProtocolExportService', () => {
  let service: ProtocolExportService;
  let authoring: InstanceType<typeof AuthoringStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(ProtocolExportService);
    authoring = TestBed.inject(AuthoringStore);
  });

  it('builds a title page with the protocol title and study metadata', () => {
    authoring.setValue('si.protocolTitle', 'My Stargardt Protocol');
    authoring.setValue('si.indication', 'Stargardt Disease');
    authoring.setValue('si.productName', 'Emixustat');
    const title = service.titlePageHtml();
    expect(title).toContain('Clinical Trial Protocol');
    expect(title).toContain('My Stargardt Protocol');
    expect(title).toContain('Stargardt Disease');
    expect(title).toContain('Emixustat');
    expect(title).toContain('Confidential');
  });

  it('falls back to a disease/phase title when no protocol title is set', () => {
    authoring.setValue('si.indication', 'Stargardt Disease');
    authoring.setValue('si.studyPhase', 'Phase 2');
    const title = service.titlePageHtml();
    expect(title).toContain('A Phase 2 Study in Stargardt Disease');
    expect(title).not.toContain('>Clinical Protocol<');
  });

  it('builds a table of contents listing the protocol sections', () => {
    const toc = service.tableOfContentsHtml();
    expect(toc).toContain('Table of Contents');
    expect(toc).toContain('1. Introduction (Background &amp; Rationale)');
    expect(toc).toContain('15. References');
    expect(toc).toContain('Disease Overview'); // leaf subsection (matches the preview)
  });

  it('includes estimated page numbers in the table of contents when provided', () => {
    const toc = service.tableOfContentsHtml(new Map([['s1', 3]]));
    expect(toc).toContain('<span class="page">3</span>');
  });

  it('assembles the section body from authored content', () => {
    authoring.setValue('1.1.1', 'Drafted overview.');
    const body = service.assembleBody();
    expect(body).toContain('Introduction (Background &amp; Rationale)');
    expect(body).toContain('Drafted overview.');
  });

  it('marks undrafted subsections in the export', () => {
    const body = service.assembleBody();
    expect(body).toContain('Not yet drafted.');
  });

  it('exportWord triggers a .doc download', () => {
    const click = spyOn(HTMLAnchorElement.prototype, 'click');
    service.exportWord();
    expect(click).toHaveBeenCalled();
  });
});
