import {
  Question,
  Player,
  GameSession,
  Answer,
  ScoreResult,
  LeaderboardEntry,
  PowerUpType,
  DIFFICULTY_CONFIG,
  STREAK_BONUSES,
  GAME_MULTIPLIERS,
} from '../types/quiz';

// Mock question database
const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 'q1',
    text: 'What is the capital of France?',
    options: ['London', 'Berlin', 'Paris', 'Madrid'],
    correctAnswer: 2,
    difficulty: 'easy',
    basePoints: 10,
    timeLimit: 15,
  },
  {
    id: 'q2',
    text: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    correctAnswer: 1,
    difficulty: 'easy',
    basePoints: 10,
    timeLimit: 15,
  },
  {
    id: 'q3',
    text: 'What is the smallest prime number?',
    options: ['0', '1', '2', '3'],
    correctAnswer: 2,
    difficulty: 'medium',
    basePoints: 20,
    timeLimit: 10,
  },
  {
    id: 'q4',
    text: 'Who painted the Mona Lisa?',
    options: ['Van Gogh', 'Picasso', 'Da Vinci', 'Rembrandt'],
    correctAnswer: 2,
    difficulty: 'medium',
    basePoints: 20,
    timeLimit: 10,
  },
  {
    id: 'q5',
    text: 'What is the speed of light in vacuum?',
    options: ['299,792 km/s', '300,000 km/s', '299,792,458 m/s', '186,282 mi/s'],
    correctAnswer: 2,
    difficulty: 'hard',
    basePoints: 30,
    timeLimit: 7,
  },
  {
    id: 'q6',
    text: 'Which element has the atomic number 1?',
    options: ['Helium', 'Hydrogen', 'Lithium', 'Carbon'],
    correctAnswer: 1,
    difficulty: 'easy',
    basePoints: 10,
    timeLimit: 15,
  },
  {
    id: 'q7',
    text: 'In what year did World War II end?',
    options: ['1943', '1944', '1945', '1946'],
    correctAnswer: 2,
    difficulty: 'medium',
    basePoints: 20,
    timeLimit: 10,
  },
  {
    id: 'q8',
    text: 'What is the largest ocean on Earth?',
    options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'],
    correctAnswer: 3,
    difficulty: 'easy',
    basePoints: 10,
    timeLimit: 15,
  },
  {
    id: 'q9',
    text: 'Who developed the theory of relativity?',
    options: ['Newton', 'Einstein', 'Galileo', 'Hawking'],
    correctAnswer: 1,
    difficulty: 'medium',
    basePoints: 20,
    timeLimit: 10,
  },
  {
    id: 'q10',
    text: 'What is the chemical formula for water?',
    options: ['H2O', 'CO2', 'O2', 'H2O2'],
    correctAnswer: 0,
    difficulty: 'easy',
    basePoints: 10,
    timeLimit: 15,
  },
];

class QuizService {
  private currentSession: GameSession | null = null;
  private currentPlayer: Player | null = null;

  // Initialize a new game session
  createSession(playerName: string, mode: 'solo' | 'team' | 'tournament' = 'solo'): { session: GameSession; player: Player } {
    const playerId = this.generateId();
    const playerCode = this.generatePlayerCode();

    const player: Player = {
      id: playerId,
      name: playerName,
      code: playerCode,
      score: 0,
      streak: 0,
      accuracy: 0,
      speedAverage: 0,
      answersCorrect: 0,
      answersTotal: 0,
      powerUps: [
        { type: 'fifty-fifty', used: false },
        { type: 'time-freeze', used: false },
        { type: 'double-points', used: false },
      ],
    };

    // Shuffle questions for anti-cheat
    const questions = this.shuffleArray([...SAMPLE_QUESTIONS]).slice(0, 10);

    const session: GameSession = {
      id: this.generateId(),
      players: [player],
      currentQuestionIndex: 0,
      questions,
      status: 'waiting',
      mode,
      round: 1,
    };

    this.currentSession = session;
    this.currentPlayer = player;

    return { session, player };
  }

  // Start the game
  startGame(): GameSession {
    if (!this.currentSession) throw new Error('No active session');

    this.currentSession.status = 'active';
    this.currentSession.startTime = Date.now();

    return this.currentSession;
  }

  // Get current question
  getCurrentQuestion(): Question | null {
    if (!this.currentSession) return null;

    const { currentQuestionIndex, questions } = this.currentSession;

    if (currentQuestionIndex >= questions.length) return null;

    return questions[currentQuestionIndex];
  }

  // Submit answer and calculate score
  submitAnswer(selectedOption: number, timeRemaining: number, powerUpActive?: PowerUpType): ScoreResult {
    if (!this.currentSession || !this.currentPlayer) {
      throw new Error('No active session or player');
    }

    const question = this.getCurrentQuestion();
    if (!question) throw new Error('No active question');

    const correct = selectedOption === question.correctAnswer;
    let points = 0;
    let speedBonus = 0;
    let streakBonus = 0;

    if (correct) {
      // Base points
      points = question.basePoints;

      // Speed bonus
      speedBonus = Math.floor((timeRemaining / question.timeLimit) * question.basePoints);
      points += speedBonus;

      // Update streak
      this.currentPlayer.streak += 1;

      // Check for streak bonus
      if (STREAK_BONUSES[this.currentPlayer.streak]) {
        streakBonus = STREAK_BONUSES[this.currentPlayer.streak];
        points += streakBonus;
      }

      // Double points power-up
      if (powerUpActive === 'double-points') {
        points *= 2;
      }

      this.currentPlayer.answersCorrect += 1;
    } else {
      // Reset streak on wrong answer
      this.currentPlayer.streak = 0;
    }

    // Update player stats
    this.currentPlayer.answersTotal += 1;
    this.currentPlayer.score += points;
    this.currentPlayer.accuracy = (this.currentPlayer.answersCorrect / this.currentPlayer.answersTotal) * 100;

    // Update speed average
    const speedPercentage = (timeRemaining / question.timeLimit) * 100;
    this.currentPlayer.speedAverage =
      (this.currentPlayer.speedAverage * (this.currentPlayer.answersTotal - 1) + speedPercentage) / this.currentPlayer.answersTotal;

    return {
      correct,
      points: correct ? question.basePoints : 0,
      speedBonus,
      streakBonus,
      totalPoints: points,
      newStreak: this.currentPlayer.streak,
    };
  }

  // Move to next question
  nextQuestion(): boolean {
    if (!this.currentSession) return false;

    this.currentSession.currentQuestionIndex += 1;

    if (this.currentSession.currentQuestionIndex >= this.currentSession.questions.length) {
      this.currentSession.status = 'completed';
      this.saveToLeaderboard();
      return false;
    }

    return true;
  }

  // Use power-up
  usePowerUp(type: PowerUpType): boolean {
    if (!this.currentPlayer) return false;

    const powerUp = this.currentPlayer.powerUps.find(p => p.type === type);
    if (!powerUp || powerUp.used) return false;

    powerUp.used = true;
    return true;
  }

  // Apply 50/50 power-up
  applyFiftyFifty(question: Question): number[] {
    const wrongOptions = question.options
      .map((_, index) => index)
      .filter(index => index !== question.correctAnswer);

    // Shuffle and take 2 wrong options to remove
    const shuffled = this.shuffleArray(wrongOptions);
    return shuffled.slice(0, 2);
  }

  // Get current player
  getCurrentPlayer(): Player | null {
    return this.currentPlayer;
  }

  // Get current session
  getCurrentSession(): GameSession | null {
    return this.currentSession;
  }

  // Save score to leaderboard
  private saveToLeaderboard(): void {
    if (!this.currentPlayer) return;

    const leaderboard = this.getLeaderboard('daily');
    const entry: LeaderboardEntry = {
      playerId: this.currentPlayer.id,
      playerName: this.currentPlayer.name,
      score: this.currentPlayer.score,
      accuracy: this.currentPlayer.accuracy,
      speedAverage: this.currentPlayer.speedAverage,
      date: Date.now(),
    };

    leaderboard.push(entry);
    leaderboard.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.speedAverage !== a.speedAverage) return b.speedAverage - a.speedAverage;
      return b.accuracy - a.accuracy;
    });

    localStorage.setItem('quiz_leaderboard_daily', JSON.stringify(leaderboard.slice(0, 100)));
  }

  // Get leaderboard
  getLeaderboard(period: 'daily' | 'weekly' | 'monthly'): LeaderboardEntry[] {
    const stored = localStorage.getItem(`quiz_leaderboard_${period}`);
    return stored ? JSON.parse(stored) : [];
  }

  // Helper: Generate random ID
  private generateId(): string {
    return Math.random().toString(36).substring(2, 11);
  }

  // Helper: Generate player code
  private generatePlayerCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  // Helper: Shuffle array
  private shuffleArray<T>(array: T[]): T[] {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }
}

export const quizService = new QuizService();
