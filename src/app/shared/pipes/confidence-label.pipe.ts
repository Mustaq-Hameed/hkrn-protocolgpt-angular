import { Pipe, PipeTransform } from '@angular/core';
import { confidenceTier } from '@shared/types/ai.model';

const LABELS = {
  high: 'High confidence',
  medium: 'Medium confidence',
  low: 'Low confidence',
} as const;

/** `score | confidenceLabel` → 'High confidence' | 'Medium confidence' | 'Low confidence'. */
@Pipe({ name: 'confidenceLabel' })
export class ConfidenceLabelPipe implements PipeTransform {
  transform(score: number): string {
    return LABELS[confidenceTier(score)];
  }
}
