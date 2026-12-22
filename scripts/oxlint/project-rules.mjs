import { objectParameters } from './object-parameters.mjs';
import { publicEntries } from './public-entries.mjs';
import { requireRequestCatch } from './require-request-catch.mjs';
import { requireSharedRequest } from './require-shared-request.mjs';
import { taskForwarding } from './task-forwarding.mjs';
import { typeFiles } from './type-files.mjs';
import { viewContracts } from './view-contracts.mjs';
import { webBoundaries } from './web-boundaries.mjs';


const noNestedTernary = {
  create(context) {
    let depth = 0;

    return {
      ConditionalExpression(node) {
        if (depth > 0) {
          context.report({ node, message: 'Раздели вложенные тернарные выражения.' });
        }
        depth++;
      },
      'ConditionalExpression:exit'() {
        depth--;
      },
    };
  },
};

export default {
  meta: { name: 'project' },
  rules: {
    'object-parameters': objectParameters,
    'task-forwarding': taskForwarding,
    'type-files': typeFiles,
    'view-contracts': viewContracts,
    'public-entries': publicEntries,
    'web-boundaries': webBoundaries,
    'require-shared-request': requireSharedRequest,
    'no-nested-ternary': noNestedTernary,
    'require-request-catch': requireRequestCatch,
  },
};
