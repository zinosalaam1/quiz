import { useState, useEffect } from 'react';
import { Question, Player, PowerUpType, ScoreResult } from '../types/quiz';
import { quizService } from '../services/quizService';
import { Zap, Clock, Star, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuizGameProps {
  onComplete: () => void;
}

export function QuizGame({ onComplete }: QuizGameProps) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [removedOptions, setRemovedOptions] = useState<number[]>([]);
  const [activePowerUp, setActivePowerUp] = useState<PowerUpType | null>(null);
  const [timeFreeze, setTimeFreeze] = useState(false);

  useEffect(() => {
    loadQuestion();
  }, []);

  useEffect(() => {
    if (!question || timeRemaining <= 0 || showResult || timeFreeze) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [question, showResult, timeFreeze]);

  const loadQuestion = () => {
    const currentQuestion = quizService.getCurrentQuestion();
    const currentPlayer = quizService.getCurrentPlayer();

    if (!currentQuestion) {
      onComplete();
      return;
    }

    setQuestion(currentQuestion);
    setPlayer(currentPlayer);
    setTimeRemaining(currentQuestion.timeLimit);
    setSelectedOption(null);
    setShowResult(false);
    setResult(null);
    setRemovedOptions([]);
    setActivePowerUp(null);
    setTimeFreeze(false);
  };

  const handleTimeout = () => {
    if (selectedOption === null) {
      const timeoutResult = quizService.submitAnswer(-1, 0);
      setResult(timeoutResult);
      setShowResult(true);

      setTimeout(() => {
        const hasNext = quizService.nextQuestion();
        if (hasNext) {
          setQuestionNumber((prev) => prev + 1);
          loadQuestion();
        } else {
          onComplete();
        }
      }, 2000);
    }
  };

  const handleAnswer = (optionIndex: number) => {
    if (showResult || selectedOption !== null) return;

    setSelectedOption(optionIndex);

    const answerResult = quizService.submitAnswer(optionIndex, timeRemaining, activePowerUp || undefined);
    setResult(answerResult);
    setShowResult(true);

    if (answerResult.correct) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }

    setTimeout(() => {
      const hasNext = quizService.nextQuestion();
      if (hasNext) {
        setQuestionNumber((prev) => prev + 1);
        loadQuestion();
      } else {
        onComplete();
      }
    }, 2500);
  };

  const handlePowerUp = (type: PowerUpType) => {
    if (!question || !player) return;

    const success = quizService.usePowerUp(type);
    if (!success) return;

    setPlayer(quizService.getCurrentPlayer());

    if (type === 'fifty-fifty') {
      const toRemove = quizService.applyFiftyFifty(question);
      setRemovedOptions(toRemove);
    } else if (type === 'time-freeze') {
      setTimeFreeze(true);
      setTimeout(() => {
        setTimeRemaining((prev) => prev + 5);
        setTimeFreeze(false);
      }, 100);
    } else if (type === 'double-points') {
      setActivePowerUp(type);
    }
  };

  if (!question || !player) return null;

  const timePercentage = (timeRemaining / question.timeLimit) * 100;
  const isLowTime = timeRemaining <= 3;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm text-gray-500">Question {questionNumber} of 10</div>
              <div className="text-2xl font-black text-gray-900">{player.name}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Score</div>
              <div className="text-3xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {player.score}
              </div>
            </div>
          </div>

          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Flame className="w-4 h-4 text-orange-500" />
              <span className="font-semibold">{player.streak} streak</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="font-semibold">{Math.round(player.accuracy)}% accuracy</span>
            </div>
          </div>
        </div>

        {/* Power-ups */}
        <div className="bg-white rounded-2xl shadow-lg p-4 mb-6">
          <div className="flex gap-3 justify-center">
            {player.powerUps.map((powerUp) => (
              <button
                key={powerUp.type}
                onClick={() => handlePowerUp(powerUp.type)}
                disabled={powerUp.used || showResult}
                className={`flex-1 p-3 rounded-xl font-semibold text-sm transition-all ${
                  powerUp.used
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : activePowerUp === powerUp.type
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg'
                    : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg'
                }`}
              >
                {powerUp.type === 'fifty-fifty' && '50/50'}
                {powerUp.type === 'time-freeze' && '⏰ +5s'}
                {powerUp.type === 'double-points' && '×2 Points'}
              </button>
            ))}
          </div>
        </div>

        {/* Question */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  question.difficulty === 'easy'
                    ? 'bg-green-100 text-green-700'
                    : question.difficulty === 'medium'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {question.difficulty.toUpperCase()} • {question.basePoints} pts
              </span>

              <div className="flex items-center gap-2">
                <Clock className={`w-5 h-5 ${isLowTime ? 'text-red-500 animate-pulse' : 'text-gray-400'}`} />
                <span className={`text-2xl font-black ${isLowTime ? 'text-red-500' : 'text-gray-900'}`}>
                  {timeRemaining}s
                </span>
              </div>
            </div>

            <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ${
                  isLowTime ? 'bg-red-500' : 'bg-gradient-to-r from-green-500 to-blue-500'
                }`}
                style={{ width: `${timePercentage}%` }}
              />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-6">{question.text}</h2>

          <div className="space-y-3">
            {question.options.map((option, index) => {
              const isSelected = selectedOption === index;
              const isCorrect = question.correctAnswer === index;
              const isRemoved = removedOptions.includes(index);

              let buttonClass = 'bg-gray-50 hover:bg-gray-100 border-2 border-gray-300';

              if (showResult) {
                if (isCorrect) {
                  buttonClass = 'bg-green-100 border-2 border-green-500';
                } else if (isSelected && !isCorrect) {
                  buttonClass = 'bg-red-100 border-2 border-red-500';
                }
              } else if (isSelected) {
                buttonClass = 'bg-purple-100 border-2 border-purple-500';
              }

              return (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={showResult || isRemoved}
                  className={`w-full p-4 rounded-xl font-semibold text-left transition-all ${buttonClass} ${
                    isRemoved ? 'opacity-30 cursor-not-allowed' : ''
                  }`}
                >
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white mr-3 text-sm font-bold">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option}
                  {showResult && isCorrect && <span className="float-right">✓</span>}
                  {showResult && isSelected && !isCorrect && <span className="float-right">✗</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Result */}
        {showResult && result && (
          <div
            className={`rounded-2xl shadow-lg p-6 text-center ${
              result.correct ? 'bg-green-500' : 'bg-red-500'
            }`}
          >
            <div className="text-white">
              <div className="text-3xl font-black mb-2">{result.correct ? '🎉 Correct!' : '❌ Wrong Answer'}</div>
              {result.correct && (
                <div className="space-y-1">
                  <div className="text-lg">
                    +{result.points} base {result.speedBonus > 0 && `+ ${result.speedBonus} speed bonus`}{' '}
                    {result.streakBonus > 0 && `+ ${result.streakBonus} streak bonus`}
                  </div>
                  <div className="text-2xl font-bold">Total: +{result.totalPoints} points!</div>
                  {result.newStreak >= 3 && (
                    <div className="text-lg font-semibold">🔥 {result.newStreak} streak!</div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
