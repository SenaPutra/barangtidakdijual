import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';

const AuthModal = ({ onClose }) => {
  const { t } = useTranslation();
  const { login, loginWithEmail, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        const res = await api.get(`/auth/callback?code=${tokenResponse.code}`);
        login(res.data.user, res.data.token);
        onClose();
      } catch (err) {
        console.error('Login failed', err);
        setError(err.response?.data?.error || 'Google Login failed');
      } finally {
        setLoading(false);
      }
    },
    flow: 'auth-code',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        await register(name, email, password);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-3xl p-8 relative shadow-2xl border border-gray-100 dark:border-gray-800">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
          <X className="w-6 h-6 text-gray-700 dark:text-white" />
        </button>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-red-600 mb-2">BTD</h2>
          <p className="font-bold text-xl text-gray-900 dark:text-white">{isLogin ? t('auth.login') : t('auth.register')}</p>
        </div>

        {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-xl mb-4 text-sm font-semibold border border-red-100 dark:border-red-900/30">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-bold mb-1 ml-1 text-gray-700 dark:text-gray-300">{t('auth.name')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none text-gray-900 dark:text-white border border-transparent dark:border-gray-700"
                placeholder="Jules Verne"
                required
                disabled={loading}
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-bold mb-1 ml-1 text-gray-700 dark:text-gray-300">{t('auth.email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none text-gray-900 dark:text-white border border-transparent dark:border-gray-700"
              placeholder="user@example.com"
              required
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1 ml-1 text-gray-700 dark:text-gray-300">{t('auth.password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none text-gray-900 dark:text-white border border-transparent dark:border-gray-700"
              placeholder="••••••••"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 text-white py-3 rounded-full font-bold text-lg hover:bg-red-700 transition-all active:scale-[0.98] disabled:opacity-50 mt-4 flex items-center justify-center gap-3 shadow-lg shadow-red-200 dark:shadow-none"
          >
            {loading && <LoadingSpinner size="sm" color="white" />}
            {isLogin ? t('auth.login') : t('auth.register')}
          </button>
        </form>

        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-gray-100 dark:border-gray-800"></div>
          <span className="px-4 text-xs font-bold text-gray-400 dark:text-gray-600 uppercase tracking-widest">{t('auth.or')}</span>
          <div className="flex-1 border-t border-gray-100 dark:border-gray-800"></div>
        </div>

        <button
          onClick={() => googleLogin()}
          disabled={loading}
          className="w-full border-2 border-gray-200 dark:border-gray-700 py-3 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-300 disabled:opacity-50"
        >
          {loading ? (
            <LoadingSpinner size="sm" />
          ) : (
            <>
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" className="w-5 h-5" />
              {t('auth.google')}
            </>
          )}
        </button>

        <div className="mt-8 text-center text-sm">
          <span className="text-gray-500 dark:text-gray-400 font-semibold">{isLogin ? t('auth.no_account') : t('auth.have_account')} </span>
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-red-600 font-bold hover:underline"
            disabled={loading}
          >
            {isLogin ? t('auth.register') : t('auth.login')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
