import { useState } from 'react';
import { Users, Trophy, Gamepad2 } from 'lucide-react';

interface QuizLobbyProps {
  onStart: (playerName: string, mode: 'solo' | 'team' | 'tournament') => void;
}

export function QuizLobby({ onStart }: QuizLobbyProps) {
  const [playerName, setPlayerName] = useState('');
  const [selectedMode, setSelectedMode] = useState<'solo' | 'team' | 'tournament'>('team');

  const handleStart = () => {
    if (playerName.trim()) {
      onStart(playerName.trim(), selectedMode);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4">
            <Gamepad2 className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-black text-gray-900 mb-2">Tour Arcade Quiz</h1>
          <p className="text-gray-600 text-lg">Test your knowledge. Compete for glory.</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name</label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none"
              onKeyDown={(e) => e.key === 'Enter' && handleStart()}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Game Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setSelectedMode('team')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedMode === 'team'
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-300 hover:border-purple-300'
                }`}
              >
                <Users className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="font-bold text-sm">Team</div>
                <div className="text-xs text-gray-500">×1 points</div>
              </button>

              <button
                onClick={() => setSelectedMode('tournament')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedMode === 'tournament'
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-300 hover:border-purple-300'
                }`}
              >
                <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
                <div className="font-bold text-sm">Tournament</div>
                <div className="text-xs text-gray-500">×2 points</div>
              </button>
            </div>
          </div>

          <button
            onClick={handleStart}
            disabled={!playerName.trim()}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
          >
            Start Quiz
          </button>
        </div>

        <div className="mt-8 p-4 bg-gray-50 rounded-xl">
          <h3 className="font-bold text-sm text-gray-700 mb-2">How to Play:</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Answer questions before time runs out</li>
            <li>• Faster answers = more bonus points</li>
            <li>• Get 3 correct in a row for streak bonuses</li>
            <li>• Use power-ups wisely (1 per game)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
