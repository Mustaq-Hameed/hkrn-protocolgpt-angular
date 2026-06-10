import { Injectable, inject } from '@angular/core';
import { ProjectStore } from '@stores/project.store';
import { FieldValue, ProtocolSectionDef, SubsectionDef, flattenSubsections } from '../models/protocol-template.model';
import { SubsectionContext, SubsectionOption } from '../models/subsection-context.model';
import { AuthoringStore } from '../stores/authoring.store';

function fieldText(value: FieldValue | undefined): string {
  if (typeof value === 'string') {
    return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  if (typeof value === 'number') {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map((row) => Object.values(row).join(' ').trim()).filter(Boolean).join('\n');
  }
  return '';
}

/**
 * Assembles the context the AI workspace is grounded in: the active section,
 * active subsection, current generated content, study information and project
 * metadata (STORY-007 context awareness).
 */
@Injectable({ providedIn: 'root' })
export class AiContextService {
  private readonly authoring = inject(AuthoringStore);
  private readonly projects = inject(ProjectStore);

  /** Leaf subsections (those that hold fields) for a section. */
  leafSubsections(sectionId: string): readonly SubsectionDef[] {
    const section = this.authoring.sections().find((s) => s.id === sectionId);
    if (!section) {
      return [];
    }
    return flattenSubsections(section.subsections).filter((s) => (s.fields?.length ?? 0) > 0);
  }

  subsectionOptions(sectionId: string): readonly SubsectionOption[] {
    return this.leafSubsections(sectionId).map((s) => ({
      id: s.id,
      label: s.number ? `${s.number} ${s.title ?? ''}`.trim() : (s.title ?? s.id),
    }));
  }

  firstSubsectionId(sectionId: string): string | null {
    return this.leafSubsections(sectionId)[0]?.id ?? null;
  }

  locate(subsectionId: string): { section: ProtocolSectionDef; subsection: SubsectionDef } | null {
    for (const section of this.authoring.sections()) {
      const subsection = flattenSubsections(section.subsections).find((s) => s.id === subsectionId);
      if (subsection) {
        return { section, subsection };
      }
    }
    return null;
  }

  contextFor(subsectionId: string): SubsectionContext | null {
    const found = this.locate(subsectionId);
    if (!found) {
      return null;
    }
    const { section, subsection } = found;
    const values = this.authoring.values();
    // Document-based: the subsection's content lives under a single key (its id).
    const currentContent = fieldText(values[subsection.id]);

    return {
      sectionId: section.id,
      sectionNumber: section.number,
      sectionTitle: section.title,
      subsectionId: subsection.id,
      subsectionNumber: subsection.number,
      subsectionTitle: subsection.title ?? section.title,
      fields: subsection.fields ?? [],
      currentContent,
      studyTitle: this.studyValue('si.protocolTitle', 'the planned study'),
      indication: this.studyValue('si.indication', 'the target indication'),
      projectName: this.projects.projects()[0]?.title ?? 'Protocol',
    };
  }

  private studyValue(id: string, fallback: string): string {
    const v = this.authoring.values()[id];
    return typeof v === 'string' && v.trim().length > 0 ? v.trim() : fallback;
  }
}
