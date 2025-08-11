const CACHE_NAME = 'german-learning-app-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/globals.css',
  '/src/App.tsx',
  '/src/components/Layout.tsx',
  '/src/components/Header.tsx',
  '/src/components/Footer.tsx',
  '/src/pages/Index.tsx',
  '/src/pages/Courses.tsx',
  '/src/pages/Tests.tsx',
  '/src/pages/Contact.tsx',
  '/src/pages/Login.tsx',
  '/src/pages/SignUp.tsx',
  '/src/pages/Legal.tsx',
  '/src/pages/CourseDetail.tsx',
  '/src/pages/LessonPage.tsx',
  '/src/pages/ForgotPassword.tsx',
  '/src/pages/ResendConfirmation.tsx',
  '/src/pages/UserAccount.tsx',
  '/src/pages/TestPage.tsx',
  '/src/pages/TestResultPage.tsx',
  '/src/pages/NotFound.tsx',
  '/src/pages/DownloadApp.tsx',
  '/src/components/HeroCarousel.tsx',
  '/src/components/LanguageSwitcher.tsx',
  '/src/components/GlobalSearch.tsx',
  '/src/components/UserProfileForm.tsx',
  '/src/components/CourseCardSkeleton.tsx',
  '/src/components/theme-toggle.tsx',
  '/src/components/theme-provider.tsx',
  '/src/components/PWAInstallButton.tsx',
  '/src/components/ui/button.tsx',
  '/src/components/ui/card.tsx',
  '/src/components/ui/input.tsx',
  '/src/components/ui/label.tsx',
  '/src/components/ui/select.tsx',
  '/src/components/ui/dropdown-menu.tsx',
  '/src/components/ui/sheet.tsx',
  '/src/components/ui/tabs.tsx',
  '/src/components/ui/progress.tsx',
  '/src/components/ui/separator.tsx',
  '/src/components/ui/avatar.tsx',
  '/src/components/ui/switch.tsx',
  '/src/components/ui/checkbox.tsx',
  '/src/components/ui/radio-group.tsx',
  '/src/components/ui/badge.tsx',
  '/src/components/ui/command.tsx',
  '/src/components/ui/dialog.tsx',
  '/src/components/ui/toast.tsx',
  '/src/components/ui/toaster.tsx',
  '/src/components/ui/sonner.tsx',
  '/src/components/ui/tooltip.tsx',
  '/src/components/ui/use-toast.ts',
  '/src/lib/utils.ts',
  '/src/lib/i18n.ts',
  '/src/lib/supabase.ts',
  '/src/utils/toast.ts',
  '/src/hooks/use-mobile.tsx',
  '/src/hooks/use-toast.ts',
  '/src/hooks/useAuth.ts',
  '/src/hooks/useTests.ts',
  '/src/types/test.ts',
  '/src/data/mock-tests.ts',
  '/locales/fr/translation.json',
  '/locales/en/translation.json',
  '/locales/de/translation.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-maskable-192x192.png',
  '/icons/icon-maskable-512x512.png',
  '/icons/add-to-home-screen.png',
  '/logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CACHE_VIDEO') {
    const videoUrl = event.data.url;
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) => {
        console.log('Service Worker: Caching video', videoUrl);
        return cache.add(videoUrl).then(() => {
          // Send a response back to the client
          event.source.postMessage({ type: 'VIDEO_CACHED', url: videoUrl, success: true });
        }).catch((error) => {
          console.error('Service Worker: Failed to cache video', videoUrl, error);
          event.source.postMessage({ type: 'VIDEO_CACHED', url: videoUrl, success: false, error: error.message });
        });
      })
    );
  }
});