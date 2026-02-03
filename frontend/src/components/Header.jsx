import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, Moon, Sun, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import api from '../api/axios';

const Header = ({ onSearch, toggleTheme, isDark, onOpenCreateModal }) => {
  const { t, i18n } = useTranslation();
  const { user, login, logout } = useAuth();

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await api.get(`/auth/callback?code=${tokenResponse.code}`);
        login(res.data.user, res.data.token);
      } catch (err) {
        console.error('Login failed', err);
      }
    },
    flow: 'auth-code',
  });

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 shadow-sm px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-4 flex-1">
        <h1 className="text-xl font-bold text-red-600 cursor-pointer" onClick={() => window.location.reload()}>BTD</h1>
        <div className="relative flex-1 max-w-2xl hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder={t('header.search')}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
          {isDark ? <Sun className="w-5 h-5 text-white" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className="flex items-center gap-1 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
             onClick={() => i18n.changeLanguage(i18n.language === 'id' ? 'en' : 'id')}>
          <Globe className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          <span className="text-xs font-bold uppercase text-gray-600 dark:text-gray-300">{i18n.language}</span>
        </div>

        {user ? (
          <>
            <button onClick={onOpenCreateModal} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200">
              <Plus className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2 ml-2">
              <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full" />
              <button onClick={logout} className="text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-red-500">
                {t('header.logout')}
              </button>
            </div>
          </>
        ) : (
          <button
            onClick={() => googleLogin()}
            className="bg-red-600 text-white px-4 py-2 rounded-full font-bold text-sm hover:bg-red-700 transition-colors"
          >
            {t('header.login')}
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
