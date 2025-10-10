import { useState, useCallback, useMemo } from "react";
import { WizardState, WizardStep } from "../types";

const STEP_ORDER: WizardStep[] = ["download", "upload", "review"];

export const useWizardState = () => {
  const [state, setState] = useState<WizardState>({
    currentStep: "download",
    files: [],
    parsedData: null,
    isProcessing: false,
    canProceed: false,
    errorMessage: undefined,
  });

  const updateState = useCallback((updates: Partial<WizardState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const goToStep = useCallback((step: WizardStep) => {
    setState((prev) => ({ ...prev, currentStep: step }));
  }, []);

  const goToNext = useCallback(() => {
    setState((prev) => {
      const currentIndex = STEP_ORDER.indexOf(prev.currentStep);
      if (currentIndex < STEP_ORDER.length - 1) {
        const nextStep = STEP_ORDER[currentIndex + 1];
        if (nextStep) {
          return { ...prev, currentStep: nextStep };
        }
      }
      return prev;
    });
  }, []);

  const goToPrevious = useCallback(() => {
    setState((prev) => {
      const currentIndex = STEP_ORDER.indexOf(prev.currentStep);
      if (currentIndex > 0) {
        const prevStep = STEP_ORDER[currentIndex - 1];
        if (prevStep) {
          return { ...prev, currentStep: prevStep };
        }
      }
      return prev;
    });
  }, []);

  const completedSteps = useMemo((): WizardStep[] => {
    const completed: WizardStep[] = [];
    const currentIndex = STEP_ORDER.indexOf(state.currentStep);

    // Download step is always completed once we move past it
    if (currentIndex > 0) completed.push("download");

    // Upload step is completed if we have parsed data and can proceed
    if (state.parsedData && state.canProceed && currentIndex > 1)
      completed.push("upload");

    return completed;
  }, [state.currentStep, state.parsedData, state.canProceed]);

  const canNavigateToStep = useCallback(
    (step: WizardStep): boolean => {
      const stepIndex = STEP_ORDER.indexOf(step);
      const currentIndex = STEP_ORDER.indexOf(state.currentStep);

      // Can always go back to previous steps
      if (stepIndex < currentIndex) return true;

      // Can go to next step if current step allows proceeding
      if (stepIndex === currentIndex + 1) return state.canProceed;

      // Can jump to non-adjacent steps only if they're completed
      return completedSteps.includes(step);
    },
    [state.currentStep, state.canProceed, completedSteps]
  );

  const reset = useCallback(() => {
    setState({
      currentStep: "download",
      files: [],
      parsedData: null,
      isProcessing: false,
      canProceed: false,
      errorMessage: undefined,
    });
  }, []);

  return {
    state,
    updateState,
    goToStep,
    goToNext,
    goToPrevious,
    getCompletedSteps: () => completedSteps,
    canNavigateToStep,
    reset,
  };
};
