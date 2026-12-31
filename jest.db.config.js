const nextJest = require('next/jest');

const createJestConfig = nextJest({ dir: './' });

// The tests that use a real MongoDB: npm run test:db
/** @type {import('jest').Config} */
module.exports = createJestConfig({
  setupFiles: [
    '<rootDir>/jest.env.js',
    '<rootDir>/jest.db.env.js',
    '<rootDir>/jest.mocks.js',
  ],
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  testMatch: ['<rootDir>/__tests__/db/**/*.db.js'],
});
