import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, Moon, Sun, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Header = ({ onSearch, toggleTheme, isDark, onOpenCreateModal, onOpenAuthModal }) => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm border-b border-gray-100 dark:border-gray-800 px-4 py-2 flex items-center justify-between transition-colors duration-300">
      <div className="flex items-center gap-4 flex-1">
        <div className="flex items-center gap-2 cursor-pointer group" onClick={() => window.location.reload()}>
          <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center text-white font-black text-2xl group-hover:scale-105 transition-transform shadow-lg shadow-red-200 dark:shadow-none">
            B
          </div>
          <h1 className="text-xl font-black text-gray-900 dark:text-white hidden sm:block tracking-tighter">
            BTD<span className="text-red-600">.com</span>
          </h1>
        </div>

        <div className="relative flex-1 max-w-2xl ml-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder={t('header.search')}
            className="w-full pl-11 pr-4 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500/50 border border-transparent dark:border-gray-700 transition-all"
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 ml-4">
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all active:scale-90"
          title={isDark ? 'Light Mode' : 'Dark Mode'}
        >
          {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
        </button>

        <div
          className="flex items-center gap-1.5 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-all active:scale-95 group"
          onClick={() => i18n.changeLanguage(i18n.language === 'id' ? 'en' : 'id')}
        >
          <Globe className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-red-500" />
          <span className="text-xs font-black uppercase text-gray-600 dark:text-gray-400 tracking-widest">{i18n.language}</span>
        </div>

        <div className="h-6 w-[1px] bg-gray-200 dark:bg-gray-700 hidden sm:block"></div>

        {user ? (
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenCreateModal}
              className="p-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-full hover:bg-red-600 hover:text-white transition-all active:scale-90"
              title={t('header.create')}
            >
              <Plus className="w-5 h-5" />
            </button>
            <div className="relative group/user">
              <img
                src={user.picture}
                alt={user.name}
                className="w-10 h-10 rounded-full border-2 border-transparent group-hover/user:border-red-500 transition-all cursor-pointer object-cover shadow-sm"
              />
              <div className="absolute top-full right-0 mt-2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 py-2 w-48 opacity-0 invisible group-hover/user:opacity-100 group-hover/user:visible transition-all transform origin-top-right scale-95 group-hover/user:scale-100">
                <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                  <p className="text-sm font-black text-gray-900 dark:text-white truncate">{user.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                </div>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  {t('header.logout')}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={onOpenAuthModal}
            className="bg-red-600 text-white px-6 py-2.5 rounded-full font-black text-sm hover:bg-red-700 transition-all active:scale-95 shadow-lg shadow-red-200 dark:shadow-none"
          >
            {t('header.login')}
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
