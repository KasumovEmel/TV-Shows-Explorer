const typeFile = /(?:^|[/\\.])types\.[cm]?tsx?$|[/\\]types[/\\]|\.d\.[cm]?ts$/u;

export const typeFiles = {
  create(context) {
    if (typeFile.test(context.filename)) {
      return {};
    }

    const component = context.filename.match(/(?:^|[/\\])([A-Z]\w*)\.tsx$/u)?.[1];
    const references = new Map();
    const declarations = new Map();

    function enclosingType(node) {
      for (let parent = node; parent; parent = parent.parent) {
        if (parent.type === 'TSInterfaceDeclaration' || parent.type === 'TSTypeAliasDeclaration') {
          return parent.id.name;
        }
      }
    }

    function report(node) {
      if (component) {
        const name = enclosingType(node);
        if (name) {
          declarations.set(name, node);

          return;
        }
      }
      reject(node);
    }

    function reject(node) {
      context.report({
        node,
        message: 'Опиши тип в types.ts или в файле *.types.ts рядом с владельцем.',
      });
    }

    function union(node) {
      const members = node.types.filter(
        (type) => !['TSNullKeyword', 'TSUndefinedKeyword'].includes(type.type),
      );
      // An optional named type is still the same type; a union of domain values needs a name.
      if (members.length > 1 || members.some((type) => type.type === 'TSLiteralType')) {
        report(node);
      }
    }

    return {
      TSTypeReference(node) {
        if (!component) {
          return;
        }
        const name = enclosingType(node);
        if (name) {
          if (!references.has(name)) {
            references.set(name, new Set());
          }
          references.get(name).add(node.typeName.name);
        }
      },
      'Program:exit'() {
        // Only the local props contract and types it uses belong in a single-file View.
        const props = new Set([component + 'Props']);
        for (const name of props) {
          for (const dependency of references.get(name) ?? []) {
            props.add(dependency);
          }
        }
        for (const [name, node] of declarations) {
          if (!props.has(name)) {
            reject(node);
          }
        }
      },
      TSTypeAliasDeclaration: report,
      TSInterfaceDeclaration: report,
      TSEnumDeclaration: report,
      TSTypeLiteral: report,
      TSTupleType: report,
      TSFunctionType: report,
      TSIntersectionType: report,
      TSMappedType: report,
      TSConditionalType: report,
      TSUnionType: union,
    };
  },
};
