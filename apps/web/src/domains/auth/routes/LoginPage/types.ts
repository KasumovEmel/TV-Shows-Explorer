import type { AccountControls, SubmitEmail } from '~/domains/auth/features/session';


export interface LoginPageProps {
  account: AccountControls;
  login: SubmitEmail;
}
