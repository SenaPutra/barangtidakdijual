import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, Moon, Sun, Globe, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useDebounce } from '../hooks/useDebounce';

const Header = ({ onSearch, toggleTheme, isDark, onOpenCreateModal, onOpenAuthModal }) => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 500);

  useEffect(() => {
    onSearch(debouncedSearch);
  }, [debouncedSearch, onSearch]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 py-3 px-4 ${
      isScrolled ? 'top-2 mx-4 rounded-2xl glass shadow-2xl' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => window.location.reload()}
        >
          <div className="w-10 h-10 accent-gradient rounded-xl flex items-center justify-center text-white font-black text-2xl group-hover:scale-110 transition-all duration-300 shadow-lg shadow-orange-500/20">
            B
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white hidden md:block tracking-tighter">
            BTD<span className="accent-text-gradient">.com</span>
          </h1>
        </motion.div>

        {/* Animated Search Bar */}
        <motion.div
          layout
          className={`relative flex items-center transition-all duration-500 ${
            isSearchFocused ? 'flex-[2]' : 'flex-1'
          } max-w-xl`}
        >
          <Search className={`absolute left-4 w-4 h-4 transition-colors duration-300 ${
            isSearchFocused ? 'text-orange-500' : 'text-slate-400'
          }`} />
          <input
            type="text"
            placeholder={t('header.search')}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            className="w-full pl-11 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500/30 border border-transparent dark:border-slate-700 transition-all shadow-inner"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </motion.div>

        {/* Actions */}
        <div className="flex items-center gap-1 md:gap-3">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="p-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
          </motion.button>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="hidden sm:flex items-center gap-1.5 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors group"
            onClick={() => i18n.changeLanguage(i18n.language === 'id' ? 'en' : 'id')}
          >
            <Globe className="w-5 h-5 text-slate-500 dark:text-slate-400 group-hover:text-orange-500 transition-colors" />
            <span className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-tighter">{i18n.language}</span>
          </motion.div>

          {user ? (
            <div className="flex items-center gap-2 relative">
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onOpenCreateModal}
                className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-full hover:bg-orange-500 hover:text-white transition-all shadow-sm"
              >
                <Plus className="w-5 h-5" />
              </motion.button>

              <div className="relative">
                <motion.img
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setShowDropdown(!showDropdown)}
                  src={user.picture}
                  alt={user.name}
                  className="w-10 h-10 rounded-xl border-2 border-transparent hover:border-orange-500 transition-all cursor-pointer object-cover shadow-md"
                />

                <AnimatePresence>
                  {showDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full right-0 mt-3 glass rounded-2xl shadow-2xl py-2 w-56 overflow-hidden border border-white/20"
                    >
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/50">
                        <p className="text-sm font-black text-slate-900 dark:text-white truncate">{user.name}</p>
                        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-widest truncate">{user.email}</p>
                      </div>
                      <button
                        onClick={logout}
                        className="w-full text-left px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex items-center gap-3"
                      >
                        <LogOut className="w-4 h-4" />
                        {t('header.logout')}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenAuthModal}
              className="accent-gradient text-white px-7 py-2.5 rounded-full font-black text-sm hover:brightness-110 transition-all shadow-lg shadow-orange-500/25"
            >
              {t('header.login')}
            </motion.button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
