import { TestBed } from '@angular/core/testing';
import { ProtocolGenerationService } from './protocol-generation.service';
import { ProtocolSectionDef, SubsectionDef } from '../models/protocol-template.model';

const SECTION = { id: 's1', number: 1, title: 'Introduction', subsections: [] } as ProtocolSectionDef;
const SUB: SubsectionDef = {
  id: '1.1.1',
  number: '1.1.1',
  title: 'Disease Overview',
  fields: [
    { id: '1.1.1.patho', label: 'Pathophysiology', type: 'rich_text' },
    { id: '1.1.1.staging', label: 'Disease Staging', type: 'rich_text' },
  ],
};

describe('ProtocolGenerationService', () => {
  let service: ProtocolGenerationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProtocolGenerationService);
  });

  it('runs in MockAI mode', () => {
    expect(service.mode).toBe('MockAI');
  });

  it('produces a single narrative weaving the topics + study context', () => {
    const text = service.subsectionNarrative(
      SECTION,
      SUB,
      { 'si.protocolTitle': 'ACME-001', 'si.indication': 'NSCLC' },
      0,
    );
    expect(text).toContain('ACME-001');
    expect(text).toContain('NSCLC');
    // Excel topics are used as guidance and appear in the generated prose.
    expect(text).toContain('Pathophysiology');
    expect(text).toContain('Disease Staging');
  });

  it('varies wording by variant (Regenerate)', () => {
    const a = service.subsectionNarrative(SECTION, SUB, {}, 0);
    const b = service.subsectionNarrative(SECTION, SUB, {}, 1);
    expect(a).not.toBe(b);
  });
});
