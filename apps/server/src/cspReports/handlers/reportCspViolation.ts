import type { ReportCspViolationContext } from '../../generated/routes.context';


export function reportCspViolation(c: ReportCspViolationContext) {
  // URLs and script samples in the original browser report may contain private data.
  console.warn('CSP report:', c.req.valid('json')['csp-report']['effective-directive']);

  return c.body(null, 204);
}
