import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, BookOpen, Lock, Clock, GraduationCap, Download } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import React, { useState, useRef, useEffect, useMemo } from "react";
import { allCourses } from "./Courses"; // Import allCourses
import { useAuth } from "@/hooks/useAuth"; // Import the auth hook
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabase"; // Import supabase client
import { showSuccess, showError, showLoading, dismissToast } from "@/utils/toast"; // Import sonner utility toasts

const LessonPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isLoggedIn, user } = useAuth();
  const { t } = useTranslation();

  const currentCourse = useMemo(() => {
    const id = parseInt(courseId || '', 10);
    const foundCourse = allCourses.find(course => course.id === id);
    return foundCourse;
  }, [courseId]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoEnded, setVideoEnded] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (!currentCourse) {
      const timer = setTimeout(() => {
        navigate('/cours');
      }, 1500);
      toast({
        title: t("toast.course_not_found_title"),
        description: t("toast.course_not_found_description"),
        variant: "destructive",
      });
      return () => clearTimeout(timer);
    }
  }, [currentCourse, navigate, toast, t]);

  // Check if video is already downloaded by the user
  useEffect(() => {
    const checkDownloadStatus = async () => {
      if (isLoggedIn && user && currentCourse) {
        const { data, error } = await supabase
          .from('user_downloaded_videos')
          .select('id')
          .eq('user_id', user.id)
          .eq('course_id', currentCourse.id)
          .single();

        if (data) {
          setIsDownloaded(true);
        } else if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
          console.error("Error checking download status:", error);
        }
      }
    };
    checkDownloadStatus();
  }, [isLoggedIn, user, currentCourse]);

  // Listen for messages from Service Worker about caching status
  useEffect(() => {
    const handleSWMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'VIDEO_CACHED') {
        setIsDownloading(false);
        if (event.data.success) {
          setIsDownloaded(true);
          showSuccess(t("toast.video_download_success", { courseTitle: t(currentCourse?.titleKey || '') }));
        } else {
          showError(t("toast.video_download_error", { error: event.data.error }));
        }
      }
    };

    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', handleSWMessage);
    }

    return () => {
      if (navigator.serviceWorker) {
        navigator.serviceWorker.removeEventListener('message', handleSWMessage);
      }
    };
  }, [currentCourse, t]);


  if (!currentCourse) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">{t('lesson.loading_course')}</h1>
        <p className="text-muted-foreground mt-2">{t('lesson.loading_course_info')}</p>
      </div>
    );
  }

  // Déterminer si l'accès est restreint (cours non gratuit et utilisateur non connecté)
  const isAccessRestricted = !currentCourse.free && !isLoggedIn;

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const { currentTime, duration } = videoRef.current;
      if (duration > 0) {
        setVideoProgress(Math.round((currentTime / duration) * 100));
      }
    }
  };

  const handleVideoEnded = () => {
    setVideoEnded(true);
    setVideoProgress(100);
    toast({
      title: t("toast.lesson_completed_title"),
      description: t("toast.lesson_completed_description", { courseTitle: t(currentCourse.titleKey) }),
    });
  };

  const handleMarkAsComplete = () => {
    setVideoProgress(100);
    setVideoEnded(true);
    toast({
      title: t("toast.lesson_marked_complete_title"),
      description: t("toast.lesson_marked_complete_description", { courseTitle: t(currentCourse.titleKey) }),
    });
  };

  const handleDownloadVideo = async () => {
    if (!isLoggedIn || !user) {
      showError(t("toast.download_login_required"));
      return;
    }
    if (!currentCourse?.videoFileName) {
      showError(t("toast.video_not_available"));
      return;
    }

    setIsDownloading(true);
    const loadingToastId = showLoading(t("toast.video_download_in_progress"));

    const videoUrl = `/videos/${currentCourse.videoFileName}`;

    // Send message to service worker to cache the video
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'CACHE_VIDEO',
        url: videoUrl
      });

      // Record download in Supabase
      const { error: dbError } = await supabase
        .from('user_downloaded_videos')
        .insert({ user_id: user.id, course_id: currentCourse.id });

      if (dbError) {
        dismissToast(loadingToastId);
        showError(t("toast.download_record_error", { error: dbError.message }));
        setIsDownloading(false);
        // Optionally, try to uncache if DB record failed
        return;
      }
      dismissToast(loadingToastId);
      // Success toast will be shown by SW message listener
    } else {
      dismissToast(loadingToastId);
      showError(t("toast.service_worker_not_available"));
      setIsDownloading(false);
    }
  };

  // Logique pour trouver le cours suivant
  const nextCourse = useMemo(() => {
    const currentIndex = allCourses.findIndex(course => course.id === currentCourse.id);
    if (currentIndex !== -1 && currentIndex < allCourses.length - 1) {
      return allCourses[currentIndex + 1];
    }
    return null;
  }, [currentCourse]);

  return (
    <div className="container mx-auto px-4 py-12">
      <Button asChild variant="outline" className="mb-8">
        <Link to={`/cours/${currentCourse.id}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('lesson.back_to_detail')}
        </Link>
      </Button>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">{t(currentCourse.titleKey)}</CardTitle>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-2">
            <span className="flex items-center"><GraduationCap className="h-4 w-4 mr-1" /> {t(`common.level_${currentCourse.level}`)}</span>
            <span className="flex items-center"><BookOpen className="h-4 w-4 mr-1" /> {t(`common.category_${currentCourse.category}`)}</span>
            <span className="flex items-center"><Clock className="h-4 w-4 mr-1" /> {currentCourse.duration} {t('courses.duration_unit')}</span>
          </div>
          <p className="text-muted-foreground mt-4">{t(currentCourse.descriptionKey)}</p>
        </CardHeader>
        <CardContent>
          {isAccessRestricted ? (
            <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-4 py-3 rounded relative text-center">
              <p className="font-bold mb-2">{t('lesson.access_restricted_title')}</p>
              <p>{t('lesson.access_restricted_description')}</p>
              <Button asChild className="mt-4">
                <Link to="/inscription">{t('lesson.signup_button')}</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="aspect-video bg-black rounded-lg overflow-hidden mb-6">
                <video
                  ref={videoRef}
                  src={`/videos/${currentCourse.videoFileName}`}
                  controls
                  controlsList="nodownload"
                  className="w-full h-full object-contain"
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={handleVideoEnded}
                >
                  {t('lesson.video_unsupported')}
                </video>
              </div>

              <div className="flex items-center justify-between gap-4 mb-8">
                <div className="flex-grow flex items-center gap-4">
                  <Progress value={videoProgress} className="flex-grow" />
                  <span className="text-sm text-muted-foreground">{videoProgress}%</span>
                </div>
                <Button onClick={handleMarkAsComplete} disabled={videoProgress === 100}>
                  {t('lesson.mark_as_complete')}
                </Button>
              </div>

              <div className="flex justify-end mb-8">
                {!isLoggedIn && (
                  <p className="text-sm text-muted-foreground mr-4 flex items-center">
                    <Lock className="h-4 w-4 mr-1" /> {t('lesson.download_login_info')}
                  </p>
                )}
                <Button
                  onClick={handleDownloadVideo}
                  disabled={!isLoggedIn || isDownloaded || isDownloading}
                  variant="outline"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {isDownloading ? t('lesson.downloading_video') : isDownloaded ? t('lesson.video_downloaded') : t('lesson.download_video')}
                </Button>
              </div>

              {videoEnded && (
                <Card className="mt-8 p-6 bg-accent/20 border-accent">
                  <CardTitle className="mb-4">
                    {nextCourse ? t('lesson.next_course_title') : t('lesson.congratulations_title')}
                  </CardTitle>
                  <CardContent className="p-0">
                    {nextCourse ? (
                      <>
                        <p className="text-lg font-semibold mb-4">{t(nextCourse.titleKey)} ({t(`common.level_${nextCourse.level}`)})</p>
                        <Button asChild size="lg">
                          <Link to={`/cours/${nextCourse.id}/lesson`}>{t('lesson.go_to_next_course')}</Link>
                        </Button>
                      </>
                    ) : (
                      <p className="text-lg font-semibold">{t('lesson.section_completed')}</p>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LessonPage;