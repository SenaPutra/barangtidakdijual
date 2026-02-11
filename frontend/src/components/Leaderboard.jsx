import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Star, User as UserIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';

const Leaderboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/leaderboard');
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div className="pt-40 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-6 text-xs font-black uppercase tracking-[0.3em] text-slate-400">Summoning the legends...</p>
      </div>
    );
  }

  return (
    <div className="pt-28 px-4 pb-12 max-w-4xl mx-auto">
      <div className="text-center mb-16">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 accent-gradient rounded-[2rem] flex items-center justify-center text-white mx-auto mb-6 shadow-2xl shadow-orange-500/20"
        >
          <Trophy className="w-10 h-10" />
        </motion.div>
        <h2 className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tighter mb-4">The Hall of Masters</h2>
        <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-xs">Who owns the most un-ownable things?</p>
      </div>

      <div className="grid gap-4">
        {data.map((user, index) => (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            key={user.id}
            className={`flex items-center gap-4 p-6 rounded-[2.5rem] transition-all border ${
              index === 0
              ? 'bg-gradient-to-r from-orange-500 to-red-500 border-transparent shadow-xl shadow-orange-500/20 text-white'
              : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 shadow-sm'
            }`}
          >
            <div className="flex items-center justify-center w-12 h-12 font-black text-2xl">
              {index === 0 ? <Medal className="w-8 h-8 text-yellow-300" /> :
               index === 1 ? <Medal className="w-8 h-8 text-slate-300" /> :
               index === 2 ? <Medal className="w-8 h-8 text-orange-300" /> :
               <span className={index < 3 ? 'text-white' : 'text-slate-300'}>{index + 1}</span>}
            </div>

            <div className="relative">
              <img src={user.picture} alt="" className="w-14 h-14 rounded-2xl object-cover border-2 border-white/20" />
              {index === 0 && <Star className="absolute -top-2 -right-2 w-6 h-6 text-yellow-300 fill-current animate-pulse" />}
            </div>

            <div className="flex-1">
              <h3 className={`font-black text-lg ${index === 0 ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{user.name}</h3>
              <p className={`text-[10px] font-black uppercase tracking-widest ${index === 0 ? 'text-orange-200' : 'text-orange-500'}`}>{user.tier}</p>
            </div>

            <div className="text-right">
              <p className={`text-2xl font-black ${index === 0 ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{user.post_count}</p>
              <p className={`text-[9px] font-black uppercase tracking-tighter ${index === 0 ? 'text-orange-100' : 'text-slate-400'}`}>Masterpieces</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;
