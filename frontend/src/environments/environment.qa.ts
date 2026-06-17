import { AppEnvironment } from './environment.model';

/** QA — integration test environment. */
export const environment: AppEnvironment = {
  production: false,
  name: 'qa',
  useMockData: true,
  apiBaseUrl: 'https://qa-api.protocolgpt.karithera.com/api/v1',
  agentBaseUrl: 'https://qa-agent.protocolgpt.karithera.com/api/v1',
  keycloakUrl: 'https://qa-auth.karithera.com',
  keycloakRealm: 'protocolgpt-qa',
  keycloakClientId: 'protocolgpt-angular',
};
