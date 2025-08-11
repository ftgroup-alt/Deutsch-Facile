import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import HeroCarousel from "@/components/HeroCarousel"; // Import du nouveau composant Carrousel
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, FileText, BarChart, Globe } from "lucide-react"; // Nouvelles icônes

const Index = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8">
        {/* Hero Section with Carousel */}
        <section className="w-full text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 text-gray-900 dark:text-gray-50">
            {t('index.hero_title')}
          </h1>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            {t('index.hero_subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
            <Button size="lg" onClick={() => navigate("/cours")}>
              {t('index.view_courses')}
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/inscription")}>
              {t('index.start_adventure')}
            </Button>
          </div>
          <HeroCarousel />
        </section>

        {/* Features Section */}
        <section className="w-full max-w-6xl mx-auto py-12">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-gray-900 dark:text-gray-50">
            {t('index.features_title')}
          </h2>
          <p className="text-lg text-center text-muted-foreground mb-12">
            {t('index.features_subtitle')}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center p-6">
              <CardHeader className="flex flex-col items-center p-0 mb-4">
                <BookOpen className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="text-xl">{t('index.feature1_title')}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-muted-foreground">{t('index.feature1_description')}</p>
              </CardContent>
            </Card>
            <Card className="text-center p-6">
              <CardHeader className="flex flex-col items-center p-0 mb-4">
                <FileText className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="text-xl">{t('index.feature2_title')}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-muted-foreground">{t('index.feature2_description')}</p>
              </CardContent>
            </Card>
            <Card className="text-center p-6">
              <CardHeader className="flex flex-col items-center p-0 mb-4">
                <BarChart className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="text-xl">{t('index.feature3_title')}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-muted-foreground">{t('index.feature3_description')}</p>
              </CardContent>
            </Card>
            <Card className="text-center p-6">
              <CardHeader className="flex flex-col items-center p-0 mb-4">
                <Globe className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="text-xl">{t('index.feature4_title')}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-muted-foreground">{t('index.feature4_description')}</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Call to Action Section */}
        <section className="w-full max-w-6xl mx-auto bg-primary/10 dark:bg-primary/20 rounded-lg p-12 text-center my-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-gray-50">
            {t('index.cta_title')}
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            {t('index.cta_subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" onClick={() => navigate("/cours")}>
              {t('index.cta_button_courses')}
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate("/inscription")}>
              {t('index.cta_button_signup')}
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Index;