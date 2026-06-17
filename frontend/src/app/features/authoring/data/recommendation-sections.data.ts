import { ProtocolSectionDef, flattenSubsections } from '../models/protocol-template.model';

/**
 * Leaf subsection IDs that surface AI recommendations (PGPT-STORY-RECOMMENDATION-
 * MAPPING-001). These are the protocol decision-making subsections. Everything
 * not listed here is descriptive scientific content → Generate (+ Ask AI) only,
 * with NO recommendation panel.
 */
export const RECOMMENDATION_SUBSECTION_IDS: ReadonlySet<string> = new Set<string>([
  // 1.3 Scientific Rationale · 1.4 Quality by Design
  '1.3.1', '1.3.2', '1.3.3', '1.4.1', '1.4.2',
  // 2 Study Objectives and Endpoints
  '2.1.1', '2.1.2', '2.2.1', '2.2.2', '2.3.1', '2.3.2', '2.3.3',
  '2.4.1', '2.4.2', '2.4.3', '2.4.4', '2.4.5', '2.4.6', '2.4.7', '2.4.8',
  // 3 Study Design (all decision-making)
  '3.1', '3.2', '3.3.1', '3.3.2', '3.3.3', '3.3.4', '3.3.5', '3.4.1', '3.4.2',
  '3.5', '3.6', '3.7', '3.8', '3.9', '3.11.1', '3.11.2', '3.11.3',
  '3.14.1', '3.14.2', '3.14.3', '3.16.1', '3.16.2', '3.16.3',
  // 4 Study Population
  '4.1', '4.2', '4.5', '4.7',
  // 5 Enrollment and Randomization
  '5.5', '5.8',
  // 6 Study Treatment
  '6.2', '6.3',
  // 7 Concomitant Medications and Procedures
  '7.1', '7.2', '7.3',
  // 8 Study Assessments
  '8.1', '8.2.1', '8.2.2', '8.2.3', '8.2.4', '8.4.1', '8.4.2', '8.4.3', '8.6.1', '8.6.2', '8.6.3',
  // 9 Safety — Safety Monitoring
  '9.11.1', '9.11.2', '9.11.3', '9.11.4',
  // 10 Statistical Methods (all decision-making)
  '10.2.1', '10.2.2', '10.2.3', '10.2.4', '10.3.1', '10.3.2', '10.4', '10.12.1', '10.12.2', '10.13',
  // 11 Ethical and Regulatory Considerations
  '11.1', '11.3', '11.5', '11.8',
  // 12 Data Handling and Record Keeping
  '12.1', '12.3', '12.6',
  // 13 Quality Management and Quality Assurance
  '13.1', '13.2', '13.4',
  // 14 Administrative — committees, amendments, termination
  '14.4.1', '14.4.2', '14.4.3', '14.5', '14.9',
  // 15 References
  '15.1', '15.2', '15.3',
]);

/** True when a subsection surfaces recommendations (decision-making content). */
export function isRecommendationSubsection(id: string): boolean {
  return RECOMMENDATION_SUBSECTION_IDS.has(id);
}

/** True when a section has at least one recommendation-enabled subsection. */
export function sectionHasRecommendations(section: ProtocolSectionDef): boolean {
  return flattenSubsections(section.subsections).some((s) => RECOMMENDATION_SUBSECTION_IDS.has(s.id));
}
