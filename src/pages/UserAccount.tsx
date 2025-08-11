import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react"; // Import useState
import { UserProfileForm } from "@/components/UserProfileForm";
import { Progress } from "@/components/ui/progress";
import { BookOpen, CheckCircle, Award, BarChart, Download } from "lucide-react"; // Import Download icon
import { allCourses } from "./Courses"; // Assuming allCourses is available
import { useTests } from "@/hooks/useTests"; // Import useTests hook
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabase"; // Import supabase client

interface DownloadedVideo {
  id: string;
  course_id: number;
  downloaded_at: string;
}

const UserAccount = () => {
  const { user, isLoggedIn, loading } = useAuth();
  const { userTestResults, loading: testsLoading } = useTests(); // Use the new hook
  const [downloadedVideos, setDownloadedVideos] = useState<DownloadedVideo[]>([]);
  const [downloadsLoading, setDownloadsLoading] = useState(true);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      navigate("/connexion");
    }
  }, [isLoggedIn, loading, navigate]);

  useEffect(() => {
    const fetchDownloadedVideos = async () => {
      if (isLoggedIn && user) {
        setDownloadsLoading(true);
        const { data, error } = await supabase
          .from('user_downloaded_videos')
          .select('*')
          .eq('user_id', user.id)
          .order('downloaded_at', { ascending: false });

        if (error) {
          console.error("Error fetching downloaded videos:", error);
          setDownloadedVideos([]);
        } else {
          setDownloadedVideos(data as DownloadedVideo[]);
        }
        setDownloadsLoading(false);
      } else {
        setDownloadedVideos([]);
        setDownloadsLoading(false);
      }
    };

    if (!loading) { // Only fetch once auth loading is complete
      fetchDownloadedVideos();
    }
  }, [isLoggedIn, user, loading]);


  if (loading || testsLoading || downloadsLoading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p>{t('account.loading_account')}</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return null; // Will be redirected by useEffect
  }

  // Mock data for dashboard (replace with actual data from backend later)
  const completedCourses = allCourses.filter(course => course.free).slice(0, 2); // Example: first 2 free courses completed
  const ongoingCourses = allCourses.filter(course => course.free).slice(2, 3); // Example: one ongoing free course
  const totalCourses = allCourses.length;
  const userProgress = Math.round((completedCourses.length / totalCourses) * 100);
  // Use actual test results from useTests hook
  const mockTests = userTestResults;

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t('account.welcome_title', { name: user?.user_metadata?.pseudo || user?.email })}</h1>
        <p className="mt-2 max-w-2xl mx-auto text-muted-foreground">
          {t('account.description')}
        </p>
      </section>

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-1/2 mx-auto mb-8">
          <TabsTrigger value="dashboard">{t('account.dashboard_tab')}</TabsTrigger>
          <TabsTrigger value="profile">{t('account.profile_tab')}</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <div className="grid gap-8">
            {/* Progression Synthèse */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center"><BarChart className="mr-2 h-5 w-5" /> {t('account.global_progress_title')}</CardTitle>
                <CardDescription>{t('account.global_progress_desc')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-4">
                  <Progress value={userProgress} className="flex-grow" />
                  <span className="text-sm font-medium">{userProgress}{t('account.courses_completed_percentage')}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div className="p-4 border rounded-md">
                    <BookOpen className="h-6 w-6 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">{completedCourses.length}</p>
                    <p className="text-sm text-muted-foreground">{t('account.completed_courses_card')}</p>
                  </div>
                  <div className="p-4 border rounded-md">
                    <Award className="h-6 w-6 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">0</p> {/* Placeholder */}
                    <p className="text-sm text-muted-foreground">{t('account.badges_obtained_card')}</p>
                  </div>
                  <div className="p-4 border rounded-md">
                    <CheckCircle className="h-6 w-6 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">{mockTests.length}</p>
                    <p className="text-sm text-muted-foreground">{t('account.tests_taken_card')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cours en cours et terminés */}
            <Card>
              <CardHeader>
                <CardTitle>{t('account.my_courses_title')}</CardTitle>
                <CardDescription>{t('account.my_courses_desc')}</CardDescription>
              </CardHeader>
              <CardContent>
                <h3 className="text-lg font-semibold mb-2">{t('account.ongoing_courses_heading')}</h3>
                {ongoingCourses.length > 0 ? (
                  <div className="grid gap-4 mb-6">
                    {ongoingCourses.map(course => (
                      <Card key={course.id} className="flex items-center justify-between p-4">
                        <div>
                          <p className="font-medium">{t(course.titleKey)} ({t(`common.level_${course.level}`)})</p>
                          <p className="text-sm text-muted-foreground">{t(course.descriptionKey)}</p>
                        </div>
                        <Button asChild>
                          <Link to={`/cours/${course.id}/lesson`}>{t('account.resume_course_button')}</Link>
                        </Button>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground mb-6">{t('account.no_ongoing_courses')}</p>
                )}

                <h3 className="text-lg font-semibold mb-2">{t('account.completed_courses_heading')}</h3>
                {completedCourses.length > 0 ? (
                  <div className="grid gap-4">
                    {completedCourses.map(course => (
                      <Card key={course.id} className="flex items-center justify-between p-4">
                        <div>
                          <p className="font-medium">{t(course.titleKey)} ({t(`common.level_${course.level}`)})</p>
                          <p className="text-sm text-muted-foreground">{t('account.completed_status')}</p>
                        </div>
                        <Button variant="outline" asChild>
                          <Link to={`/cours/${course.id}/lesson`}>{t('account.review_course_button')}</Link>
                        </Button>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">{t('account.no_completed_courses')}</p>
                )}
              </CardContent>
            </Card>

            {/* Historique des tests */}
            <Card>
              <CardHeader>
                <CardTitle>{t('account.test_history_title')}</CardTitle>
                <CardDescription>{t('account.test_history_desc')}</CardDescription>
              </CardHeader>
              <CardContent>
                {mockTests.length > 0 ? (
                  <div className="space-y-4">
                    {mockTests.map(test => (
                      <Card key={test.id} className="p-4 flex justify-between items-center">
                        <div>
                          <p className="font-medium">{test.test_name} ({t(`common.level_${test.level}`)})</p>
                          <p className="text-sm text-muted-foreground">{t('account.score_label')}: {test.score}% - {new Date(test.taken_at).toLocaleDateString()}</p>
                        </div>
                        <Button variant="outline" asChild>
                          <Link to={`/tests/results/${test.test_id}`} state={{ result: test }}>{t('account.view_correction_button')}</Link>
                        </Button>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">{t('account.no_tests_taken')}</p>
                )}
                <Button asChild className="mt-6">
                  <Link to="/tests">{t('account.take_new_test_button')}</Link>
                </Button>
              </CardContent>
            </Card>

            {/* Vidéos téléchargées */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center"><Download className="mr-2 h-5 w-5" /> {t('account.downloaded_videos_title')}</CardTitle>
                <CardDescription>{t('account.downloaded_videos_desc')}</CardDescription>
              </CardHeader>
              <CardContent>
                {downloadedVideos.length > 0 ? (
                  <div className="space-y-4">
                    {downloadedVideos.map(download => {
                      const course = allCourses.find(c => c.id === download.course_id);
                      if (!course) return null; // Should not happen if data is consistent
                      return (
                        <Card key={download.id} className="p-4 flex justify-between items-center">
                          <div>
                            <p className="font-medium">{t(course.titleKey)} ({t(`common.level_${course.level}`)})</p>
                            <p className="text-sm text-muted-foreground">{t('account.downloaded_on')}: {new Date(download.downloaded_at).toLocaleDateString()}</p>
                          </div>
                          <Button asChild>
                            <Link to={`/cours/${course.id}/lesson`}>{t('account.watch_offline_button')}</Link>
                          </Button>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-muted-foreground">{t('account.no_downloaded_videos')}</p>
                )}
                <Button asChild className="mt-6" variant="outline">
                  <Link to="/cours">{t('account.explore_courses_to_download')}</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="profile">
          <UserProfileForm />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserAccount;