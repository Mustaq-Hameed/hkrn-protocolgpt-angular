/** A single entry in a section/protocol version history. */
export interface VersionEntry {
  readonly id: string;
  readonly label: string;
  readonly author: string;
  readonly createdAt: string;
  readonly summary?: string;
  readonly current: boolean;
}
