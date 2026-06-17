import { Reviewer } from '@shared/types/reviewer.model';

/** Available SMEs / reviewers (mock directory — swap for the tenant's user list). */
export const REVIEWERS: readonly Reviewer[] = [
  { id: 'rv-mara', name: 'Mara Vos', role: 'Regulatory Affairs Lead', initials: 'MV' },
  { id: 'rv-reza', name: 'Reza Khan', role: 'Biostatistics SME', initials: 'RK' },
  { id: 'rv-sofia', name: 'Dr. Sofia Marenco', role: 'Principal Investigator', initials: 'SM' },
  { id: 'rv-noah', name: 'Noah Adeyemi', role: 'Pharmacovigilance SME', initials: 'NA' },
  { id: 'rv-lena', name: 'Dr. Lena Fischer', role: 'Clinical Pharmacology SME', initials: 'LF' },
  { id: 'rv-avery', name: 'Avery Lindgren', role: 'Medical Writer', initials: 'AL' },
];
