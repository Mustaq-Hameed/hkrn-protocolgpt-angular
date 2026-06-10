import { Pipe, PipeTransform } from '@angular/core';
import { AnyStatus, statusMeta } from '@shared/utils/status.util';

/** `status | sectionStatus` → human label (e.g. 'in_review' → 'In Review'). */
@Pipe({ name: 'sectionStatus' })
export class SectionStatusPipe implements PipeTransform {
  transform(value: AnyStatus): string {
    return statusMeta(value).label;
  }
}
