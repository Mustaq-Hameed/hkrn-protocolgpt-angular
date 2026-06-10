/** Strongly typed shape shared by every environment file (no `any`). */
export interface AppEnvironment {
  readonly production: boolean;
  readonly name: 'dev' | 'qa' | 'uat' | 'production';
  readonly apiBaseUrl: string;
  readonly agentBaseUrl: string;
  readonly keycloakUrl: string;
  readonly keycloakRealm: string;
  readonly keycloakClientId: string;
}
