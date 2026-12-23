import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';

import accessibility from './oxlint.a11y.json' with { type: 'json' };
import baseConfig from './oxlint.rules.json' with { type: 'json' };


const hookName = '/^use[A-Z0-9]/';
const hookStatements = [
  `ExpressionStatement[expression.type=CallExpression][expression.callee.name=${hookName}]`,
  `ExpressionStatement[expression.type=CallExpression][expression.callee.object.name=React][expression.callee.property.name=${hookName}][expression.callee.computed=false]`,
];
const paddedDeclarator = [
  'VariableDeclarator[init.type=ArrowFunctionExpression]',
  'VariableDeclarator[init.type=FunctionExpression]',
  `VariableDeclarator[init.type=CallExpression][init.callee.name=${hookName}]`,
  `VariableDeclarator[init.type=CallExpression][init.callee.object.name=React][init.callee.property.name=${hookName}][init.callee.computed=false]`,
].join(', ');
const paddedDeclaration = `VariableDeclaration:has(> :matches(${paddedDeclarator}))`;
const statementsWithPadding = [
  'function',
  {
    selector:
      ':matches(ExportNamedDeclaration, ExportDefaultDeclaration)[declaration.type=FunctionDeclaration]',
  },
  { selector: hookStatements.join(', ') },
  { selector: paddedDeclaration },
  { selector: `ExportNamedDeclaration:has(> ${paddedDeclaration})` },
];

export default defineConfig({
  // TypeScript widens JSON rule tuples to arrays. Oxlint validates them when loading the config.
  extends: [accessibility, baseConfig] as unknown as OxlintConfig[],
  ignorePatterns: baseConfig.ignorePatterns,
  jsPlugins: [{ name: 'stylistic', specifier: '@stylistic/eslint-plugin' }],
  rules: {
    'stylistic/padding-line-between-statements': [
      'error',
      { blankLine: 'always', prev: '*', next: ['return', ...statementsWithPadding] },
      { blankLine: 'always', prev: statementsWithPadding, next: '*' },
    ],
  },
});
