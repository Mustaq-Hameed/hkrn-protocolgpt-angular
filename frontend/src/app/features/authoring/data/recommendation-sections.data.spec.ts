import { ProtocolSectionDef } from '../models/protocol-template.model';
import { PROTOCOL_SECTIONS } from './protocol-sections.data';
import { isRecommendationSubsection, sectionHasRecommendations } from './recommendation-sections.data';

const section = (id: string): ProtocolSectionDef => PROTOCOL_SECTIONS.find((s) => s.id === id)!;

describe('recommendation-sections mapping', () => {
  it('enables decision-making subsections', () => {
    expect(isRecommendationSubsection('1.3.1')).toBe(true); // Study Rationale
    expect(isRecommendationSubsection('3.7')).toBe(true); // Randomization
    expect(isRecommendationSubsection('10.3.2')).toBe(true); // Power Calculations
  });

  it('excludes descriptive scientific subsections', () => {
    expect(isRecommendationSubsection('1.1.1')).toBe(false); // Disease Overview
    expect(isRecommendationSubsection('1.2.2')).toBe(false); // Mechanism of Action
    expect(isRecommendationSubsection('9.1.1')).toBe(false); // AE Definition
    expect(isRecommendationSubsection('1.2.1')).toBe(false); // Product Description
  });

  it('enables Ethics, Data Handling and References subsections', () => {
    expect(isRecommendationSubsection('11.1')).toBe(true); // Declaration of Helsinki
    expect(isRecommendationSubsection('12.3')).toBe(true); // Electronic Data Capture
    expect(isRecommendationSubsection('15.1')).toBe(true); // Scientific References
  });

  it('flags sections that contain decision-making subsections', () => {
    expect(sectionHasRecommendations(section('s3'))).toBe(true);
    expect(sectionHasRecommendations(section('s1'))).toBe(true); // mixed (1.3/1.4)
  });

  it('flags Ethics, Data Handling and References sections as having recommendations', () => {
    expect(sectionHasRecommendations(section('s11'))).toBe(true); // Ethics
    expect(sectionHasRecommendations(section('s12'))).toBe(true); // Data Handling
    expect(sectionHasRecommendations(section('s15'))).toBe(true); // References
  });
});
