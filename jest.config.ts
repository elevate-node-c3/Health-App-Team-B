import type { Config } from 'jest';
import { pathsToModuleNameMapper } from 'ts-jest';
import ts from 'typescript';

// Path aliases live in tsconfig.paths.json (pulled in via `extends`), so the config is
// fully parsed — `extends` included — instead of reading tsconfig.json's raw JSON.
const { config: rawTsconfig } = ts.readConfigFile('./tsconfig.json', ts.sys.readFile);
const { options } = ts.parseJsonConfigFileContent(rawTsconfig, ts.sys, '.');
const paths = options.paths ?? {};

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    // tsconfig.spec.json only adds the `rootDir` TypeScript 6 requires.
    '^.+\\.(t|j)s$': ['ts-jest', { tsconfig: 'tsconfig.spec.json' }],
  },
  moduleNameMapper: pathsToModuleNameMapper(paths, { prefix: '<rootDir>/' }),
  collectCoverageFrom: [
    'src/**/*.(t|j)s',
    'libs/**/*.(t|j)s',
    'apps/**/*.(t|j)s',
  ],
  coverageDirectory: './coverage',
  testEnvironment: 'node',
};

export default config;
