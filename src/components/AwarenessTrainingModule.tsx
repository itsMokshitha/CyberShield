import { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { CYBER_QUIZ_QUESTIONS, PHISH_CHALLENGES } from '../data/threatData';

interface AwarenessTrainingModuleProps {
  bestScore: number;
  onBestScoreUpdate: (score: number) => void;
}

export function AwarenessTrainingModule({
  bestScore,
  onBestScoreUpdate,
}: AwarenessTrainingModuleProps) {
  const [activeTab, setActiveTab] = useState<'quiz' | 'challenges'>('quiz');

  // Quiz state
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Spot-the-Phish state
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [challengeGuess, setChallengeGuess] = useState<'phishing' | 'legit' | null>(null);
  const [challengeScore, setChallengeScore] = useState(0);
  const [challengesDone, setChallengesDone] = useState(false);

  const currentQuestion = CYBER_QUIZ_QUESTIONS[questionIdx];
  const currentChallenge = PHISH_CHALLENGES[challengeIdx];

  useEffect(() => {
    if (quizCompleted && score > bestScore) {
      onBestScoreUpdate(score);
    }
  }, [quizCompleted, score, bestScore, onBestScoreUpdate]);

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (questionIdx + 1 < CYBER_QUIZ_QUESTIONS.length) {
      setQuestionIdx((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleResetQuiz = () => {
    setQuestionIdx(0);
    setSelectedOption(null);
    setScore(0);
    setQuizCompleted(false);
  };

  const handleChallengeAnswer = (guess: 'phishing' | 'legit') => {
    if (challengeGuess !== null) return;
    setChallengeGuess(guess);
    const isCorrect =
      (guess === 'phishing' && currentChallenge.isPhishing) ||
      (guess === 'legit' && !currentChallenge.isPhishing);
    if (isCorrect) {
      setChallengeScore((prev) => prev + 1);
    }
  };

  const handleNextChallenge = () => {
    if (challengeIdx + 1 < PHISH_CHALLENGES.length) {
      setChallengeIdx((prev) => prev + 1);
      setChallengeGuess(null);
    } else {
      setChallengesDone(true);
    }
  };

  const handleResetChallenges = () => {
    setChallengeIdx(0);
    setChallengeGuess(null);
    setChallengeScore(0);
    setChallengesDone(false);
  };

  const quizPct = Math.round(((questionIdx + (selectedOption !== null ? 1 : 0)) / CYBER_QUIZ_QUESTIONS.length) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 7 · Interactive Learning
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Cyber Awareness Training
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Build practical threat-spotting instincts with an interactive cybersecurity quiz,
            real-world phishing identification challenges, instant scoring, and actionable learning tips.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('quiz')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'quiz'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Security Quiz (10)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('challenges')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'challenges'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Spot the Phish (5)
          </button>
        </div>
      </div>

      {activeTab === 'quiz' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          {/* Quiz Top Telemetry */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">
                Question{' '}
                <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {Math.min(questionIdx + 1, CYBER_QUIZ_QUESTIONS.length)} / {CYBER_QUIZ_QUESTIONS.length}
                </strong>{' '}
                · {currentQuestion.category}
              </span>
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                Score: <strong className="text-slate-900 dark:text-slate-100">{score}</strong> · Personal Best:{' '}
                <strong className="text-sky-600 dark:text-sky-400">{bestScore}/{CYBER_QUIZ_QUESTIONS.length}</strong>
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-600 dark:bg-sky-500 rounded-full transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${(quizCompleted ? 100 : quizPct) / 100})` }}
              />
            </div>
          </div>

          {quizCompleted ? (
            <div className="py-6 text-center space-y-5 max-w-lg mx-auto">
              <div className="w-14 h-14 mx-auto rounded-full bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex items-center justify-center">
                <Award className="w-7 h-7 text-sky-600 dark:text-sky-400" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  Training Complete
                </p>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
                  {score} / {CYBER_QUIZ_QUESTIONS.length} ({Math.round((score / CYBER_QUIZ_QUESTIONS.length) * 100)}%)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {score >= 9
                    ? 'Cyber Defense Specialist — Outstanding command of phishing detection and security fundamentals.'
                    : score >= 7
                      ? 'Strong Awareness — You spotted most threats accurately. Review any missed concepts and try the Spot-the-Phish lab.'
                      : 'Developing Skills — Retake the quiz and practice identifying spoofed domains and social engineering tactics.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="h-10 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retake Quiz
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('challenges')}
                  className="h-10 px-5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                >
                  Try Spot the Phish
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 leading-snug">
                {currentQuestion.question}
              </h2>

              <div className="space-y-2.5">
                {currentQuestion.options.map((option, idx) => {
                  const answered = selectedOption !== null;
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;

                  let buttonClasses =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-sky-400 dark:hover:border-sky-600 text-slate-800 dark:text-slate-200';
                  if (answered) {
                    if (isCorrect) {
                      buttonClasses =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                    } else if (isSelected && !isCorrect) {
                      buttonClasses =
                        'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                    } else {
                      buttonClasses =
                        'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 text-slate-500 dark:text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left px-4 py-3.5 rounded-lg border text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${buttonClasses}`}
                    >
                      <span className="flex items-start gap-3">
                        <span className="font-mono text-xs font-semibold mt-0.5 opacity-70">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>{option}</span>
                      </span>
                      {answered && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {answered && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {selectedOption === currentQuestion.correctIndex ? 'Correct Answer' : 'Incorrect Answer'}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-start gap-2 text-xs text-sky-700 dark:text-sky-400">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Learning Tip:</strong> {currentQuestion.tip}
                    </span>
                  </div>
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="h-10 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {questionIdx + 1 < CYBER_QUIZ_QUESTIONS.length ? 'Next Question' : 'View Final Score'}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Spot the Phish Challenge Mode */
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>
              Scenario{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {challengeIdx + 1} / {PHISH_CHALLENGES.length}
              </strong>{' '}
              · Channel: {currentChallenge.channel}
            </span>
            <span className="font-mono tabular-nums">
              Correct Identifications: <strong className="text-slate-900 dark:text-slate-100">{challengeScore}</strong>
            </span>
          </div>

          {challengesDone ? (
            <div className="py-6 text-center space-y-5 max-w-lg mx-auto">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center">
                <ShieldCheck className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Phishing Identification Lab Complete
                </p>
                <h2 className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {challengeScore} / {PHISH_CHALLENGES.length} Identified Correctly
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Practicing domain inspection, OTP protection, and sender verification builds fast
                  defensive habits against real-world phishing attacks.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetChallenges}
                className="h-10 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Practice Again
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Mock Artifact Card */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <span className="font-mono break-all">From: {currentChallenge.sender}</span>
                  <span>{currentChallenge.channel}</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 break-all">
                  {currentChallenge.subjectOrHeader}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                  {currentChallenge.body}
                </p>
              </div>

              {/* Decision Controls */}
              {challengeGuess === null ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleChallengeAnswer('phishing')}
                    className="h-11 px-5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    Report as Phishing
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChallengeAnswer('legit')}
                    className="h-11 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Mark as Legitimate
                  </button>
                </div>
              ) : (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    {(challengeGuess === 'phishing') === currentChallenge.isPhishing ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                    )}
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {(challengeGuess === 'phishing') === currentChallenge.isPhishing
                        ? 'Spot on! '
                        : 'Not quite. '}
                      This scenario is {currentChallenge.isPhishing ? 'Phishing' : 'Legitimate'}.
                    </p>
                  </div>

                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 pl-1">
                    {currentChallenge.redFlags.map((flag, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-xs text-sky-600 dark:text-sky-400 mt-1">•</span>
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 shrink-0" />
                      <span>
                        <strong>Takeaway:</strong> {currentChallenge.takeaway}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={handleNextChallenge}
                      className="h-9 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {challengeIdx + 1 < PHISH_CHALLENGES.length ? 'Next Scenario' : 'Finish Lab'}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
