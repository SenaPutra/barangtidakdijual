import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';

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
        setError('Google Login failed');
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] p-8 sm:p-10 relative shadow-2xl border border-white/20 dark:border-slate-800 max-h-[90vh] overflow-y-auto"
      >
        <button onClick={onClose} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all z-10">
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-8 sm:mb-10">
          <div className="w-14 h-14 sm:w-16 sm:h-16 accent-gradient rounded-2xl flex items-center justify-center text-white font-black text-2xl sm:text-3xl mx-auto mb-6 shadow-xl shadow-orange-500/20">
            B
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
            {isLogin ? t('auth.login') : t('auth.register')}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-xs sm:text-sm mt-2">
            Welcome to the home of masterpieces.
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 p-4 rounded-2xl mb-6 text-sm font-bold border border-red-100 dark:border-red-900/30"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-black uppercase tracking-widest mb-2 ml-1 text-slate-500">{t('auth.name')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl focus:ring-2 focus:ring-orange-500/50 outline-none text-slate-900 dark:text-white border border-transparent dark:border-slate-700 transition-all font-medium"
                placeholder="Full Name"
                required
                disabled={loading}
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-black uppercase tracking-widest mb-2 ml-1 text-slate-500">{t('auth.email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl focus:ring-2 focus:ring-orange-500/50 outline-none text-slate-900 dark:text-white border border-transparent dark:border-slate-700 transition-all font-medium"
              placeholder="email@example.com"
              required
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-widest mb-2 ml-1 text-slate-500">{t('auth.password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl focus:ring-2 focus:ring-orange-500/50 outline-none text-slate-900 dark:text-white border border-transparent dark:border-slate-700 transition-all font-medium"
              placeholder="••••••••"
              required
              disabled={loading}
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full accent-gradient text-white py-3.5 sm:py-4 rounded-2xl font-black text-base sm:text-lg hover:brightness-110 transition-all disabled:opacity-50 mt-4 sm:mt-6 flex items-center justify-center gap-3 shadow-xl shadow-orange-500/20"
          >
            {loading && <LoadingSpinner size="sm" color="white" />}
            {isLogin ? t('auth.login') : t('auth.register')}
          </motion.button>
        </form>

        <div className="flex items-center my-6 sm:my-8">
          <div className="flex-1 border-t border-slate-100 dark:border-slate-800"></div>
          <span className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t('auth.or')}</span>
          <div className="flex-1 border-t border-slate-100 dark:border-slate-800"></div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02, backgroundColor: 'rgba(0,0,0,0.02)' }}
          whileTap={{ scale: 0.98 }}
          onClick={() => googleLogin()}
          disabled={loading}
          className="w-full border-2 border-slate-100 dark:border-slate-800 py-3 sm:py-3.5 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-300 disabled:opacity-50"
        >
          {loading ? (
            <LoadingSpinner size="sm" />
          ) : (
            <>
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" className="w-5 h-5" />
              <span className="text-sm font-black uppercase tracking-tight">{t('auth.google')}</span>
            </>
          )}
        </motion.button>

        <div className="mt-8 sm:mt-10 text-center text-sm pb-2">
          <span className="text-slate-500 dark:text-slate-400 font-bold">{isLogin ? t('auth.no_account') : t('auth.have_account')} </span>
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-orange-500 font-black hover:underline"
            disabled={loading}
          >
            {isLogin ? t('auth.register') : t('auth.login')}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthModal;
