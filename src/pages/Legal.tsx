import { useTranslation } from "react-i18next";

const Legal = () => {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto px-4 py-12 prose dark:prose-invert max-w-4xl">
      <h1>{t('legal.title')}</h1>
      <p>
        {t('legal.intro')}
      </p>
      
      <h2>{t('legal.site_edition_title')}</h2>
      <p>
        {t('legal.site_edition_desc')}
      </p>
      <p>
        {t('legal.publisher')}
      </p>

      <h2>{t('legal.hosting_title')}</h2>
      <p>
        {t('legal.hosting_desc')}
      </p>

      <h2>{t('legal.contact_title')}</h2>
      <ul>
        <li>{t('legal.contact_email')} careldjuitcha5@gmail.com</li>
        <li>{t('legal.contact_phone')} +237 690 66 09 06</li>
      </ul>

      <h2>{t('legal.personal_data_title')}</h2>
      <p>
        {t('legal.personal_data_desc1')}
      </p>
      <p>
        {t('legal.personal_data_desc2')}
      </p>

      <h2>{t('legal.intellectual_property_title')}</h2>
      <p>
        {t('legal.intellectual_property_desc')}
      </p>
    </div>
  );
};

export default Legal;