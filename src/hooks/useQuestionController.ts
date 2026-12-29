/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useMemo } from "react";
import { ModeConfig, Question, Visibility } from "../lib/schemaTypes";
import { useStepNavigation } from "./useStepNavigation";
import { ManualWorkspace } from "./useManualState";
import type { SensitiveSkipAction } from "../lib/answerUiPolicy";

export interface SectionProgressSummary {
  id: string;
  title: string;
  firstStepIndex: number;
  answeredCount: number;
  totalCount: number;
  isCurrent: boolean;
}

export function useQuestionController(
  config: ModeConfig,
  workspace: ManualWorkspace,
  onFinish: () => void
) {
  const { currentStepIndex, progress, next, back, jumpToStep, isFirst, isLast } = useStepNavigation(
    config.questions.length,
    onFinish
  );

  const currentQuestion = config.questions[currentStepIndex] || config.questions[0];
  const section = config.sections.find((s) => s.id === currentQuestion.sectionId);
  const sectionIndex = config.sections.findIndex((s) => s.id === section?.id);

  const sectionsWithProgress = useMemo<SectionProgressSummary[]>(() => {
    return config.sections
      .map((sec) => {
        const firstStepIndex = config.questions.findIndex((q) => q.sectionId === sec.id);
        const sectionQuestions = config.questions.filter((q) => q.sectionId === sec.id);
        const answeredCount = sectionQuestions.filter(
          (q) => workspace.hasResponse(q.id)
        ).length;

        return {
          id: sec.id,
          title: sec.title,
          firstStepIndex,
          answeredCount,
          totalCount: sectionQuestions.length,
          isCurrent: sec.id === section?.id,
        };
      })
      .filter((sec) => sec.totalCount > 0 && sec.firstStepIndex >= 0);
  }, [config.questions, config.sections, section?.id, workspace]);

  const nextUnansweredIndex = useMemo(() => {
    for (let offset = 1; offset < config.questions.length; offset += 1) {
      const candidateIndex = (currentStepIndex + offset) % config.questions.length;
      const q = config.questions[candidateIndex];
      if (!workspace.hasResponse(q.id)) {
        return candidateIndex;
      }
    }
    return -1;
  }, [config.questions, currentStepIndex, workspace]);

  const jumpToSection = useCallback(
    (sectionId: string) => {
      const targetIndex = config.questions.findIndex((q) => q.sectionId === sectionId);
      if (targetIndex >= 0) {
        jumpToStep(targetIndex);
      }
    },
    [config.questions, jumpToStep]
  );

  const jumpToNextUnanswered = useCallback(() => {
    if (nextUnansweredIndex >= 0) {
      jumpToStep(nextUnansweredIndex);
    }
  }, [jumpToStep, nextUnansweredIndex]);

  const handleAnswerChange = useCallback(
    (question: Question, value: string | string[] | number) => {
      workspace.updateAnswer(question.id, value);
    },
    [workspace]
  );

  const handleSensitiveSkip = useCallback(
    (question: Question, action: SensitiveSkipAction) => {
      if (action.shouldClearAnswer) {
        workspace.clearAnswer(question.id);
      }
      workspace.updateVisibility(question.id, action.visibility);
      next();
    },
    [workspace, next]
  );

  return {
    currentQuestion,
    section,
    sectionIndex,
    sectionsWithProgress,
    nextUnansweredIndex,
    jumpToStep,
    jumpToSection,
    jumpToNextUnanswered,
    progress,
    currentStepIndex,
    totalSteps: config.questions.length,
    getStepProps: () => ({
      question: currentQuestion,
      value: workspace.getAnswer(currentQuestion.id),
      onChange: (val: string | string[] | number) => handleAnswerChange(currentQuestion, val),
      note: workspace.getAnswerNote(currentQuestion.id),
      onNoteChange: (note: string) => workspace.updateAnswerNote(currentQuestion.id, note),
      visibility: workspace.getVisibility(currentQuestion),
      onVisibilityChange: (vis: Visibility) => workspace.updateVisibility(currentQuestion.id, vis),
      onSensitiveSkip: (action: SensitiveSkipAction) =>
        handleSensitiveSkip(currentQuestion, action),
      onNext: next,
      onBack: back,
      isFirst,
      isLast,
    }),
  };
}
