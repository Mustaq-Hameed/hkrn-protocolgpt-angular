import { AppEnvironment } from './environment.model';

/** PRODUCTION — validated GxP environment. */
export const environment: AppEnvironment = {
  production: true,
  name: 'production',
  // Real backend expected in production — see @mock/README to integrate.
  useMockData: false,
  apiBaseUrl: 'https://api.protocolgpt.karithera.com/api/v1',
  agentBaseUrl: 'https://agent.protocolgpt.karithera.com/api/v1',
  keycloakUrl: 'https://auth.karithera.com',
  keycloakRealm: 'protocolgpt',
  keycloakClientId: 'protocolgpt-angular',
};
