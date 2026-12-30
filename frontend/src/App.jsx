import { useState } from 'react';
import GuestTab from './components/GuestTab';
import HostTab from './components/HostTab';

function App() {
  const [activeTab, setActiveTab] = useState('guest');

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900">Dining Reservations</h1>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('guest')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
                activeTab === 'guest'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Guest
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('host')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
                activeTab === 'host'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Host
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {activeTab === 'guest' ? <GuestTab /> : <HostTab />}
      </main>
    </div>
  );
}

export default App;
