import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { getMe } from './services/api';
import Navbar from './components/Navbar';
import Loader from './components/Loader';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import GuestPage from './pages/GuestPage';
import HostPage from './pages/HostPage';
import HostActivityPage from './pages/HostActivityPage';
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
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <div className="min-h-screen bg-cream text-ink overflow-x-hidden">
          <Navbar user={user} onLogout={() => setUser(null)} />
          <main className="max-w-6xl mx-auto px-4 py-6">
            <Routes>
              <Route path="/" element={<HomePage user={user} />} />
              <Route path="/book" element={<GuestPage user={user} section="book" />} />
              <Route
                path="/bookings"
                element={
                  <ProtectedRoute user={user} roles={['guest', 'host']}>
                    <GuestPage user={user} section="bookings" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/host"
                element={
                  <ProtectedRoute user={user} roles={['host']}>
                    <HostPage section="floor" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/host/reservations"
                element={
                  <ProtectedRoute user={user} roles={['host']}>
                    <HostPage section="reservations" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/host/tables"
                element={
                  <ProtectedRoute user={user} roles={['host']}>
                    <HostPage section="tables" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/host/activity"
                element={
                  <ProtectedRoute user={user} roles={['host']}>
                    <HostActivityPage />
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
    </MotionConfig>
  );
}

export default App;
