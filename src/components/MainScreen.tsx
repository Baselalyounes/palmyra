import React, { useContext } from 'react';
import { User } from '../types';
import { LanguageContext } from '../context/LanguageContext';

interface MainScreenProps {
  user: User;
  onLogout: () => void;
  onUpdateUser: (user: User) => void;
}

const MainScreen: React.FC<MainScreenProps> = ({ user, onLogout, onUpdateUser }) => {
  const context = useContext(LanguageContext);
  const t = context?.t || ((key) => key);

  return (
    <div className="min-h-screen bg-aurora-bg text-aurora-text-primary">
      <header className="bg-aurora-surface border-b border-aurora-primary p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold font-display">Palmyra</h1>
          <div className="flex items-center gap-4">
            <span className="text-aurora-text-secondary">{user.nickname}</span>
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-aurora-primary hover:bg-aurora-secondary rounded-lg transition-colors"
            >
              {t('logout')}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Fingerprint Card */}
          <div className="bg-aurora-surface border border-aurora-primary rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Digital Fingerprint</h2>
            <div className="flex gap-2">
              {user.fingerprint.colors.map((color, idx) => (
                <div
                  key={idx}
                  className="w-12 h-12 rounded-lg"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <p className="text-aurora-text-secondary text-sm mt-4">{user.id}</p>
          </div>

          {/* Stats Card */}
          <div className="bg-aurora-surface border border-aurora-primary rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Reputation</h2>
            <div className="space-y-4">
              <div>
                <p className="text-aurora-text-secondary text-sm">Gems Received</p>
                <p className="text-2xl font-bold">{user.gems.received}</p>
              </div>
              <div>
                <p className="text-aurora-text-secondary text-sm">Gems Given</p>
                <p className="text-2xl font-bold">{user.gems.given}</p>
              </div>
            </div>
          </div>

          {/* Info Card */}
          <div className="bg-aurora-surface border border-aurora-primary rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">{t('profile')}</h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-aurora-text-secondary">DID</p>
                <p className="font-mono text-xs">{user.did}</p>
              </div>
              <div>
                <p className="text-aurora-text-secondary">Created</p>
                <p>{new Date(user.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Feed Section */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Feed</h2>
          <div className="bg-aurora-surface border border-aurora-primary rounded-lg p-6 text-center">
            <p className="text-aurora-text-secondary">Content feed coming soon...</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MainScreen;
