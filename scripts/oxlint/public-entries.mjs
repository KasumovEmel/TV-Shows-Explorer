const presenter = /(?:^|\/)usePresenter(?:\.[jt]sx?)?$/u;

export const publicEntries = {
  create(context) {
    const file = context.filename.replaceAll('\\', '/');
    if (!/(?:^|\/)apps\/web\/src\/.*\/index\.[jt]sx?$/u.test(file)) {
      return {};
    }
    const privateNames = new Set(['usePresenter']);
    const exports = [];

    function reject(node) {
      context.report({
        node,
        message:
          'Экспортируй только именованные публичные операции, View и типы. Presenter остаётся внутри компонента.',
      });
    }

    return {
      ImportDeclaration(node) {
        for (const specifier of node.specifiers) {
          if (presenter.test(node.source.value) || specifier.imported?.name === 'usePresenter') {
            privateNames.add(specifier.local.name);
          }
        }
      },
      ExportAllDeclaration: reject,
      ExportDefaultDeclaration: reject,
      ExportNamedDeclaration(node) {
        if (presenter.test(node.source?.value) || node.declaration?.id?.name === 'usePresenter') {
          reject(node);

          return;
        }
        exports.push(...node.specifiers);
      },
      'Program:exit'() {
        for (const specifier of exports) {
          if (
            privateNames.has(specifier.local?.name) ||
            specifier.exported.name === 'usePresenter'
          ) {
            reject(specifier);
          }
        }
      },
    };
  },
};
