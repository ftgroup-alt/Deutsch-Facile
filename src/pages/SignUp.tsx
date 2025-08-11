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
import { useTranslation } from "react-i18next";

const SignUp = () => {
  const { signUp, loading } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const formSchema = z.object({
    pseudo: z.string().min(2, { message: t("signup.pseudo_min_length") }),
    email: z.string().email({ message: t("signup.email_invalid") }),
    password: z.string().min(6, { message: t("signup.password_min_length") }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pseudo: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { success } = await signUp(values.email, values.password, values.pseudo);
    if (success) {
      // Supabase envoie un email de vérification, donc pas de connexion directe.
      // Rediriger vers la page d'accueil ou une page de confirmation.
      navigate("/");
    }
  }

  return (
    <div className="flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t('signup.title')}</CardTitle>
          <CardDescription>{t('signup.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="pseudo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('signup.pseudo_label')}</FormLabel>
                    <FormControl>
                      <Input id="pseudo" placeholder={t('signup.pseudo_placeholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('signup.email_label')}</FormLabel>
                    <FormControl>
                      <Input id="email" type="email" placeholder={t('signup.email_placeholder')} {...field} />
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
                    <FormLabel>{t('signup.password_label')}</FormLabel>
                    <FormControl>
                      <Input id="password" type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t('signup.loading_button') : t('signup.submit_button')}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <div className="mt-4 text-center text-sm">
            {t('signup.already_account_text')}{" "}
            <Link to="/connexion" className="underline hover:text-primary">
              {t('signup.login_link')}
            </Link>
          </div>
          <div className="text-center text-sm">
            {t('signup.no_confirmation_email_text')}{" "}
            <Link to="/resend-confirmation" className="underline hover:text-primary">
              {t('signup.resend_email_link')}
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default SignUp;