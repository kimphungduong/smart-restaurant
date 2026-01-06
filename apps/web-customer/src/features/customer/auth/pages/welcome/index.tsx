import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';
import { WelcomeScreen } from './welcome-screen';

export default function WelcomePage() {

  const navigate = useNavigate();

  const handleLogin = () => {
    navigate(paths.auth.login);
  };

  const handleGoogleLogin = () => {
    // TODO: Implement Google OAuth
    console.log('Google login');
  };

  const handleContinueAsGuest = () => {
    navigate(paths.menu);
  };

  const handleClose = () => {
    // TODO: Handle close action
    console.log('Close');
  };

  return (
    <WelcomeScreen
      tableNumber="12"
      onLogin={handleLogin}
      onGoogleLogin={handleGoogleLogin}
      onContinueAsGuest={handleContinueAsGuest}
      onClose={handleClose}
    />
  );
}
