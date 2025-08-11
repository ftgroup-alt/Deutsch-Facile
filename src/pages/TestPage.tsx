import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { mockTests } from "@/data/mock-tests";
import { Question, UserAnswer } from "@/types/test";
import { useAuth } from "@/hooks/useAuth";
import { useTests } from "@/hooks/useTests";
import { useTranslation } from "react-i18next";

const TestPage = () => {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isLoggedIn, user } = useAuth();
  const { saveTestResult } = useTests();
  const { t } = useTranslation();

  const testDefinition = useMemo(() => mockTests.find(test => test.id === testId), [testId]);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userResponses, setUserResponses] = useState<Record<string, string | string[]>>({});
  const [testCompleted, setTestCompleted] = useState(false);

  const currentQuestion = testDefinition?.questions[currentQuestionIndex];

  // Prevent back navigation during test
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (!testCompleted) {
        // If test is not completed, prevent going back
        window.history.pushState(null, '', window.location.pathname);
        toast({
          title: t("toast.navigation_restricted_title"),
          description: t("toast.navigation_restricted_description"),
          variant: "destructive",
        });
      }
    };

    if (testDefinition && !testCompleted) {
      window.history.pushState(null, '', window.location.pathname); // Push initial state to prevent immediate back
      window.addEventListener('popstate', handlePopState);
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [testDefinition, testCompleted, toast, t]);

  useEffect(() => {
    if (!testDefinition) {
      toast({
        title: t("toast.test_not_found_title"),
        description: t("toast.test_not_found_description"),
        variant: "destructive",
      });
      navigate("/tests");
    }
  }, [testDefinition, navigate, toast, t]);

  if (!testDefinition) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">{t('test_page.loading_test')}</h1>
        <p className="text-muted-foreground mt-2">{t('test_page.loading_test_info')}</p>
      </div>
    );
  }

  const handleResponseChange = useCallback((questionId: string, value: string | string[]) => {
    setUserResponses(prev => ({ ...prev, [questionId]: value }));
  }, []);

  const handleNextQuestion = async () => {
    if (!currentQuestion) return;

    const userResponse = userResponses[currentQuestion.id];
    if (userResponse === undefined || (Array.isArray(userResponse) && userResponse.length === 0)) {
      toast({
        title: t("toast.answer_missing_title"),
        description: t("toast.answer_missing_description"),
        variant: "destructive",
      });
      return;
    }

    if (currentQuestionIndex < testDefinition.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Test completed
      setTestCompleted(true);
      calculateAndSaveResults();
    }
  };

  const calculateAndSaveResults = async () => {
    if (!user || !testDefinition) {
      toast({
        title: t("toast.error_title"),
        description: t("toast.save_results_error_not_logged_in"),
        variant: "destructive",
      });
      navigate("/connexion");
      return;
    }

    let correctCount = 0;
    const answers: UserAnswer[] = [];

    testDefinition.questions.forEach(q => {
      const userResponse = userResponses[q.id];
      let isCorrect = false;

      // Get translated correct answer(s) for comparison
      const translatedCorrectAnswer = Array.isArray(q.correctAnswerKey)
        ? q.correctAnswerKey.map(key => t(key))
        : t(q.correctAnswerKey);

      if (q.type === 'qcm' || q.type === 'free-text') {
        isCorrect = (userResponse as string)?.toLowerCase().trim() === (translatedCorrectAnswer as string)?.toLowerCase().trim();
      } else if (q.type === 'multiple-choice') {
        const userArray = Array.isArray(userResponse) ? userResponse.sort() : [];
        const correctArray = Array.isArray(translatedCorrectAnswer) ? translatedCorrectAnswer.sort() : [];
        isCorrect = userArray.length === correctArray.length &&
                    userArray.every((val, index) => val === correctArray[index]);
      }

      if (isCorrect) {
        correctCount++;
      }

      answers.push({
        questionId: q.id,
        userResponse: userResponse || "", // Store raw user response
        isCorrect: isCorrect,
      });
    });

    const score = Math.round((correctCount / testDefinition.questions.length) * 100);

    const result = {
      user_id: user.id,
      test_id: testDefinition.id,
      score: score,
      total_questions: testDefinition.questions.length,
      correct_answers: correctCount,
      answers: answers,
      taken_at: new Date().toISOString(),
      level: testDefinition.level,
      category: testDefinition.category,
      test_name: t(testDefinition.nameKey), // Store translated name for history
    };

    const { success, error } = await saveTestResult(result);

    if (success) {
      toast({
        title: t("toast.test_completed_title"),
        description: t("toast.test_completed_description", { score }),
      });
      navigate(`/tests/results/${testDefinition.id}`, { state: { result } });
    } else {
      toast({
        title: t("toast.save_error_title"),
        description: error || t("toast.save_error_description"),
        variant: "destructive",
      });
      // Still navigate to results, but indicate save failed
      navigate(`/tests/results/${testDefinition.id}`, { state: { result, saveError: error } });
    }
  };

  const renderQuestion = (question: Question) => {
    const currentResponse = userResponses[question.id];

    switch (question.type) {
      case 'qcm':
        return (
          <RadioGroup
            value={currentResponse as string || ""}
            onValueChange={(value) => handleResponseChange(question.id, value)}
            className="space-y-2"
          >
            {question.optionsKeys?.map(optionKey => (
              <div key={optionKey} className="flex items-center space-x-2">
                <RadioGroupItem value={t(optionKey)} id={optionKey} />
                <Label htmlFor={optionKey}>{t(optionKey)}</Label>
              </div>
            ))}
          </RadioGroup>
        );
      case 'multiple-choice':
        return (
          <div className="space-y-2">
            {question.optionsKeys?.map(optionKey => (
              <div key={optionKey} className="flex items-center space-x-2">
                <Checkbox
                  id={optionKey}
                  checked={Array.isArray(currentResponse) && currentResponse.includes(t(optionKey))}
                  onCheckedChange={(checked) => {
                    const prevResponses = Array.isArray(currentResponse) ? [...currentResponse] : [];
                    const translatedOption = t(optionKey);
                    if (checked) {
                      handleResponseChange(question.id, [...prevResponses, translatedOption]);
                    } else {
                      handleResponseChange(question.id, prevResponses.filter(res => res !== translatedOption));
                    }
                  }}
                />
                <Label htmlFor={optionKey}>{t(optionKey)}</Label>
              </div>
            ))}
          </div>
        );
      case 'free-text':
        return (
          <Input
            type="text"
            value={currentResponse as string || ""}
            onChange={(e) => handleResponseChange(question.id, e.target.value)}
            placeholder={t('test_page.your_answer_placeholder')}
          />
        );
      default:
        return <p>{t('test_page.unsupported_question_type')}</p>;
    }
  };

  const progress = ((currentQuestionIndex + 1) / testDefinition.questions.length) * 100;

  return (
    <div className="container mx-auto px-4 py-12">
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">{t(testDefinition.nameKey)}</CardTitle>
          <p className="text-sm text-muted-foreground">{t('test_page.question_counter', { current: currentQuestionIndex + 1, total: testDefinition.questions.length })}</p>
          <Progress value={progress} className="w-full mt-4" />
        </CardHeader>
        <CardContent className="space-y-6">
          {currentQuestion && (
            <>
              <p className="text-lg font-semibold">{t(currentQuestion.questionKey)}</p>
              {renderQuestion(currentQuestion)}
            </>
          )}
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleNextQuestion}>
            {currentQuestionIndex < testDefinition.questions.length - 1 ? t('test_page.continue_button') : t('test_page.finish_test_button')}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default TestPage;