import { useCallback, useEffect, useReducer, useRef } from "react";
import { SESSION_LENGTH, makeAnswers, makeQuestion } from "../game/math";
import type { AnswerFeedback, GameResult, MathQuestion, OperationMode } from "../types";

interface GameState {
  mode: OperationMode;
  currentQuestion: MathQuestion;
  answers: number[];
  score: number;
  streak: number;
  highestStreak: number;
  questionsCompleted: number;
  attemptsThisSession: number;
  starsEarnedThisSession: number;
  selectedAnswer: number | null;
  attemptedWrongAnswers: number[];
  feedback: AnswerFeedback;
  isResolving: boolean;
  showStarBurst: boolean;
  errorAnimationID: number;
  result: GameResult | null;
}

type GameAction =
  | { type: "correct"; answer: number }
  | { type: "incorrect"; answer: number }
  | { type: "hideStarBurst" }
  | { type: "clearWrongFeedback" }
  | { type: "advance" }
  | { type: "restart"; mode: OperationMode };

const makeQuestionState = (mode: OperationMode) => {
  const question = makeQuestion(mode);
  return {
    currentQuestion: question,
    answers: makeAnswers(question.answer),
    selectedAnswer: null,
    attemptedWrongAnswers: [],
    feedback: null,
    isResolving: false,
    showStarBurst: false
  };
};

const createInitialState = (mode: OperationMode): GameState => ({
  mode,
  ...makeQuestionState(mode),
  score: 0,
  streak: 0,
  highestStreak: 0,
  questionsCompleted: 0,
  attemptsThisSession: 0,
  starsEarnedThisSession: 0,
  errorAnimationID: 0,
  result: null
});

const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case "correct": {
      const streak = state.streak + 1;

      return {
        ...state,
        selectedAnswer: action.answer,
        feedback: "correct",
        isResolving: true,
        score: state.score + 1,
        streak,
        highestStreak: Math.max(state.highestStreak, streak),
        questionsCompleted: state.questionsCompleted + 1,
        attemptsThisSession: state.attemptsThisSession + 1,
        starsEarnedThisSession: state.starsEarnedThisSession + 1,
        showStarBurst: true
      };
    }

    case "incorrect":
      return {
        ...state,
        selectedAnswer: action.answer,
        feedback: "incorrect",
        streak: 0,
        attemptsThisSession: state.attemptsThisSession + 1,
        attemptedWrongAnswers: Array.from(new Set([...state.attemptedWrongAnswers, action.answer])),
        errorAnimationID: state.errorAnimationID + 1
      };

    case "hideStarBurst":
      return {
        ...state,
        showStarBurst: false
      };

    case "clearWrongFeedback":
      if (state.feedback !== "incorrect") {
        return state;
      }

      return {
        ...state,
        selectedAnswer: null,
        feedback: null
      };

    case "advance":
      if (state.questionsCompleted >= SESSION_LENGTH) {
        return {
          ...state,
          showStarBurst: false,
          result: {
            mode: state.mode,
            correctAnswers: state.score,
            attempts: state.attemptsThisSession,
            highestStreak: state.highestStreak,
            starsEarned: state.starsEarnedThisSession,
            sessionLength: SESSION_LENGTH
          }
        };
      }

      return {
        ...state,
        ...makeQuestionState(state.mode)
      };

    case "restart":
      return createInitialState(action.mode);

    default:
      return state;
  }
};

export const useGameSession = (
  mode: OperationMode,
  recordAnswer: (correct: boolean, currentStreak: number) => void
) => {
  const [state, dispatch] = useReducer(gameReducer, mode, createInitialState);
  const timers = useRef<Array<ReturnType<typeof window.setTimeout>>>([]);

  const clearTimers = useCallback(() => {
    for (const timer of timers.current) {
      window.clearTimeout(timer);
    }
    timers.current = [];
  }, []);

  const schedule = useCallback((callback: () => void, delay: number) => {
    const timer = window.setTimeout(callback, delay);
    timers.current.push(timer);
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const selectAnswer = useCallback(
    (answer: number) => {
      if (
        state.result ||
        state.isResolving ||
        state.attemptedWrongAnswers.includes(answer)
      ) {
        return;
      }

      clearTimers();

      if (answer === state.currentQuestion.answer) {
        const nextStreak = state.streak + 1;
        dispatch({ type: "correct", answer });
        recordAnswer(true, nextStreak);
        schedule(() => dispatch({ type: "hideStarBurst" }), 450);
        schedule(() => dispatch({ type: "advance" }), 900);
      } else {
        dispatch({ type: "incorrect", answer });
        recordAnswer(false, 0);
        schedule(() => dispatch({ type: "clearWrongFeedback" }), 550);
      }
    },
    [clearTimers, recordAnswer, schedule, state]
  );

  const restart = useCallback(() => {
    clearTimers();
    dispatch({ type: "restart", mode });
  }, [clearTimers, mode]);

  return {
    state,
    selectAnswer,
    restart,
    questionsRemaining: Math.max(SESSION_LENGTH - state.questionsCompleted, 0),
    sessionLength: SESSION_LENGTH
  };
};
