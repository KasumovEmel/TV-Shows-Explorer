import { binding } from './request-target.mjs';


// Only direct forwarding is unambiguous. Decisions, conversions and sequencing need review.
function forwards(value) {
  switch (value.type) {
    case 'Identifier':
      return true;
    case 'MemberExpression':
      return !value.computed && forwards(value.object);
    case 'ObjectExpression':
      return value.properties.every(
        (field) => !field.computed && forwards(field.value ?? field.argument),
      );
    default:
      return false;
  }
}

export const taskForwarding = {
  create(context) {
    const file = context.filename.replaceAll('\\', '/');
    if (!/\/apps\/web\/src\/(?:.*\/)?logic\/tasks\//u.test('/' + file)) {
      return {};
    }
    const source = context.sourceCode;

    function check(node) {
      if (!node.body) {
        return;
      }
      let result = node.body;
      if (result.type === 'BlockStatement') {
        if (result.body.length !== 1 || result.body[0].type !== 'ReturnStatement') {
          return;
        }
        result = result.body[0].argument;
      }
      if (result?.type === 'AwaitExpression') {
        result = result.argument;
      }
      if (result?.type !== 'CallExpression' || !result.arguments.every(forwards)) {
        return;
      }
      const callee = result.callee;
      const identifier = callee.type === 'MemberExpression' ? callee.object : callee;
      if (identifier.type !== 'Identifier') {
        return;
      }
      const origin = binding({ source, identifier });
      if (origin?.parent?.source?.value === '~/api/generated/catalog') {
        context.report({
          node: result,
          message:
            'Task только передаёт аргументы в API. Вызови операцию из хука или Task, которая принимает решение.',
        });
      }
    }

    return {
      FunctionDeclaration(node) {
        if (node.parent.type === 'ExportNamedDeclaration') {
          check(node);
        }
      },
      ArrowFunctionExpression(node) {
        if (
          node.parent.type === 'VariableDeclarator' &&
          node.parent.parent.parent.type === 'ExportNamedDeclaration'
        ) {
          check(node);
        }
      },
    };
  },
};
