import {
  constants,
  copyFileSync,
  lstatSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';


const assets = new URL('../assets/oxc/', import.meta.url);
const scripts = {
  format: 'oxfmt --write',
  'format:check': 'oxfmt --check',
  lint: 'oxlint --deny-warnings',
};
const devDependencies = {
  '@stylistic/eslint-plugin': '5.10.0',
  oxfmt: '0.81.0',
  oxlint: '1.96.0',
  'oxlint-tsgolint': '7.0.2009',
};

function prepareSetup() {
  if (!lstatSync('package.json', { throwIfNoEntry: false })?.isFile()) {
    throw new Error('Run setup in the app directory containing package.json.');
  }

  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) {
    throw new Error('Expected an object in package.json.');
  }

  // Keep auto-discovered config names out of the skill and preserve the app's module system.
  const entry = pkg.type === 'module' ? 'oxlint.config.ts' : 'oxlint.config.mts';
  const files = {
    '.oxfmtrc.json': 'oxfmtrc.json',
    [entry]: 'oxlint.ts',
    'oxlint.rules.json': 'oxlint.rules.json',
    'oxlint.a11y.json': 'oxlint.a11y.json',
  };
  const conflicts = readdirSync('.').filter(
    (name) =>
      Object.hasOwn(files, name.toLowerCase()) ||
      /^(?:\.ox(?:fmt|lint)rc|ox(?:fmt|lint)\.config)(?:\.|$)/i.test(name),
  );

  for (const [section, entries] of Object.entries({ scripts, devDependencies })) {
    pkg[section] ??= {};
    if (typeof pkg[section] !== 'object' || Array.isArray(pkg[section])) {
      throw new Error('Expected an object for package.json ' + section);
    }

    for (const [key, value] of Object.entries(entries)) {
      if (Object.hasOwn(pkg[section], key) && pkg[section][key] !== value) {
        conflicts.push(section + '.' + key);
      }
      if (section === 'devDependencies' && pkg.dependencies?.[key]) {
        conflicts.push('dependencies.' + key);
      }
      pkg[section][key] = value;
    }
  }

  if (conflicts.length) {
    throw new Error('No files changed. Merge these settings manually — ' + conflicts.join(', '));
  }

  return { files, manifest: JSON.stringify(pkg, null, 2) + '\n' };
}

try {
  const { files, manifest } = prepareSetup();
  for (const file of Object.values(files)) {
    if (!lstatSync(new URL(file, assets)).isFile()) {
      throw new Error('Missing configuration file ' + file);
    }
  }
  for (const [target, file] of Object.entries(files)) {
    copyFileSync(new URL(file, assets), target, constants.COPYFILE_EXCL);
  }
  writeFileSync('package.json', manifest);
  console.log('Added Oxfmt and Oxlint. Run pnpm install, pnpm format:check and pnpm lint.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
