import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, UserCircle } from "lucide-react"; // Removed BookOpenCheck
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import GlobalSearch from "./GlobalSearch";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PWAInstallButton } from "./PWAInstallButton";
import React from "react";

const Header = () => {
  const { t } = useTranslation();
  const { isLoggedIn, user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const avatarUrlWithCacheBusting = user?.user_metadata?.avatar_url 
    ? `${user.user_metadata.avatar_url}?t=${Date.now()}` 
    : undefined;

  console.log("Header Avatar URL:", avatarUrlWithCacheBusting);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-auto flex items-center">
          <Link to="/" className="mr-6 flex items-center space-x-2">
            <img src="/logo.png" alt={t('header.app_name')} className="h-8 w-8" /> {/* Utilisation du logo */}
            <span className="hidden font-bold sm:inline-block">
              {t('header.app_name')}
            </span>
          </Link>
          <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
            <Link to="/" className="transition-colors hover:text-primary">{t('header.home')}</Link>
            <Link to="/cours" className="text-muted-foreground transition-colors hover:text-primary">{t('header.courses')}</Link>
            <Link to="/tests" className="text-muted-foreground transition-colors hover:text-primary">{t('header.tests')}</Link>
            <Link to="/contact" className="text-muted-foreground transition-colors hover:text-primary">{t('header.contact')}</Link>
          </nav>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-5 w-5" />
                <span className="sr-only">{t('header.open_menu')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <nav className="grid gap-6 text-lg font-medium">
                <Link to="/" className="flex items-center gap-2 text-lg font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                  <img src="/logo.png" alt={t('header.app_name')} className="h-8 w-8" /> {/* Utilisation du logo */}
                  <span>{t('header.app_name')}</span>
                </Link>
                <Link to="/" className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>{t('header.home')}</Link>
                <Link to="/cours" className="text-muted-foreground hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>{t('header.courses')}</Link>
                <Link to="/tests" className="text-muted-foreground hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>{t('header.tests')}</Link>
                <Link to="/contact" className="text-muted-foreground hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>{t('header.contact')}</Link>
                {isLoggedIn && (
                  <>
                    <Link to="/espace-utilisateur" className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>{t('header.my_account')}</Link>
                    <Button variant="ghost" onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="justify-start pl-0">{t('header.logout')}</Button>
                  </>
                )}
                {!isLoggedIn && (
                  <>
                    <Link to="/connexion" className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>{t('header.login')}</Link>
                    <Link to="/inscription" className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>{t('header.signup')}</Link>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
        
        <div className="flex flex-1 items-center justify-end space-x-2">
            <div className="hidden md:block">
              <GlobalSearch />
            </div>
            <PWAInstallButton />
            <LanguageSwitcher />
            <ThemeToggle />
            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage 
                        key={user?.user_metadata?.avatar_url || 'default-avatar'} 
                        src={avatarUrlWithCacheBusting} 
                        alt={user?.user_metadata?.pseudo || user?.email || t('header.user_fallback')} 
                        onError={(e) => {
                          console.error("AvatarImage: Erreur de chargement de l'image:", e.currentTarget.src, e);
                        }}
                        onLoadingStatusChange={(status) => {
                          console.log("AvatarImage: Statut de chargement:", status, "pour src:", avatarUrlWithCacheBusting);
                        }}
                      />
                      <AvatarFallback><UserCircle className="h-5 w-5" /></AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.user_metadata?.pseudo || user?.email}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/espace-utilisateur">{t('header.my_account')}</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={logout}>
                    {t('header.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden md:flex items-center space-x-2">
                <Button variant="secondary" asChild>
                    <Link to="/connexion">{t('header.login')}</Link>
                </Button>
                <Button asChild>
                    <Link to="/inscription">{t('header.signup')}</Link>
                </Button>
              </div>
            )}
        </div>
      </div>
    </header>
  );
};

export default Header;