/**
 * Central place for environment-specific settings.
 * Every value can be overridden with an environment variable, e.g.
 *   BASE_URL=https://automationintesting.online npx playwright test
 */
export const env = {
  baseUrl: process.env.BASE_URL ?? 'https://automationintesting.online',
  adminUser: process.env.ADMIN_USER ?? 'admin',
  adminPassword: process.env.ADMIN_PASSWORD ?? 'password',
};
