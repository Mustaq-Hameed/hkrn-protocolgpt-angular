import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AiContextService } from './ai-context.service';
import { AuthoringStore } from '../stores/authoring.store';

describe('AiContextService', () => {
  let service: AiContextService;
  let authoring: InstanceType<typeof AuthoringStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(AiContextService);
    authoring = TestBed.inject(AuthoringStore);
  });

  it('lists only leaf subsections (those with fields)', () => {
    const leaves = service.leafSubsections('s1');
    expect(leaves.length).toBeGreaterThan(0);
    expect(leaves.every((s) => (s.fields?.length ?? 0) > 0)).toBe(true);
  });

  it('returns the first subsection id of a section', () => {
    expect(service.firstSubsectionId('s1')).toBe('1.1.1');
  });

  it('builds a subsection context', () => {
    const ctx = service.contextFor('1.1.1');
    expect(ctx?.sectionTitle).toContain('Introduction');
    expect(ctx?.subsectionTitle).toBe('Disease Overview');
    expect(ctx?.fields.length).toBeGreaterThan(0);
  });

  it('reflects current authored content (single subsection content key)', () => {
    authoring.setValue('1.1.1', '<p>Hello world</p>');
    expect(service.contextFor('1.1.1')?.currentContent).toContain('Hello world');
  });
});
