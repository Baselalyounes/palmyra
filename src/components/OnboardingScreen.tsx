import React, { useState } from 'react';
import { User, PrivacyLevel } from '../types';

interface OnboardingScreenProps {
  onComplete: (user: User) => void;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [nickname, setNickname] = useState('');

  const handleStart = () => {
    if (nickname.trim()) {
      const newUser: User = {
        id: crypto.randomUUID(),
        did: `did:aurora:${Math.random().toString(36).substr(2, 9)}`,
        nickname,
        fingerprint: {
          vector: [0.5, 0.3, 0.8, 0.2, 0.6],
          colors: ['#4A6CF7', '#34D399', '#FBBF24', '#F472B6', '#60A5FA'],
        },
        gems: { received: 0, given: 0 },
        leaves: [],
        createdAt: new Date().toISOString(),
        privacySettings: {
          bio: PrivacyLevel.PRIVATE,
          location: PrivacyLevel.PRIVATE,
          fingerprint: PrivacyLevel.PRIVATE,
        },
      };
      onComplete(newUser);
    }
  };

  return (
    <div className="min-h-screen bg-aurora-bg text-aurora-text-primary flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <h1 className="text-4xl font-bold mb-4 font-display">Palmyra</h1>
        <p className="text-aurora-text-secondary mb-8">The Social OS</p>
        
        <div className="mb-8">
          <input
            type="text"
            placeholder="Choose your nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleStart()}
            className="w-full px-4 py-2 bg-aurora-surface border border-aurora-primary rounded-lg text-aurora-text-primary placeholder-aurora-text-secondary focus:outline-none focus:border-aurora-secondary"
          />
        </div>

        <button
          onClick={handleStart}
          disabled={!nickname.trim()}
          className="w-full bg-aurora-primary hover:bg-aurora-secondary disabled:bg-aurora-text-secondary disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          Start
        </button>
      </div>
    </div>
  );
};

export default OnboardingScreen;
