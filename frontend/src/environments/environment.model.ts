/** Strongly typed shape shared by every environment file (no `any`). */
export interface AppEnvironment {
  readonly production: boolean;
  readonly name: 'dev' | 'qa' | 'uat' | 'production';
  /**
   * When true the app runs entirely on `@mock` dummy data and never calls the
   * backend (frontend-only mode). Flip to false to use the real HTTP endpoints.
   */
  readonly useMockData: boolean;
  readonly apiBaseUrl: string;
  readonly agentBaseUrl: string;
  readonly keycloakUrl: string;
  readonly keycloakRealm: string;
  readonly keycloakClientId: string;
}
