function collectProps({ pattern, props }) {
  for (const property of pattern.properties ?? []) {
    if (property.value?.type === 'Identifier') {
      props.add(property.value.name);
    }
  }
}

export const viewContracts = {
  create(context) {
    const file = context.filename.replaceAll('\\', '/');
    if (!/(?:^|\/)apps\/web\/src\/.*\/usePresenter\.[jt]sx?$/u.test(file)) {
      return {};
    }

    function checkPresenter(node) {
      const props = new Set();
      const setters = new Set();
      const input = node.params[0];
      if (input?.type === 'ObjectPattern') {
        collectProps({ pattern: input, props });
      }
      const parameter = input?.type === 'Identifier' ? input.name : undefined;

      function checkValue(value) {
        if (!value) {
          return;
        }
        if (value.type === 'ObjectExpression') {
          for (const field of value.properties) {
            checkValue(field.value ?? field.argument);
          }
        } else if (value.type === 'Identifier' && setters.has(value.name)) {
          context.report({
            node: value,
            message: 'Верни именованное действие вместо сеттера React.',
          });
        } else if (
          (value.type === 'Identifier' && (props.has(value.name) || value.name === parameter)) ||
          (parameter && value.type === 'MemberExpression' && value.object.name === parameter)
        ) {
          context.report({
            node: value,
            message: 'Неизменённые props читай непосредственно во View.',
          });
        }
      }

      if (node.body.type !== 'BlockStatement') {
        checkValue(node.body);

        return;
      }
      for (const statement of node.body.body) {
        if (statement.type === 'ReturnStatement') {
          checkValue(statement.argument);
        }
        if (statement.type !== 'VariableDeclaration') {
          continue;
        }
        for (const { id, init } of statement.declarations) {
          if (parameter && init?.name === parameter && id.type === 'ObjectPattern') {
            collectProps({ pattern: id, props });
          }
          if (id.type === 'ArrayPattern' && init?.callee?.name === 'useState' && id.elements[1]) {
            setters.add(id.elements[1].name);
          }
        }
      }
    }

    return {
      VariableDeclarator(node) {
        if (
          node.id.name === 'usePresenter' &&
          ['ArrowFunctionExpression', 'FunctionExpression'].includes(node.init?.type)
        ) {
          checkPresenter(node.init);
        }
      },
      FunctionDeclaration(node) {
        if (node.id?.name === 'usePresenter' && node.body) {
          checkPresenter(node);
        }
      },
    };
  },
};
