import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";

const Contact = () => {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto px-4 py-12">
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t('contact.title')}</h1>
        <p className="mt-2 max-w-2xl mx-auto text-muted-foreground">
          {t('contact.subtitle')}
        </p>
      </section>

      <div className="grid md:grid-cols-2 gap-12">
        <Card>
          <CardHeader>
            <CardTitle>{t('contact.send_message_title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t('contact.name_label')}</Label>
                <Input id="name" placeholder={t('contact.name_placeholder')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t('contact.email_label')}</Label>
                <Input id="email" type="email" placeholder={t('contact.email_placeholder')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">{t('contact.message_label')}</Label>
                <Textarea id="message" placeholder={t('contact.message_placeholder')} rows={6} />
              </div>
              <Button type="submit" className="w-full">{t('contact.send_button')}</Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>{t('contact.coordinates_title')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center">
                <Mail className="h-5 w-5 mr-3 text-primary" />
                <a href="mailto:careldjuitcha5@gmail.com" className="hover:text-primary">careldjuitcha5@gmail.com</a>
              </div>
              <div className="flex items-center">
                <Phone className="h-5 w-5 mr-3 text-primary" />
                <span>+237 690 66 09 06</span>
              </div>
              <div className="flex items-start">
                <MapPin className="h-5 w-5 mr-3 text-primary mt-1" />
                <div>
                  <p className="font-semibold">{t('footer.app_name')}</p>
                  <p className="text-muted-foreground">{t('contact.address_city')}</p>
                  <p className="text-muted-foreground">{t('contact.address_street')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
            <p className="text-muted-foreground">{t('contact.map_placeholder')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;