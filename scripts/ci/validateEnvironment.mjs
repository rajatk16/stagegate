import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const EXPECTED_NODE_MAJOR = 24;
export const EXPECTED_NPM_VERSION = '11.19.0';

export const validateRuntimeVersion = ({ nodeVersion, npmVersion }) => {
  const errors = [];

  const normalizedNodeVersion = nodeVersion.replace(/^v/, '');

  const nodeMajor = Number(normalizedNodeVersion.split('.')[0]);

  if (nodeMajor !== EXPECTED_NODE_MAJOR) {
    errors.push(`Expected Node is ${EXPECTED_NODE_MAJOR}.x, received ${nodeVersion}`);
  }

  if (npmVersion !== EXPECTED_NPM_VERSION) {
    errors.push(`Expected npm ${EXPECTED_NPM_VERSION}, received ${npmVersion}`);
  }

  return errors;
};

export const validateCiEnvironment = ({ environment = process.env } = {}) => {
  const errors = [];

  if (environment['CI'] === 'true') {
    const forbiddenVariables = [
      'GOOGLE_APPLICATION_CREDENTIALS',
      'FIREBASE_TOKEN',
      'GOOGLE_OAUTH_ACCESS_TOKEN',
    ];

    for (const variable of forbiddenVariables) {
      if (environment[variable]) {
        errors.push(`Unexpected cloud credential in CI: ${variable}.`);
      }
    }
  }

  return errors;
};

const getNpmVersion = () => {
  const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

  return execFileSync(npmCommand, ['--version'], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
  }).trim();
};

export const main = () => {
  const nodeVersion = process.version;
  const npmVersion = getNpmVersion();

  const errors = [
    ...validateRuntimeVersion({
      nodeVersion,
      npmVersion,
    }),
    ...validateCiEnvironment(),
  ];

  console.log(`Node.js: ${nodeVersion}`);
  console.log(`npm: ${npmVersion}`);

  if (errors.length > 0) {
    for (const error of errors) {
      console.error(error);
    }

    process.exitCode = 1;

    return;
  }

  console.log('CI environment validation passed.');
};

const entrypoint = process.argv[1];

if (entrypoint && import.meta.url === pathToFileURL(entrypoint).href) {
  main();
}
