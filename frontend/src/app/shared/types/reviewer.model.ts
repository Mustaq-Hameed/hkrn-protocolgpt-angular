/** A person who can be assigned as an SME or reviewer on a protocol. */
export interface Reviewer {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  /** Two-letter monogram for avatars. */
  readonly initials: string;
}
