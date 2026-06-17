import { AppEnvironment } from './environment.model';

/** DEV — local Kari Platform services. */
export const environment: AppEnvironment = {
  production: false,
  name: 'dev',
  // Frontend-only: all data comes from `@mock`. No backend required.
  useMockData: true,
  apiBaseUrl: 'http://localhost:8001/api/v1',
  agentBaseUrl: 'http://localhost:8002/api/v1',
  keycloakUrl: 'http://localhost:8080',
  keycloakRealm: 'protocolgpt-dev',
  keycloakClientId: 'protocolgpt-angular',
};
