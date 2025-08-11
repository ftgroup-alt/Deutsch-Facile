import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="border-t">
      <div className="container py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-center md:text-left">
          <p className="text-sm font-semibold">{t('footer.app_name')}</p>
          <p className="text-xs text-muted-foreground">
            {t('footer.address')}
          </p>
        </div>
        <div className="text-center text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {t('footer.app_name')}. {t('footer.all_rights_reserved')}</p>
          <p>
            <Link to="/mentions-legales" className="hover:text-primary">{t('footer.legal_mentions')}</Link>
          </p>
          <p>
            <Link to="/telecharger-app" className="hover:text-primary">{t('footer.download_app')}</Link>
          </p>
        </div>
        <div className="text-center md:text-right text-xs text-muted-foreground">
            <p>careldjuitcha5@gmail.com</p>
            <p>+237 690 66 09 06</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;