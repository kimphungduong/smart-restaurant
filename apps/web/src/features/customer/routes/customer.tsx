import { useState } from 'react';
import LanguageSelection from './language-selection';
import CustomerMenu from './menu-order';

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);

  const handleLanguageSelect = (languageCode: string) => {
    setSelectedLanguage(languageCode);
  };

  const handleChangeLanguage = () => {
    setSelectedLanguage(null); // Reset to show language selection again
  };

  // Show language selection first
  if (!selectedLanguage) {
    return <LanguageSelection onLanguageSelect={handleLanguageSelect} />;
  }

  // Then show customer menu with selected language
  return (
    <CustomerMenu selectedLanguage={selectedLanguage} onChangeLanguage={handleChangeLanguage} />
  );
}
