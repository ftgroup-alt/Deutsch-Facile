import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { isIOS, isMobile } from 'react-device-detect';
import { Share2, Download, Rocket, FileText, BarChart, Globe } from 'lucide-react'; // Ajout de FileText, BarChart, Globe
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: Array<string>;
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed',
    platform: string
  }>;
  prompt(): Promise<void>;
}

const DownloadApp = () => {
  const { t } = useTranslation();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosInstallModal, setShowIosInstallModal] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS && isMobile) {
      setShowIosInstallModal(true);
    } else if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        console.log('User accepted the A2HS prompt');
      } else {
        console.log('User dismissed the A2HS prompt');
      }
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t('download_app.title')}</h1>
        <p className="mt-2 max-w-2xl mx-auto text-muted-foreground">
          {t('download_app.subtitle')}
        </p>
        {(isMobile && (deferredPrompt || (isIOS && isMobile))) && (
          <Button onClick={handleInstallClick} className="mt-6 text-lg px-8 py-3">
            <Download className="mr-2 h-5 w-5" />
            {isIOS ? t('pwa.install_button_ios') : t('pwa.install_button_generic')}
          </Button>
        )}
      </section>

      <section className="mb-12">
        <h2 className="text-3xl font-semibold text-center mb-8">{t('download_app.why_install_title')}</h2>
        <p className="text-center text-muted-foreground mb-8">{t('download_app.why_install_description')}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 text-center">
            <CardHeader className="flex flex-col items-center p-0 mb-4">
              <Rocket className="h-12 w-12 text-primary mb-4" />
              <CardTitle className="text-xl">{t('download_app.benefit1')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-muted-foreground">{t('download_app.benefit1_description')}</p>
            </CardContent>
          </Card>
          <Card className="p-6 text-center">
            <CardHeader className="flex flex-col items-center p-0 mb-4">
              <FileText className="h-12 w-12 text-primary mb-4" />
              <CardTitle className="text-xl">{t('download_app.benefit2')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-muted-foreground">{t('download_app.benefit2_description')}</p>
            </CardContent>
          </Card>
          <Card className="p-6 text-center">
            <CardHeader className="flex flex-col items-center p-0 mb-4">
              <BarChart className="h-12 w-12 text-primary mb-4" />
              <CardTitle className="text-xl">{t('download_app.benefit3')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-muted-foreground">{t('download_app.benefit3_description')}</p>
            </CardContent>
          </Card>
          <Card className="p-6 text-center">
            <CardHeader className="flex flex-col items-center p-0 mb-4">
              <Globe className="h-12 w-12 text-primary mb-4" />
              <CardTitle className="text-xl">{t('download_app.benefit4')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-muted-foreground">{t('download_app.benefit4_description')}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="text-3xl font-semibold text-center mb-8">{t('download_app.how_to_install_title')}</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Android Instructions */}
          <div className="flex flex-col items-center text-center">
            <h3 className="text-2xl font-bold mb-4">{t('download_app.android_title')}</h3>
            <img src="/android-install.png" alt={t('download_app.android_visual_alt')} className="w-full max-w-xs rounded-lg shadow-lg mb-4" />
            <ol className="list-decimal list-inside text-left text-muted-foreground space-y-2">
              <li>{t('download_app.android_step1')}</li>
              <li>{t('download_app.android_step2')}</li>
            </ol>
            <p className="mt-4 text-sm text-muted-foreground italic">{t('download_app.android_note')}</p>
          </div>

          {/* iOS Instructions */}
          <div className="flex flex-col items-center text-center">
            <h3 className="text-2xl font-bold mb-4">{t('download_app.ios_title')}</h3>
            <img src="/ios-install.png" alt={t('download_app.ios_visual_alt')} className="w-full max-w-xs rounded-lg shadow-lg mb-4" />
            <ol className="list-decimal list-inside text-left text-muted-foreground space-y-2">
              <li>{t('download_app.ios_step1_full')} <Share2 className="inline-block h-4 w-4 align-text-bottom" aria-label={t('download_app.ios_share_icon_desc')} /></li>
              <li>{t('download_app.ios_step2_full')} <img src="/add-to-home-icon.png" alt={t('download_app.ios_add_to_home_icon_desc')} className="inline-block h-4 w-4 align-text-bottom" /></li>
            </ol>
            <p className="mt-4 text-sm text-muted-foreground italic">{t('download_app.ios_note_full')}</p>
          </div>

          {/* Desktop Instructions */}
          <div className="flex flex-col items-center text-center">
            <h3 className="text-2xl font-bold mb-4">{t('download_app.desktop_title')}</h3>
            <img src="/desktop-install.png" alt={t('download_app.desktop_visual_alt')} className="w-full max-w-xs rounded-lg shadow-lg mb-4" />
            <ol className="list-decimal list-inside text-left text-muted-foreground space-y-2">
              <li>{t('download_app.desktop_step1')}</li>
              <li>{t('download_app.desktop_step2')}</li>
            </ol>
            <p className="mt-4 text-sm text-muted-foreground italic">{t('download_app.desktop_note')}</p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section>
        <h2 className="text-3xl font-semibold text-center mb-8">{t('download_app.faq_title')}</h2>
        <div className="space-y-4">
          <Card className="p-4">
            <CardHeader className="p-0 mb-2">
              <CardTitle className="text-lg">{t('download_app.faq_q1_title')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-muted-foreground">{t('download_app.faq_q1_answer')}</p>
            </CardContent>
          </Card>
          <Card className="p-4">
            <CardHeader className="p-0 mb-2">
              <CardTitle className="text-lg">{t('download_app.faq_q2_title')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-muted-foreground">{t('download_app.faq_q2_answer')}</p>
            </CardContent>
          </Card>
          <Card className="p-4">
            <CardHeader className="p-0 mb-2">
              <CardTitle className="text-lg">{t('download_app.faq_q3_title')}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-muted-foreground">{t('download_app.faq_q3_answer')}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* iOS Install Modal */}
      <Dialog open={showIosInstallModal} onOpenChange={setShowIosInstallModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('pwa.ios_instructions_title')}</DialogTitle>
            <DialogDescription>
              {t('pwa.ios_instructions_description')}
            </DialogDescription>
          </DialogHeader>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>{t('pwa.ios_step1')} <Share2 className="inline-block h-4 w-4 align-text-bottom" /></li>
            <li>{t('pwa.ios_step2')}</li>
          </ol>
          <p className="mt-4 text-sm text-muted-foreground italic">{t('pwa.ios_note')}</p>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DownloadApp;