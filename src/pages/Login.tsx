import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

const Login = () => {
  const { login, loading, isLoggedIn, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Redirect if already logged in
  useEffect(() => {
    if (isLoggedIn) {
      navigate("/espace-utilisateur");
    }
  }, [isLoggedIn, navigate]);

  const formSchema = z.object({
    email: z.string().email({ message: t("validation.email_invalid") }),
    password: z.string().min(6, { message: t("validation.password_min_length") }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { success } = await login(values.email, values.password);
    if (success) {
      navigate("/espace-utilisateur"); // Rediriger vers l'espace utilisateur après connexion
    }
  }

  const handleGoogleLogin = async () => {
    await signInWithGoogle();
    // La fonction signInWithGoogle gère la redirection via OAuth,
    // donc pas besoin de navigation explicite ici.
  };

  return (
    <div className="flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t('login.title')}</CardTitle>
          <CardDescription>{t('login.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('login.email_label')}</FormLabel>
                    <FormControl>
                      <Input id="email" type="email" placeholder={t('login.email_placeholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('login.password_label')}</FormLabel>
                    <FormControl>
                      <Input id="password" type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t('login.loading_button') : t('login.submit_button')}
              </Button>
            </form>
          </Form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                {t('login.or_continue_with')}
              </span>
            </div>
          </div>
          <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={loading}>
            {loading ? t('login.loading_google') : t('login.google_button')}
          </Button>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <div className="text-center text-sm">
            <Link to="/forgot-password" className="underline text-muted-foreground hover:text-primary">
              {t('login.forgot_password')}
            </Link>
          </div>
          <div className="mt-4 text-center text-sm">
            {t('login.no_account_text')}{" "}
            <Link to="/inscription" className="underline hover:text-primary">
              {t('login.signup_link')}
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Login;