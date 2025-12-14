import { useNavigate } from 'react-router-dom';
import { WelcomeScreen } from './welcome-screen';

export default function WelcomePage() {
  const _navigate = useNavigate();

  const handleLogin = () => {
    // TODO: Navigate to customer login page
    console.log('Navigate to login');
  };

  const handleGoogleLogin = () => {
    // TODO: Implement Google OAuth
    console.log('Google login');
  };

  const handleContinueAsGuest = () => {
    // TODO: Navigate to menu without login
    console.log('Continue as guest');
    // navigate to menu or language selection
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
