import { useEffect, useState } from 'react';
import { Trophy, Star, Zap, Target, Award } from 'lucide-react';
import { quizService } from '../services/quizService';
import { Player, LeaderboardEntry } from '../types/quiz';

interface QuizResultsProps {
  onPlayAgain: () => void;
}

export function QuizResults({ onPlayAgain }: QuizResultsProps) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [playerRank, setPlayerRank] = useState<number>(0);

  useEffect(() => {
    const currentPlayer = quizService.getCurrentPlayer();
    setPlayer(currentPlayer);

    const dailyLeaderboard = quizService.getLeaderboard('daily');
    setLeaderboard(dailyLeaderboard.slice(0, 10));

    if (currentPlayer) {
      const rank = dailyLeaderboard.findIndex((entry) => entry.playerId === currentPlayer.id) + 1;
      setPlayerRank(rank);
    }
  }, []);

  if (!player) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        {/* Results Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mb-4">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-black text-gray-900 mb-2">Quiz Complete!</h1>
            <p className="text-gray-600">Great job, {player.name}!</p>
          </div>

          {/* Score Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="text-center p-4 bg-purple-50 rounded-2xl">
              <Trophy className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-3xl font-black text-purple-600">{player.score}</div>
              <div className="text-sm text-gray-600">Total Score</div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-2xl">
              <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-3xl font-black text-green-600">{Math.round(player.accuracy)}%</div>
              <div className="text-sm text-gray-600">Accuracy</div>
            </div>

            <div className="text-center p-4 bg-blue-50 rounded-2xl">
              <Zap className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-3xl font-black text-blue-600">{Math.round(player.speedAverage)}%</div>
              <div className="text-sm text-gray-600">Avg Speed</div>
            </div>

            <div className="text-center p-4 bg-orange-50 rounded-2xl">
              <Star className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <div className="text-3xl font-black text-orange-600">{player.answersCorrect}/10</div>
              <div className="text-sm text-gray-600">Correct</div>
            </div>
          </div>

          {/* Rank Badge */}
          {playerRank > 0 && playerRank <= 10 && (
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl p-6 text-center mb-8">
              <Award className="w-12 h-12 text-white mx-auto mb-2" />
              <div className="text-white text-2xl font-black">You're #{playerRank} on Today's Leaderboard! 🎉</div>
            </div>
          )}

          <button
            onClick={onPlayAgain}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all"
          >
            Play Again
          </button>
        </div>

        {/* Leaderboard */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Today's Leaderboard
          </h2>

          {leaderboard.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No players yet. Be the first to play!
            </div>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((entry, index) => {
                const isCurrentPlayer = entry.playerId === player.id;
                const rank = index + 1;

                return (
                  <div
                    key={entry.playerId}
                    className={`flex items-center gap-4 p-4 rounded-xl ${
                      isCurrentPlayer
                        ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-500'
                        : 'bg-gray-50'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${
                        rank === 1
                          ? 'bg-yellow-400 text-white'
                          : rank === 2
                          ? 'bg-gray-400 text-white'
                          : rank === 3
                          ? 'bg-orange-400 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {rank}
                    </div>

                    <div className="flex-1">
                      <div className="font-bold text-gray-900">
                        {entry.playerName}
                        {isCurrentPlayer && <span className="ml-2 text-purple-600">(You)</span>}
                      </div>
                      <div className="text-sm text-gray-600">
                        {Math.round(entry.accuracy)}% accuracy • {Math.round(entry.speedAverage)}% avg speed
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-2xl font-black text-purple-600">{entry.score}</div>
                      <div className="text-xs text-gray-500">points</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
