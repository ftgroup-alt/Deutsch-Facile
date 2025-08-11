import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { supabase } from "@/lib/supabase";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/components/theme-provider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";
import { showSuccess, showError, showLoading, dismissToast } from "@/utils/toast"; // Import sonner utility toasts

export function UserProfileForm() {
  const { user, loading, logout, refreshUser } = useAuth(); // Get refreshUser
  const { i18n, t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  // Initialize with cache-busting if URL exists
  const [profilePicture, setProfilePicture] = useState<string | null>(
    user?.user_metadata?.avatar_url ? `${user.user_metadata.avatar_url}?t=${Date.now()}` : null
  );
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    // Update profilePicture state when user object from useAuth changes,
    // ensuring cache-busting is applied here too.
    if (user?.user_metadata?.avatar_url) {
      const currentUrl = profilePicture?.split('?')[0]; // Get URL without timestamp
      if (user.user_metadata.avatar_url !== currentUrl) {
        setProfilePicture(`${user.user_metadata.avatar_url}?t=${Date.now()}`);
      }
    } else if (profilePicture !== null) {
      setProfilePicture(null); // Clear if no avatar_url
    }
  }, [user?.user_metadata?.avatar_url]);


  const profileFormSchema = z.object({
    pseudo: z.string().min(2, { message: t("validation.pseudo_min_length") }).optional(),
  });

  const passwordFormSchema = z.object({
    password: z.string().min(6, { message: t("validation.password_min_length") }),
  });

  const profileForm = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      pseudo: user?.user_metadata?.pseudo || "",
    },
  });

  const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      password: "",
    },
  });

  const handleUpdateProfile = async (values: z.infer<typeof profileFormSchema>) => {
    setIsSaving(true);
    const { error } = await supabase.auth.updateUser({
      data: { pseudo: values.pseudo },
    });
    setIsSaving(false);
    if (error) {
      showError(error.message);
    } else {
      showSuccess(t("toast.profile_updated_description"));
      await refreshUser(); // Refresh user after pseudo update
    }
  };

  const handleChangePassword = async (values: z.infer<typeof passwordFormSchema>) => {
    setIsSaving(true);
    const { error } = await supabase.auth.updateUser({
      password: values.password,
    });
    setIsSaving(false);
    if (error) {
      showError(error.message);
    } else {
      showSuccess(t("toast.password_updated_description"));
      passwordForm.reset(); // Clear password field
    }
  };

  const handleLanguageChange = (lng: string) => {
    i18n.changeLanguage(lng);
    showSuccess(t("toast.language_changed_description", { lang: t(`language.${lng}`) }));
  };

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    showSuccess(t("toast.theme_changed_description", { newTheme: t(`theme.${newTheme}`) }));
  };

  const handleProfilePictureChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) {
      showError(t("toast.profile_upload_not_logged_in"));
      return;
    }

    if (!event.target.files || event.target.files.length === 0) {
      return;
    }

    const file = event.target.files[0];
    setIsUploadingImage(true);
    const loadingToastId = showLoading(t("toast.profile_upload_in_progress_description"));

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`; // Store in a folder named after user ID

      const { error: uploadError } = await supabase.storage
        .from('avatars') // Assuming a bucket named 'avatars' exists
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false, // Do not upsert, create new file
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      if (!publicUrlData || !publicUrlData.publicUrl) {
        throw new Error("Failed to get public URL for the uploaded image.");
      }

      const newAvatarUrl = publicUrlData.publicUrl;
      console.log("Uploaded new avatar URL:", newAvatarUrl); // Log the new URL

      // Update user metadata in Supabase Auth
      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: newAvatarUrl },
      });

      if (updateError) {
        throw updateError;
      }

      // Force refresh user data in the useAuth hook
      await refreshUser(); 

      // Update local state with cache-busting
      setProfilePicture(`${newAvatarUrl}?t=${Date.now()}`); 
      dismissToast(loadingToastId);
      showSuccess(t("toast.profile_picture_updated_description"));

    } catch (error: any) {
      dismissToast(loadingToastId);
      showError(error.message || t("toast.profile_upload_error_description"));
    } finally {
      setIsUploadingImage(false);
      // Clear the file input after upload attempt
      event.target.value = '';
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm(t("confirm.delete_account"))) {
      setIsDeleting(true);
      // In a real app, you would call a Supabase Function or a secure backend endpoint
      // to handle account deletion, as direct client-side deletion is not recommended
      // for security and data integrity.
      showError(t("toast.delete_account_dev_description"));
      setIsDeleting(false);
      // For demonstration, simulate logout
      await logout();
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{t('profile.title')}</CardTitle>
        <CardDescription>{t('profile.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Profile Picture */}
        <div className="flex items-center space-x-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={profilePicture || undefined} alt={t('profile.profile_picture_alt')} />
            <AvatarFallback><User className="h-10 w-10" /></AvatarFallback>
          </Avatar>
          <div>
            <Label htmlFor="profile-picture">{t('profile.profile_picture')}</Label>
            <Input id="profile-picture" type="file" accept="image/*" onChange={handleProfilePictureChange} className="mt-2" disabled={isUploadingImage || loading} />
            <p className="text-xs text-muted-foreground mt-1">{t('profile.upload_info')}</p>
          </div>
        </div>
        <Separator />

        {/* Pseudo and Email */}
        <Form {...profileForm}>
          <form onSubmit={profileForm.handleSubmit(handleUpdateProfile)} className="space-y-4">
            <FormField
              control={profileForm.control}
              name="pseudo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('profile.pseudo')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('profile.pseudo_placeholder')} {...field} disabled={loading || isSaving || isUploadingImage} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-2">
              <Label htmlFor="email">{t('profile.email')}</Label>
              <Input id="email" type="email" value={user?.email || ""} disabled readOnly className="bg-muted/50" />
              <p className="text-sm text-muted-foreground">{t('profile.email_info')}</p>
            </div>
            <Button type="submit" disabled={loading || isSaving || isUploadingImage}>
              {isSaving ? t('profile.saving') : t('profile.save_changes')}
            </Button>
          </form>
        </Form>
        <Separator />

        {/* Change Password */}
        <Form {...passwordForm}>
          <form onSubmit={passwordForm.handleSubmit(handleChangePassword)} className="space-y-4">
            <h3 className="text-lg font-semibold">{t('profile.change_password_title')}</h3>
            <FormField
              control={passwordForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('profile.new_password')}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder={t('profile.password_placeholder')} {...field} disabled={loading || isSaving || isUploadingImage} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={loading || isSaving || isUploadingImage}>
              {isSaving ? t('profile.updating') : t('profile.change_password_button')}
            </Button>
          </form>
        </Form>
        <Separator />

        {/* Preferences */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">{t('profile.preferences_title')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="language-select">{t('profile.interface_language')}</Label>
              <Select value={i18n.language} onValueChange={handleLanguageChange} disabled={isUploadingImage}>
                <SelectTrigger id="language-select">
                  <SelectValue placeholder={t('profile.select_language_placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fr">{t('language.fr')}</SelectItem>
                  <SelectItem value="en">{t('language.en')}</SelectItem>
                  <SelectItem value="de">{t('language.de')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="theme-select">{t('profile.display_mode')}</Label>
              <Select value={theme} onValueChange={handleThemeChange} disabled={isUploadingImage}>
                <SelectTrigger id="theme-select">
                  <SelectValue placeholder={t('profile.select_theme_placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">{t('theme.light')}</SelectItem>
                  <SelectItem value="dark">{t('theme.dark')}</SelectItem>
                  <SelectItem value="system">{t('theme.system')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between space-x-2 mt-4">
            <Label htmlFor="newsletter-switch">{t('profile.receive_newsletter')}</Label>
            <Switch id="newsletter-switch" checked={true} onCheckedChange={() => showError(t("toast.newsletter_dev_description"))} disabled={isUploadingImage} />
          </div>
        </div>
        <Separator />

        {/* Data Management */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">{t('profile.data_management_title')}</h3>
          <Button variant="outline" onClick={() => showError(t("toast.export_data_dev_description"))} disabled={isUploadingImage}>
            {t('profile.export_data')}
          </Button>
          <Button variant="destructive" onClick={handleDeleteAccount} disabled={isDeleting || isUploadingImage}>
            {isDeleting ? t('profile.deleting') : t('profile.delete_account')}
          </Button>
          <p className="text-sm text-muted-foreground">{t('profile.delete_account_info')}</p>
        </div>
        <Separator />

        {/* Logout */}
        <div className="flex justify-end">
          <Button variant="outline" onClick={logout} disabled={loading || isUploadingImage}>
            {t('profile.logout')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}