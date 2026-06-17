import { AppEnvironment } from './environment.model';

/** UAT — user acceptance / validation environment (21 CFR Part 11 evidence runs). */
export const environment: AppEnvironment = {
  production: false,
  name: 'uat',
  useMockData: true,
  apiBaseUrl: 'https://uat-api.protocolgpt.karithera.com/api/v1',
  agentBaseUrl: 'https://uat-agent.protocolgpt.karithera.com/api/v1',
  keycloakUrl: 'https://uat-auth.karithera.com',
  keycloakRealm: 'protocolgpt-uat',
  keycloakClientId: 'protocolgpt-angular',
};
