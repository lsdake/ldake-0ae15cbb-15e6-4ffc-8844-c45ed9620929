module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '../..',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    'libs/auth/src/**/*.ts',
    '!libs/auth/src/index.ts',
  ],
  coverageDirectory: '../../coverage/libs/auth',
  moduleNameMapper: {
    '^data$': '<rootDir>/libs/data/src/index.ts',
  },
  globals: {
    'ts-jest': {
      tsconfig: {
        experimentalDecorators: true,
        emitDecoratorMetadata: true
      }
    }
  }
};
