import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, BarChart, CheckCircle, Clock, GraduationCap, BookCopy } from "lucide-react";
import { Link } from "react-router-dom";
import { mockTests } from "@/data/mock-tests";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import React from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/useAuth"; // Import useAuth hook

const Tests = () => {
  const [filters, setFilters] = React.useState({ level: 'all', category: 'all' });
  const { t } = useTranslation();
  const { isLoggedIn } = useAuth(); // Get login status

  const handleFilterChange = (filterType: 'level' | 'category', value: string) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };

  const resetFilters = () => {
    setFilters({ level: 'all', category: 'all' });
  };

  const filteredTests = React.useMemo(() => {
    let tests = mockTests;

    if (filters.level !== 'all') {
      tests = tests.filter(t => t.level === filters.level);
    }
    if (filters.category !== 'all') {
      tests = tests.filter(t => t.category === filters.category);
    }
    return tests;
  }, [filters]);

  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const categories = ['Grammaire', 'Vocabulaire', 'Oral', 'Compréhension', 'Écrit', 'Général'];

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t('tests.title')}</h1>
        <p className="mt-2 max-w-2xl mx-auto text-muted-foreground">
          {t('tests.subtitle')}
        </p>
      </section>

      <div className="grid gap-8 md:grid-cols-3 mb-12">
        <Card className="text-center">
          <CardHeader>
            <FileText className="h-10 w-10 mx-auto text-primary" />
            <CardTitle className="mt-4">{t('tests.by_level_card_title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>{t('tests.by_level_card_desc')}</CardDescription>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardHeader>
            <CheckCircle className="h-10 w-10 mx-auto text-primary" />
            <CardTitle className="mt-4">{t('tests.detailed_correction_card_title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>{t('tests.detailed_correction_card_desc')}</CardDescription>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardHeader>
            <BarChart className="h-10 w-10 mx-auto text-primary" />
            <CardTitle className="mt-4">{t('tests.progress_tracking_card_title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>{t('tests.progress_tracking_card_desc')}</CardDescription>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8 p-4">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <Select value={filters.level} onValueChange={(v) => handleFilterChange('level', v)}>
            <SelectTrigger><GraduationCap className="h-4 w-4 mr-2" />{t('tests.level_filter')}</SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('tests.all_levels')}</SelectItem>
              {levels.map(l => <SelectItem key={l} value={l}>{t(`common.level_${l}`)}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filters.category} onValueChange={(v) => handleFilterChange('category', v)}>
            <SelectTrigger><BookCopy className="h-4 w-4 mr-2" />{t('tests.category_filter')}</SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('tests.all_categories')}</SelectItem>
              {categories.map(c => <SelectItem key={c} value={c}>{t(`common.category_${c}`)}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={resetFilters}>{t('tests.reset_filters')}</Button>
        </div>
      </Card>

      <section className="mb-12">
        <h2 className="text-2xl font-bold tracking-tight mb-6">{t('tests.available_tests_title')}</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTests.length > 0 ? (
            filteredTests.map((test) => (
              <Card key={test.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg">{t(test.nameKey)}</CardTitle>
                    <span className="text-xs font-bold px-2 py-1 rounded-md bg-primary/20 text-primary">{t(`common.level_${test.level}`)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground pt-1">{t(`common.category_${test.category}`)}</p>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col justify-between">
                  <p className="text-sm text-muted-foreground mb-4">{t(test.descriptionKey)}</p>
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <div className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" /> {test.durationMinutes} {t('tests.duration_unit')}
                    </div>
                    {isLoggedIn ? (
                      <Button asChild size="sm">
                        <Link to={`/tests/${test.id}`}>{t('tests.start_test_button')}</Link>
                      </Button>
                    ) : (
                      <Button size="sm" disabled>
                        <Link to="/connexion" className="pointer-events-auto">{t('tests.login_to_start')}</Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="col-span-full text-center text-muted-foreground">{t('tests.no_tests_found')}</p>
          )}
        </div>
      </section>

      {!isLoggedIn && (
        <section className="text-center">
          <h2 className="text-2xl font-bold tracking-tight">{t('tests.ready_to_start_title')}</h2>
          <p className="mt-2 text-muted-foreground">{t('tests.access_info')}</p>
          <Button size="lg" className="mt-6" asChild>
            <Link to="/inscription">{t('tests.signup_for_tests')}</Link>
          </Button>
        </section>
      )}
    </div>
  );
};

export default Tests;