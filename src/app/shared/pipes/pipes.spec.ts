import { SectionStatusPipe } from './section-status.pipe';
import { ConfidenceLabelPipe } from './confidence-label.pipe';
import { RelativeDatePipe } from './relative-date.pipe';

describe('shared pipes', () => {
  it('sectionStatus maps to a human label', () => {
    const pipe = new SectionStatusPipe();
    expect(pipe.transform('in_review')).toBe('In Review');
    expect(pipe.transform('locked')).toBe('Locked');
  });

  it('confidenceLabel bands by score', () => {
    const pipe = new ConfidenceLabelPipe();
    expect(pipe.transform(0.9)).toBe('High confidence');
    expect(pipe.transform(0.6)).toBe('Medium confidence');
    expect(pipe.transform(0.2)).toBe('Low confidence');
  });

  it('relativeDate handles empty and invalid input', () => {
    const pipe = new RelativeDatePipe();
    expect(pipe.transform('')).toBe('');
    expect(pipe.transform('not-a-date')).toBe('');
    expect(pipe.transform(new Date().toISOString())).toContain('ago');
  });
});
