import { posix } from 'node:path';


const branch = /^(?:modules\/[^/]+\/)?(?:routes|flows|features|components|ui-kit|lib)\/[^/]+/u;

function owner(path) {
  const name = path.replace(/(?:\.module\.css|\.tsx?)$/u, '');

  return branch.exec(name)?.[0] ?? /^modules\/[^/]+/u.exec(path)?.[0] ?? path.split('/')[0];
}

export const webBoundaries = {
  create(context) {
    const file = context.filename
      .replaceAll('\\', '/')
      .match(/(?:^|\/)apps\/web\/src\/(.+)$/u)?.[1];
    if (!file) {
      return {};
    }
    const current = owner(file);
    const isTask = /(?:^|\/)logic\/tasks\//u.test(file);
    const isLibrary = current.startsWith('lib/');

    function checkImport({ source }) {
      const name =
        source?.type === 'TemplateLiteral' && !source.expressions.length
          ? source.quasis[0].value.cooked
          : source?.value;
      if (typeof name !== 'string') {
        return;
      }
      if (isTask && /^(?:react|react-dom|wouter)(?:\/|$)/u.test(name)) {
        context.report({ node: source, message: 'Task должна выполняться без React и Router.' });

        return;
      }
      if (!(name.startsWith('~/') || name.startsWith('.'))) {
        return;
      }

      const isAlias = name.startsWith('~/');
      const target = isAlias
        ? posix.normalize(name.slice(2))
        : posix.join(posix.dirname(file), name);
      if (target.startsWith('../')) {
        return;
      }
      const entry = owner(target);
      if (isTask && /(?:^|\/)(?:logic\/hooks\/|usePresenter(?:\.|$))/u.test(target)) {
        context.report({ node: source, message: 'Передай входные данные в Task из Presenter.' });

        return;
      }
      if (
        isLibrary &&
        /^(?:App|routes|flows|features|components|ui-kit|modules|logic)(?:\/|$)/u.test(target)
      ) {
        context.report({ node: source, message: 'Передай данные в библиотеку через её контракт.' });

        return;
      }
      if (
        isLibrary &&
        file.startsWith(current + '/core/') &&
        target.startsWith(current + '/adapters/')
      ) {
        context.report({
          node: source,
          message: 'Ядро библиотеки не должно импортировать свой адаптер.',
        });

        return;
      }
      if (current === entry) {
        if (isAlias) {
          context.report({
            node: source,
            message: 'Внутри одной ветки используй относительный путь.',
          });
        }

        return;
      }

      if (
        current.startsWith('ui-kit/') &&
        /^(?:modules|routes|flows|features|components|api|App|logic)(?:\/|$)/u.test(target)
      ) {
        context.report({
          node: source,
          message: 'Передай данные и действия примитиву UI через props.',
        });
      } else if (!isAlias) {
        context.report({ node: source, message: 'Для другой ветки используй путь от ~/.' });
      } else if ((branch.test(target) || entry === 'App') && target !== entry) {
        context.report({ node: source, message: `Подключи публичный вход ~/${entry}.` });
      }
    }

    return {
      Program(node) {
        if (/^modules\/[^/]+\/(?:index\.tsx?$|lib\/)/u.test(file)) {
          context.report({ node, message: 'У модуля нет общего index.ts и своей папки lib/.' });
        }
        if (/^(?:app|domains|pages|App\/pages|modules\/[^/]+\/pages)\//u.test(file)) {
          context.report({
            node,
            message:
              'Используй App для оболочки, routes для экранов и modules для предметных областей.',
          });
        }
      },
      ImportDeclaration: checkImport,
      ImportExpression: checkImport,
      ExportNamedDeclaration: checkImport,
      ExportAllDeclaration: checkImport,
    };
  },
};
