import { GuideSection } from './GuideSection';

export function GuideLogin() {
  return (
    <GuideSection
      step={1}
      title="Sign In"
      description="Click the Login button in the top-right corner. Enter your username and password in the dialog and click Sign In. You'll be taken to the Templates page."
      screenshots={[
        { src: '/assets/guide/login-dialog.png', alt: 'Login dialog' },
      ]}
    />
  );
}
