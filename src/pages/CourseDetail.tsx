import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useTranslation } from "react-i18next";
import { allCourses } from "./Courses"; // Import allCourses

const CourseDetail = () => {
  const { courseId } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isStarted, setIsStarted] = useState(false); // This state is now less critical for navigation

  const currentCourse = useMemo(() => {
    const id = parseInt(courseId || '', 10);
    return allCourses.find(course => course.id === id);
  }, [courseId]);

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

  if (!currentCourse) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">{t('lesson.loading_course')}</h1>
        <p className="text-muted-foreground mt-2">{t('lesson.loading_course_info')}</p>
      </div>
    );
  }

  const handleStartCourse = () => {
    setIsStarted(true);
    toast({
      title: t("toast.course_started_title"),
      description: t("toast.course_started_description", { courseId: t(currentCourse.titleKey) }),
    });
    navigate(`/cours/${currentCourse.id}/lesson`);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <Button asChild variant="outline" className="mb-8">
        <Link to="/cours">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('course_detail.back_to_catalog')}
        </Link>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>{t(currentCourse.titleKey)}</CardTitle>
        </CardHeader>
        <CardContent>
          <p>{t(currentCourse.descriptionKey)}</p>
          <p className="mt-4 text-muted-foreground">
            {t('course_detail.demo_info')}
          </p>
          <Button className="mt-6" onClick={handleStartCourse}>
            {isStarted ? t('course_detail.resume_course') : t('course_detail.start_course')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default CourseDetail;