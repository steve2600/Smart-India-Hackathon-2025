import React from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from 'react-native-paper';

const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  return (
    <View style={{ flexDirection: 'row' }}>
      <Button onPress={() => i18n.changeLanguage('en')}>EN</Button>
      <Button onPress={() => i18n.changeLanguage('hi')}>HI</Button>
      <Button onPress={() => i18n.changeLanguage('as')}>AS</Button>
      <Button onPress={() => i18n.changeLanguage('bn')}>BN</Button>
    </View>
  );
};

export default LanguageSwitcher;
