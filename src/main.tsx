import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
import i18n from "./lib/i18n"; // Import i18next instance
import { I18nextProvider } from "react-i18next"; // Import I18nextProvider
import React from "react"; // Import React for useState and useEffect

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// Create a root component that waits for i18n to be initialized
const Root = () => {
  const [i18nReady, setI18nReady] = React.useState(false);

  React.useEffect(() => {
    if (i18n.isInitialized) {
      setI18nReady(true);
    } else {
      i18n.on('initialized', () => {
        setI18nReady(true);
      });
    }
  }, []);

  if (!i18nReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Chargement des traductions...</p>
      </div>
    );
  }

  return (
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  );
};

createRoot(document.getElementById("root")!).render(<Root />);