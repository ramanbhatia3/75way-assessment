import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchCsrf, login, signup } from '../services/api';
import StatusBanner from '../components/StatusBanner';

export default function LoginPage({ onAuthSuccess }) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCsrf().catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = isSignup
        ? await signup(email, password)
        : await login(email, password);
      const user = res.data.user;
      onAuthSuccess(user);
      navigate(user.role === 'host' ? '/host' : '/');
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 max-w-md mx-auto space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">
        {isSignup ? 'Create Guest Account' : 'Sign In'}
      </h2>

      <StatusBanner type="error" message={errorMsg} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Please wait...' : isSignup ? 'Sign Up as Guest' : 'Login'}
        </button>
      </form>

      <div className="text-center text-sm text-slate-600">
        {isSignup ? 'Already have an account?' : 'New guest?'}{' '}
        <button
          type="button"
          onClick={() => {
            setIsSignup(!isSignup);
            setErrorMsg('');
          }}
          className="text-indigo-600 font-medium hover:underline cursor-pointer"
        >
          {isSignup ? 'Sign In' : 'Create an account'}
        </button>
      </div>
    </div>
  );
}
