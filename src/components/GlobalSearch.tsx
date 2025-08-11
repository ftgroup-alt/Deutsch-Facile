import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Search, User, BookOpen, FileText, Mail, Home, Scale, GraduationCap, BookCopy, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import Fuse from 'fuse.js';
import { allCourses } from "@/pages/Courses";
import { mockTests } from "@/data/mock-tests";

interface SearchItem {
  id: string;
  titleKey: string;
  href: string;
  keywords: string[];
  icon?: React.ElementType;
  descriptionKey?: string;
  type: 'page' | 'course' | 'test';
  level?: string;
  category?: string;
}

const GlobalSearch = () => {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<SearchItem[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation(); // Destructure i18n here

  // Combine all searchable data
  const allSearchableItems: SearchItem[] = React.useMemo(() => {
    const pages: SearchItem[] = [
      {
        id: "home",
        titleKey: 'header.home',
        href: "/",
        keywords: ["accueil", "home", "début", "page principale", "Deutsch Facile"],
        icon: Home,
        type: 'page',
        descriptionKey: 'index.hero_subtitle',
      },
      {
        id: "courses-page",
        titleKey: 'header.courses',
        href: "/cours",
        keywords: ["cours", "leçons", "apprentissage", "allemand", "grammaire", "vocabulaire", "oral", "compréhension", "écrit", "littérature", "Deutsch Facile"],
        icon: BookOpen,
        type: 'page',
        descriptionKey: 'courses.subtitle',
      },
      {
        id: "tests-page",
        titleKey: 'header.tests',
        href: "/tests",
        keywords: ["tests", "évaluation", "examen", "niveau", "cecr", "quiz", "grammaire", "vocabulaire", "oral", "compréhension", "écrit", "général", "Deutsch Facile"],
        icon: FileText,
        type: 'page',
        descriptionKey: 'tests.subtitle',
      },
      {
        id: "user-account",
        titleKey: 'header.my_account',
        href: "/espace-utilisateur",
        keywords: ["compte", "profil", "utilisateur", "espace", "progression", "historique", "résultats", "paramètres", "Deutsch Facile"],
        icon: User,
        type: 'page',
        descriptionKey: 'account.description',
      },
      {
        id: "contact",
        titleKey: 'header.contact',
        href: "/contact",
        keywords: ["contact", "aide", "support", "questions", "formulaire", "Deutsch Facile"],
        icon: Mail,
        type: 'page',
        descriptionKey: 'contact.subtitle',
      },
      {
        id: "legal",
        titleKey: 'footer.legal_mentions',
        href: "/mentions-legales",
        keywords: ["légal", "mentions", "conditions", "confidentialité", "rgpd", "Deutsch Facile"],
        icon: Scale,
        type: 'page',
        descriptionKey: 'legal.intro',
      },
    ];

    const courses: SearchItem[] = allCourses.map(course => ({
      id: `course-${course.id}`,
      titleKey: course.titleKey,
      href: `/cours/${course.id}`,
      keywords: [course.level, course.category, t(course.titleKey), t(course.descriptionKey), course.free ? 'gratuit' : 'payant', 'leçon', 'apprentissage', 'Deutsch Facile'].join(' ').split(' '),
      icon: BookOpen,
      descriptionKey: course.descriptionKey,
      type: 'course',
      level: course.level,
      category: course.category,
    }));

    const tests: SearchItem[] = mockTests.map(test => ({
      id: `test-${test.id}`,
      titleKey: test.nameKey,
      href: `/tests/${test.id}`,
      keywords: [test.level, test.category, t(test.nameKey), t(test.descriptionKey), 'examen', 'quiz', 'évaluation', 'Deutsch Facile'].concat(test.questions.flatMap(q => [t(q.questionKey), t(q.explanationKey), ...(q.optionsKeys || []).map(key => t(key))])).join(' ').split(' '),
      icon: FileText,
      descriptionKey: test.descriptionKey,
      type: 'test',
      level: test.level,
      category: test.category,
    }));

    return [...pages, ...courses, ...tests];
  }, [t]);

  // Configure Fuse.js for fuzzy searching
  const fuse = React.useMemo(() => {
    return new Fuse(allSearchableItems, {
      keys: [
        { name: 'titleKey', weight: 0.8, getFn: (item) => t(item.titleKey) },
        { name: 'keywords', weight: 0.6 },
        { name: 'descriptionKey', weight: 0.4, getFn: (item) => item.descriptionKey ? t(item.descriptionKey) : '' },
        { name: 'level', weight: 0.2, getFn: (item) => item.level ? t(`common.level_${item.level}`) : '' },
        { name: 'category', weight: 0.2, getFn: (item) => item.category ? t(`common.category_${item.category}`) : '' },
      ],
      threshold: 0.3,
      ignoreLocation: true,
      findAllMatches: true,
      includeMatches: true,
      includeScore: true,
    });
  }, [allSearchableItems, t]);

  // Debounce search input and re-run search on language change
  React.useEffect(() => {
    const handler = setTimeout(() => {
      if (searchQuery.length > 0) {
        setIsSearching(true);
        const results = fuse.search(searchQuery).map(result => result.item);
        setSearchResults(results);
        setIsSearching(false);
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery, fuse, i18n.language]); // Explicitly add i18n.language

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false);
    command();
    setSearchQuery("");
  }, []);

  const getIconForType = (type: SearchItem['type'], defaultIcon: React.ElementType) => {
    switch (type) {
      case 'course': return BookOpen;
      case 'test': return FileText;
      case 'page': return defaultIcon;
      default: return defaultIcon;
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className="w-full md:w-auto justify-start text-sm text-muted-foreground sm:pr-12 md:pr-4 lg:pr-12"
        onClick={() => setOpen(true)}
      >
        <Search className="h-4 w-4 mr-2" />
        <span className="hidden lg:inline-flex">{t('global_search.placeholder')}</span>
        <span className="inline-flex lg:hidden">{t('global_search.short_placeholder')}</span>
        <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder={t('global_search.input_placeholder')}
          value={searchQuery}
          onValueChange={setSearchQuery}
        />
        <CommandList>
          {isSearching && <CommandEmpty>{t('global_search.searching')}</CommandEmpty>}
          {!isSearching && searchQuery.length > 0 && searchResults.length === 0 && (
            <CommandEmpty>{t('global_search.no_results')}</CommandEmpty>
          )}
          {!isSearching && searchQuery.length === 0 && (
            <CommandEmpty>{t('global_search.type_to_search')}</CommandEmpty>
          )}

          {searchResults.length > 0 && (
            <>
              <CommandGroup heading={t('global_search.results_heading')}>
                {searchResults.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={`${t(item.titleKey)} ${item.descriptionKey ? t(item.descriptionKey) : ''} ${item.keywords.join(" ")}`}
                    onSelect={() => {
                      runCommand(() => navigate(item.href));
                    }}
                    className="flex items-start space-x-2"
                  >
                    {item.icon && <item.icon className="mr-2 h-4 w-4 flex-shrink-0 mt-1" />}
                    <div className="flex flex-col">
                      <span className="font-medium">{t(item.titleKey)}</span>
                      {item.descriptionKey && (
                        <span className="text-xs text-muted-foreground line-clamp-1">
                          {t(item.descriptionKey)}
                        </span>
                      )}
                      {(item.level || item.category) && (
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          {item.level && <span className="flex items-center mr-2"><GraduationCap className="h-3 w-3 mr-1" />{t(`common.level_${item.level}`)}</span>}
                          {item.category && <span className="flex items-center"><BookCopy className="h-3 w-3 mr-1" />{t(`common.category_${item.category}`)}</span>}
                        </div>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
};

export default GlobalSearch;