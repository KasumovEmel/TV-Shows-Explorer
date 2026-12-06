import type { z } from 'zod';

import type { analyticsCursor } from './schema';


export type Cursor = z.infer<typeof analyticsCursor>;
