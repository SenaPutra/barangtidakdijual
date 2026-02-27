import React, { useState, useEffect, useRef } from 'react';
import { Search, Moon, Sun, Plus, Globe, LogIn, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { animate } from 'animejs';

const Header = ({ onSearch, toggleTheme, isDark, onOpenCreateModal, onOpenAuthModal, currentView, onViewChange }) => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const logoRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (logoRef.current) {
      animate(logoRef.current, {
        scale: [0.5, 1],
        rotate: '1turn',
        duration: 1200,
        easing: 'easeOutElastic(1, .5)'
      });
    }
  }, []);

  const handleSearch = (e) => {
    setSearchValue(e.target.value);
    onSearch(e.target.value);
  };

  const changeLanguage = () => {
    const newLang = i18n.language === 'en' ? 'id' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 py-3 px-4 ${
      scrolled ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-lg border-b border-slate-100 dark:border-slate-800' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div
          onClick={() => onViewChange('feed')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div
            ref={logoRef}
            className="w-10 h-10 accent-gradient rounded-xl flex items-center justify-center text-white font-black text-2xl group-hover:scale-110 transition-all duration-300 shadow-lg shadow-orange-500/20"
          >
            B
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white hidden md:block tracking-tighter">BTD<span className="accent-text-gradient">.com</span></h1>
        </div>

        <div className={`relative flex items-center transition-all duration-500 flex-1 max-w-xl ${scrolled ? 'scale-95' : 'scale-100'}`}>
          <Search className="absolute left-4 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search items, tags, or creators..."
            value={searchValue}
            onChange={handleSearch}
            className="w-full pl-11 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500/30 border border-transparent dark:border-slate-700 transition-all shadow-inner"
          />
        </div>

        <div className="flex items-center gap-1 md:gap-3">
          <button
            onClick={() => onViewChange('leaderboard')}
            className={`p-2.5 rounded-full transition-colors ${currentView === 'leaderboard' ? 'bg-orange-500 text-white shadow-lg' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
          >
            <Trophy className="w-5 h-5" />
          </button>

          <button onClick={toggleTheme} className="p-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
          </button>

          <div
            onClick={changeLanguage}
            className="hidden sm:flex items-center gap-1.5 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors group"
          >
            <Globe className="w-5 h-5 text-slate-500 dark:text-slate-400 group-hover:text-orange-500 transition-colors" />
            <span className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-tighter">{i18n.language === 'en' ? 'EN' : 'ID'}</span>
          </div>

          {user ? (
            <div className="flex items-center gap-2 ml-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <button
                onClick={onOpenCreateModal}
                className="w-10 h-10 flex items-center justify-center bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl hover:scale-105 transition-all shadow-xl"
              >
                <Plus className="w-6 h-6" />
              </button>
              <div className="relative group/user">
                <img
                  src={user.picture}
                  alt={user.name}
                  className="w-10 h-10 rounded-xl border-2 border-white dark:border-slate-800 shadow-md cursor-pointer hover:border-orange-500 transition-all object-cover"
                />
                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 opacity-0 invisible group-hover/user:opacity-100 group-hover/user:visible transition-all p-2 overflow-hidden">
                  <div className="px-3 py-2 mb-2">
                    <p className="text-xs font-black text-slate-900 dark:text-white truncate">{user.name}</p>
                    <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest truncate">{user.tier}</p>
                  </div>
                  <button
                    onClick={logout}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors"
                  >
                    Log Out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="accent-gradient text-white px-7 py-2.5 rounded-full font-black text-sm hover:brightness-110 transition-all shadow-lg shadow-orange-500/25"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
