import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTranslation } from "react-i18next";
import { Download, Share2 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile"; // Assuming this hook exists and works

type DeferredPrompt = Event & {
  prompt?: () => void;
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export function PWAInstallButton() {
  const { t } = useTranslation();
  const [deferredPrompt, setDeferredPrompt] = useState<DeferredPrompt | null>(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [showInstallInstructions, setShowInstallInstructions] = useState(false);
  const isMobile = useIsMobile(); // Use the hook to detect mobile
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent); // Removed && !window.MSStream
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

  // Check if the app is already installed
  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || (isIOS && (navigator as any).standalone)) {
      setIsAppInstalled(true);
    }

    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setDeferredPrompt(null); // Hide the install button if app is installed
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isIOS]);

  // Listen for beforeinstallprompt event
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as DeferredPrompt);
      setIsAppInstalled(false); // Ensure button shows if not installed
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt?.();
      const { outcome } = await deferredPrompt.userChoice!;
      console.log(`User response to the install prompt: ${outcome}`);
      if (outcome === 'accepted') {
        setIsAppInstalled(true);
      }
      setDeferredPrompt(null); // Clear the prompt whether accepted or dismissed
    } else if (isIOS && isSafari) {
      // For iOS Safari, show manual instructions
      setShowInstallInstructions(true);
    } else {
      // Fallback for other non-compatible browsers or if event not fired
      console.log("PWA installation not supported or prompt not available.");
      // Optionally, show a message to the user
    }
  };

  // Only show button if PWA is installable and not already installed
  if (isAppInstalled) {
    return null; // App is already installed, hide the button
  }

  // If on iOS Safari, and not installed, always show the button to trigger instructions
  if (isIOS && isSafari) {
    return (
      <>
        <Button variant="ghost" size="sm" onClick={() => setShowInstallInstructions(true)} className="flex items-center gap-1">
          <Download className="h-4 w-4" />
          <span className="hidden md:inline">{t('pwa.install_button_ios')}</span>
        </Button>

        <Dialog open={showInstallInstructions} onOpenChange={setShowInstallInstructions}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{t('pwa.ios_instructions_title')}</DialogTitle>
              <DialogDescription>
                {t('pwa.ios_instructions_description')}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex items-center space-x-3">
                <Share2 className="h-6 w-6 text-primary" />
                <p>{t('pwa.ios_step1')}</p>
              </div>
              <div className="flex items-center space-x-3">
                <img src="/icons/add-to-home-screen.png" alt="Add to Home Screen icon" className="h-6 w-6" /> {/* Placeholder for icon */}
                <p>{t('pwa.ios_step2')}</p>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {t('pwa.ios_note')}
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  // For other browsers (Android Chrome, Desktop Chrome/Edge)
  if (deferredPrompt) {
    return (
      <Button variant="ghost" size="sm" onClick={handleInstallClick} className="flex items-center gap-1">
        <Download className="h-4 w-4" />
        <span className="hidden md:inline">{t('pwa.install_button_generic')}</span>
      </Button>
    );
  }

  // If not installable and not iOS Safari (e.g., unsupported browser or desktop Firefox)
  return null; // Or a disabled button with a tooltip explaining why
}