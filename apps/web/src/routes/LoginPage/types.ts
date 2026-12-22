import type { AccountControls, SubmitEmail } from '~/features/session';


export interface LoginPageProps {
  account: AccountControls;
  login: SubmitEmail;
}
