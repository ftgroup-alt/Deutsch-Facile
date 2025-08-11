import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";

const ResendConfirmation = () => {
  const { resendConfirmationEmail, loading } = useAuth();
  const { t } = useTranslation();

  const formSchema = z.object({
    email: z.string().email({ message: t("validation.email_invalid") }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    await resendConfirmationEmail(values.email);
  }

  return (
    <div className="flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t('resend_confirmation.title')}</CardTitle>
          <CardDescription>{t('resend_confirmation.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('resend_confirmation.email_label')}</FormLabel>
                    <FormControl>
                      <Input id="email" type="email" placeholder={t('resend_confirmation.email_placeholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t('resend_confirmation.loading_button') : t('resend_confirmation.submit_button')}
              </Button>
            </form>
          </Form>
        </CardContent>
        <div className="text-center text-sm mt-4 pb-6">
          <Link to="/connexion" className="underline hover:text-primary">
            {t('resend_confirmation.back_to_login')}
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default ResendConfirmation;