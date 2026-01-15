module.exports = {
  projects: [
    '<rootDir>/apps/api',
    '<rootDir>/apps/dashboard',
    '<rootDir>/libs/auth',
  ],
  coverageDirectory: '<rootDir>/coverage',
  collectCoverageFrom: [
    '**/*.{ts,tsx}',
    '!**/node_modules/**',
    '!**/dist/**',
    '!**/*.d.ts',
    '!**/test-rbac.ts',
  ],
};
