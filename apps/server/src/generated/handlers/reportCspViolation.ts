import { createFactory } from 'hono/factory';
import { reportCspViolation } from '../../operations';
import type { ReportCspViolationContext } from '../routes.context';
import { zValidator } from '../routes.validator';
import { ReportCspViolationBody } from '../routes.zod';

const factory = createFactory();
export const reportCspViolationHandlers = factory.createHandlers(
  zValidator('json', ReportCspViolationBody),
  async (c: ReportCspViolationContext) => reportCspViolation(c),
);
