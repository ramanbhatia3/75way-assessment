import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { getMe } from './services/api';
import Navbar from './components/Navbar';
import Loader from './components/Loader';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import GuestPage from './pages/GuestPage';
import HostPage from './pages/HostPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    getMe()
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setAuthChecked(true));
  }, []);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader message="Loading application..." />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
        <Navbar user={user} onLogout={() => setUser(null)} />
        <main className="max-w-6xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<HomePage user={user} />} />
            <Route path="/book" element={<GuestPage user={user} />} />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute user={user} roles={['guest', 'host']}>
                  <GuestPage user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/host"
              element={
                <ProtectedRoute user={user} roles={['host']}>
                  <HostPage />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<LoginPage onAuthSuccess={setUser} />} />
            <Route path="/signup" element={<SignupPage onAuthSuccess={setUser} />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
