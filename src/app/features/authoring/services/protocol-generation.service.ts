import { Injectable } from '@angular/core';
import { FieldValue, ProtocolSectionDef, SubsectionDef } from '../models/protocol-template.model';

/** Normalized study inputs the generator narrates from. */
interface StudyInformation {
  readonly title: string;
  readonly protocolNumber: string;
  readonly indication: string;
  readonly population: string;
  readonly product: string;
  readonly phase: string;
  readonly design: string;
  readonly enrollment: string;
  readonly duration: string;
  readonly primaryEndpoint: string;
  readonly objectives: string;
}

const textValue = (
  values: Readonly<Record<string, FieldValue>>,
  id: string,
  fallback: string,
): string => {
  const value = values[id];
  if (typeof value === 'number') {
    return String(value);
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }
  return fallback;
};

const studyInformationFrom = (values: Readonly<Record<string, FieldValue>>): StudyInformation => ({
  title: textValue(values, 'si.protocolTitle', 'the planned clinical study'),
  protocolNumber: textValue(values, 'si.protocolNumber', 'protocol number pending'),
  indication: textValue(values, 'si.indication', 'the target indication'),
  population: textValue(values, 'si.targetPopulation', 'eligible participants'),
  product: textValue(values, 'si.productName', 'the investigational product'),
  phase: textValue(values, 'si.studyPhase', 'the selected phase'),
  design: textValue(values, 'si.studyDesign', 'the selected design'),
  enrollment: textValue(values, 'si.estimatedEnrollment', 'the planned sample size'),
  duration: textValue(values, 'si.studyDuration', 'the planned study duration'),
  primaryEndpoint: textValue(values, 'si.primaryEndpoint', 'the primary endpoint'),
  objectives: textValue(values, 'si.primaryObjective', 'the key study objectives'),
});

const VARIANT_INTROS: readonly string[] = [
  'This subsection describes',
  'The following narrative addresses',
  'In summary, this subsection covers',
  'This section provides a detailed account of',
];

/** One sentence per Excel topic, grounding the topic in the study context. */
const topicSentence = (topic: string, study: StudyInformation): string =>
  `${topic} is presented in the context of ${study.indication} and the investigational product ${study.product}.`;

/**
 * Document-based subsection generator (STORY-009). Produces a SINGLE narrative
 * for a subsection — the Excel topics (`subsection.fields` labels) are used as
 * content guidance, never rendered as separate editors.
 *
 * `mode` is `MockAI` (deterministic, study-grounded); production swaps in the
 * LLM behind the same contract.
 */
@Injectable({ providedIn: 'root' })
export class ProtocolGenerationService {
  readonly mode: 'MockAI' | 'LLM' = 'MockAI';

  subsectionNarrative(
    section: ProtocolSectionDef,
    subsection: SubsectionDef,
    values: Readonly<Record<string, FieldValue>>,
    variant: number,
  ): string {
    const study = studyInformationFrom(values);
    const title = subsection.title ?? section.title;
    const topics = (subsection.fields ?? []).map((f) => f.label);
    const intro = VARIANT_INTROS[((variant % VARIANT_INTROS.length) + VARIANT_INTROS.length) % VARIANT_INTROS.length];

    const lead = `${intro} ${title.toLowerCase()} for ${study.title} (${study.protocolNumber}), a ${study.phase} ${study.design.toLowerCase()} study in ${study.population} with ${study.indication}.`;
    const body =
      topics.length > 0
        ? ` ${topics.map((t) => topicSentence(t, study)).join(' ')}`
        : ` The narrative is grounded in the study's primary endpoint (${study.primaryEndpoint}) and objectives (${study.objectives}).`;

    return `${lead}${body}`;
  }
}
