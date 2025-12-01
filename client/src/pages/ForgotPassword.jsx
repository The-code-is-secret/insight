import { ForgotPasswordForm } from '@components/auth';

function ForgotPassword() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-gray-900 dark:to-gray-800 px-4 py-12">
      <ForgotPasswordForm />
    </div>
  );
}

export default ForgotPassword;
