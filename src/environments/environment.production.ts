import { AppEnvironment } from './environment.model';

/** PRODUCTION — validated GxP environment. */
export const environment: AppEnvironment = {
  production: true,
  name: 'production',
  apiBaseUrl: 'https://api.protocolgpt.karithera.com/api/v1',
  agentBaseUrl: 'https://agent.protocolgpt.karithera.com/api/v1',
  keycloakUrl: 'https://auth.karithera.com',
  keycloakRealm: 'protocolgpt',
  keycloakClientId: 'protocolgpt-angular',
};
