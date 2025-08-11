import * as React from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { BookOpen, Lock, Clock, BookCopy, GraduationCap } from "lucide-react";
import { CourseCardSkeleton } from "@/components/CourseCardSkeleton";
import { useTranslation } from "react-i18next";

export const allCourses = [
  // A1
  { id: 1, level: 'A1', category: 'Vocabulaire', titleKey: 'courses_data.a1_salutations.title', descriptionKey: 'courses_data.a1_salutations.description', free: true, duration: 30, popularity: 95, createdAt: new Date('2023-01-10'), videoFileName: 'a1_salutations.mp4' },
  { id: 2, level: 'A1', category: 'Grammaire', titleKey: 'courses_data.a1_present_indicatif.title', descriptionKey: 'courses_data.a1_present_indicatif.description', free: true, duration: 45, popularity: 92, createdAt: new Date('2023-01-15'), videoFileName: 'a1_present_indicatif.mp4' },
  // A2
  { id: 3, level: 'A2', category: 'Oral', titleKey: 'courses_data.a2_conversations.title', descriptionKey: 'courses_data.a2_conversations.description', free: true, duration: 60, popularity: 88, createdAt: new Date('2023-02-01'), videoFileName: 'a2_conversations.mp4' },
  { id: 4, level: 'A2', category: 'Compréhension', titleKey: 'courses_data.a2_dialogues.title', descriptionKey: 'courses_data.a2_dialogues.description', free: true, duration: 40, popularity: 85, createdAt: new Date('2023-02-20'), videoFileName: 'a2_dialogues.mp4' },
  // B1
  { id: 5, level: 'B1', category: 'Grammaire', titleKey: 'courses_data.b1_subjonctif.title', descriptionKey: 'courses_data.b1_subjonctif.description', free: false, duration: 75, popularity: 80, createdAt: new Date('2023-03-10'), videoFileName: 'b1_subjonctif.mp4' },
  { id: 6, level: 'B1', category: 'Écrit', titleKey: 'courses_data.b1_email_formel.title', descriptionKey: 'courses_data.b1_email_formel.description', free: false, duration: 50, popularity: 78, createdAt: new Date('2023-03-25'), videoFileName: 'b1_email_formel.mp4' },
  // B2
  { id: 7, level: 'B2', category: 'Compréhension', titleKey: 'courses_data.b2_article_presse.title', descriptionKey: 'courses_data.b2_article_presse.description', free: false, duration: 90, popularity: 75, createdAt: new Date('2023-04-05'), videoFileName: 'b2_article_presse.mp4' },
  { id: 8, level: 'B2', category: 'Oral', titleKey: 'courses_data.b2_debat.title', descriptionKey: 'courses_data.b2_debat.description', free: false, duration: 80, popularity: 72, createdAt: new Date('2023-04-18'), videoFileName: 'b2_debat.mp4' },
  // C1
  { id: 9, level: 'C1', category: 'Écrit', titleKey: 'courses_data.c1_dissertation.title', descriptionKey: 'courses_data.c1_dissertation.description', free: false, duration: 120, popularity: 65, createdAt: new Date('2023-05-01'), videoFileName: 'c1_dissertation.mp4' },
  { id: 10, level: 'C1', category: 'Vocabulaire', titleKey: 'courses_data.c1_nuances.title', descriptionKey: 'courses_data.c1_nuances.description', free: false, duration: 60, popularity: 68, createdAt: new Date('2023-05-22'), videoFileName: 'c1_nuances.mp4' },
  // More courses
  { id: 11, level: 'A1', category: 'Oral', titleKey: 'courses_data.a1_restaurant.title', descriptionKey: 'courses_data.a1_restaurant.description', free: true, duration: 35, popularity: 98, createdAt: new Date('2023-06-01'), videoFileName: 'a1_restaurant.mp4' },
  { id: 12, level: 'A2', category: 'Grammaire', titleKey: 'courses_data.a2_perfekt.title', descriptionKey: 'courses_data.a2_perfekt.description', free: true, duration: 55, popularity: 90, createdAt: new Date('2023-06-15'), videoFileName: 'a2_perfekt.mp4' },
  { id: 13, level: 'B1', category: 'Compréhension', titleKey: 'courses_data.b1_reportage_tv.title', descriptionKey: 'courses_data.b1_reportage_tv.description', free: false, duration: 65, popularity: 82, createdAt: new Date('2023-07-01'), videoFileName: 'b1_reportage_tv.mp4' },
  { id: 14, level: 'B2', category: 'Vocabulaire', titleKey: 'courses_data.b2_affaires.title', descriptionKey: 'courses_data.b2_affaires.description', free: false, duration: 70, popularity: 79, createdAt: new Date('2023-07-20'), videoFileName: 'b2_affaires.mp4' },
  { id: 15, level: 'C1', category: 'Oral', titleKey: 'courses_data.c1_presentation.title', descriptionKey: 'courses_data.c1_presentation.description', free: false, duration: 100, popularity: 71, createdAt: new Date('2023-08-05'), videoFileName: 'c1_presentation.mp4' },
  { id: 16, level: 'C2', category: 'Littérature', titleKey: 'courses_data.c2_litterature.title', descriptionKey: 'courses_data.c2_litterature.description', free: false, duration: 150, popularity: 60, createdAt: new Date('2023-09-01'), videoFileName: 'c2_litterature.mp4' },
];

// Sort courses to ensure consistent "next course" logic
allCourses.sort((a, b) => {
  const levelOrder: { [key: string]: number } = { 'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4, 'C1': 5, 'C2': 6 };
  if (levelOrder[a.level] !== levelOrder[b.level]) {
    return levelOrder[a.level] - levelOrder[b.level];
  }
  return a.id - b.id; // Then by ID
});


const COURSES_PER_PAGE = 8;

const Courses = () => {
  const [filters, setFilters] = React.useState({ level: 'all', category: 'all' });
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(true);
  const { t } = useTranslation();

  React.useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500); // Simulate network delay
    return () => clearTimeout(timer);
  }, [filters, currentPage]);

  const handleFilterChange = (filterType: 'level' | 'category', value: string) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters({ level: 'all', category: 'all' });
    setCurrentPage(1);
  };

  const filteredCourses = React.useMemo(() => {
    let courses = allCourses;

    if (filters.level !== 'all') {
      courses = courses.filter(c => c.level === filters.level);
    }
    if (filters.category !== 'all') {
      courses = courses.filter(c => c.category === filters.category);
    }

    return courses;
  }, [filters]);

  const totalPages = Math.ceil(filteredCourses.length / COURSES_PER_PAGE);
  const paginatedCourses = filteredCourses.slice(
    (currentPage - 1) * COURSES_PER_PAGE,
    currentPage * COURSES_PER_PAGE
  );

  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const categories = ['Grammaire', 'Vocabulaire', 'Oral', 'Écrit', 'Compréhension', 'Littérature'];

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t('courses.title')}</h1>
        <p className="mt-2 max-w-2xl mx-auto text-muted-foreground">
          {t('courses.subtitle')}
        </p>
      </section>

      <Card className="mb-8 p-4">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <Select value={filters.level} onValueChange={(v) => handleFilterChange('level', v)}>
            <SelectTrigger><GraduationCap className="h-4 w-4 mr-2" />{t('courses.level_filter')}</SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('courses.all_levels')}</SelectItem>
              {levels.map(l => <SelectItem key={l} value={l}>{t(`common.level_${l}`)}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filters.category} onValueChange={(v) => handleFilterChange('category', v)}>
            <SelectTrigger><BookCopy className="h-4 w-4 mr-2" />{t('courses.category_filter')}</SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('courses.all_categories')}</SelectItem>
              {categories.map(c => <SelectItem key={c} value={c}>{t(`common.category_${c}`)}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={resetFilters}>{t('courses.reset_filters')}</Button>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: COURSES_PER_PAGE }).map((_, i) => <CourseCardSkeleton key={i} />)
          : paginatedCourses.map((course) => (
              <Link to={`/cours/${course.id}`} key={course.id}>
                <Card className="h-full hover:border-primary hover:shadow-lg transition-all duration-300 group flex flex-col">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">{t(course.titleKey)}</CardTitle>
                      <span className="text-xs font-bold px-2 py-1 rounded-md bg-primary/20 text-primary">{t(`common.level_${course.level}`)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground pt-1">{t(`common.category_${course.category}`)}</p>
                  </CardHeader>
                  <CardContent className="flex-grow flex flex-col justify-between">
                    <p className="text-sm text-muted-foreground mb-4">{t(course.descriptionKey)}</p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                       {course.free ? (
                        <div className="flex items-center text-green-500 font-semibold">
                          <BookOpen className="h-4 w-4 mr-2" />
                          {t('courses.free_access')}
                        </div>
                      ) : (
                        <div className="flex items-center text-amber-500 font-semibold">
                          <Lock className="h-4 w-4 mr-2" />
                          {t('courses.registration_required')}
                        </div>
                      )}
                      <div className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" /> {course.duration} {t('courses.duration_unit')}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
      </div>

      {!isLoading && totalPages > 1 && (
        <Pagination className="mt-12">
          <PaginationContent>
            <PaginationPrevious href="#" onClick={(e) => { e.preventDefault(); setCurrentPage(p => Math.max(1, p - 1)); }} className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}/>
            {[...Array(totalPages)].map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink href="#" isActive={currentPage === i + 1} onClick={(e) => { e.preventDefault(); setCurrentPage(i + 1); }}>
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationNext href="#" onClick={(e) => { e.preventDefault(); setCurrentPage(p => Math.min(totalPages, p + 1)); }} className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}/>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default Courses;