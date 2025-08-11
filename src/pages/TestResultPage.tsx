import React, { useMemo } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, BookOpen, BarChart } from "lucide-react";
import { TestResult } from "@/types/test";
import { mockTests } from "@/data/mock-tests";
import { useTranslation } from "react-i18next";

const TestResultPage = () => {
  const { testId } = useParams<{ testId: string }>();
  const location = useLocation();
  const { result, saveError } = (location.state || {}) as { result: TestResult, saveError?: string };
  const { t } = useTranslation();

  const testDefinition = useMemo(() => mockTests.find(test => test.id === testId), [testId]);

  if (!result || !testDefinition) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">{t('test_result.not_found_title')}</h1>
        <p className="text-muted-foreground mt-2">{t('test_result.not_found_description')}</p>
        <Button asChild className="mt-6">
          <Link to="/tests">{t('test_result.back_to_tests')}</Link>
        </Button>
      </div>
    );
  }

  const correctAnswersCount = result.correct_answers;
  const totalQuestions = result.total_questions;
  const scorePercentage = result.score;

  const getRecommendation = (score: number) => {
    if (score >= 80) {
      return {
        message: t("test_result.recommendation_success"),
        type: "success",
        action: <Link to="/cours" className="underline">{t("test_result.explore_courses")}</Link>
      };
    } else if (score >= 50) {
      return {
        message: t("test_result.recommendation_info"),
        type: "info",
        action: <Link to={`/cours`} className="underline">{t("test_result.review_level_courses")}</Link>
      };
    } else {
      return {
        message: t("test_result.recommendation_warning"),
        type: "warning",
        action: <Link to={`/cours`} className="underline">{t("test_result.start_level_courses")}</Link>
      };
    }
  };

  const recommendation = getRecommendation(scorePercentage);

  return (
    <div className="container mx-auto px-4 py-12">
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">{t('test_result.title', { testName: t(testDefinition.nameKey) })}</CardTitle>
          <p className="text-muted-foreground mt-2">{t('test_result.completed_at', { date: new Date(result.taken_at).toLocaleDateString(), time: new Date(result.taken_at).toLocaleTimeString() })}</p>
          {saveError && (
            <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-4 py-3 rounded relative mt-4">
              <p className="font-bold">{t('test_result.save_error_heading')}</p>
              <p>{saveError}</p>
              <p className="text-sm">{t('test_result.save_error_message')}</p>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Score Summary */}
          <div className="text-center">
            <div className="text-6xl font-extrabold text-primary mb-2">{scorePercentage}%</div>
            <p className="text-xl text-muted-foreground">
              {correctAnswersCount} {t('test_result.correct_answers_summary')} {totalQuestions} {t('test_result.questions_unit')}
            </p>
            <div className="mt-4 flex justify-center gap-4">
              <Badge variant={scorePercentage >= 80 ? "default" : scorePercentage >= 50 ? "secondary" : "destructive"}>
                {t('test_result.level_badge')} {t(`common.level_${testDefinition.level}`)}
              </Badge>
              <Badge variant="outline">{t(`common.category_${testDefinition.category}`)}</Badge>
            </div>
          </div>

          <Separator />

          {/* Recommendation */}
          <Card className={`p-4 ${recommendation.type === 'success' ? 'border-green-500 bg-green-50' : recommendation.type === 'info' ? 'border-blue-500 bg-blue-50' : 'border-amber-500 bg-amber-50'} dark:${recommendation.type === 'success' ? 'bg-green-950' : recommendation.type === 'info' ? 'bg-blue-950' : 'bg-amber-950'}`}>
            <CardTitle className="text-lg mb-2">{t('test_result.recommendation_title')}</CardTitle>
            <CardContent className="p-0">
              <p className="text-muted-foreground">{recommendation.message}</p>
              {recommendation.action && <div className="mt-2">{recommendation.action}</div>}
            </CardContent>
          </Card>

          <Separator />

          {/* Detailed Correction */}
          <h2 className="text-2xl font-bold mb-4 flex items-center"><BookOpen className="mr-2 h-6 w-6" /> {t('test_result.detailed_correction_title')}</h2>
          <div className="space-y-6">
            {testDefinition.questions.map((question, index) => {
              const userAnswer = result.answers.find(a => a.questionId === question.id);
              const isCorrect = userAnswer?.isCorrect;

              // Get translated correct answer(s) for display
              const translatedCorrectAnswer = Array.isArray(question.correctAnswerKey)
                ? question.correctAnswerKey.map(key => t(key)).join(', ')
                : t(question.correctAnswerKey);

              return (
                <Card key={question.id} className={`p-4 ${isCorrect ? 'border-green-200 dark:border-green-700' : 'border-red-200 dark:border-red-700'}`}>
                  <CardHeader className="p-0 pb-2">
                    <CardTitle className="text-lg flex items-center">
                      {isCorrect ? <CheckCircle className="h-5 w-5 text-green-500 mr-2" /> : <XCircle className="h-5 w-5 text-red-500 mr-2" />}
                      {t('test_result.question_number', { number: index + 1 })} : {t(question.questionKey)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 pt-2 text-sm">
                    <p className="mb-1">
                      <span className="font-semibold">{t('test_result.your_answer')}</span>{" "}
                      {Array.isArray(userAnswer?.userResponse) ? userAnswer?.userResponse.join(', ') : userAnswer?.userResponse || t('test_result.not_answered')}
                    </p>
                    <p className="mb-1">
                      <span className="font-semibold">{t('test_result.correct_answer')}</span>{" "}
                      {translatedCorrectAnswer}
                    </p>
                    <p className="text-muted-foreground mt-2">
                      <span className="font-semibold">{t('test_result.explanation')}</span> {t(question.explanationKey)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex justify-center mt-8">
            <Button asChild size="lg">
              <Link to="/tests">{t('test_result.back_to_tests')}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TestResultPage;