import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../contexts/LanguageContext';

export const LanguageTest: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { language, isRTL } = useLanguage();

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <h3 className="font-bold mb-2">Language Test Component</h3>
      <div className="space-y-2 text-sm">
        <p><strong>i18n.language:</strong> {i18n.language}</p>
        <p><strong>Context language:</strong> {language}</p>
        <p><strong>isRTL:</strong> {isRTL ? 'true' : 'false'}</p>
        <p><strong>Document dir:</strong> {document.documentElement.dir}</p>
        <p><strong>Document lang:</strong> {document.documentElement.lang}</p>
        <hr />
        <p><strong>Translation test:</strong></p>
        <p>English: {t('rewards.title')}</p>
        <p>Loading: {t('common.loading')}</p>
        <p>Points: {t('common.points')}</p>
      </div>
    </div>
  );
};
