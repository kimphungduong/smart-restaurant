import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';
import { LanguageSelectionScreen } from './language-selection-screen';

export default function LanguageSelectionPage() {
  const navigate = useNavigate();

  const handleLanguageSelect = (language: string) => {
    // TODO: Save language preference to context/storage
    console.log('Selected language:', language);

    // Navigate to welcome/auth page first
    navigate(paths.auth.welcome);
  };

  return <LanguageSelectionScreen onLanguageSelect={handleLanguageSelect} />;
}
