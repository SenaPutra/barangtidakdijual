import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Medal, Star, Heart, LayoutGrid } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';
import { animate, utils } from 'animejs';

const Leaderboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('posts');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/leaderboard?sort=${sortBy}`);
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [sortBy]);

  useEffect(() => {
    if (!loading && data.length > 0) {
      animate('.leaderboard-item', {
        translateX: [-50, 0],
        opacity: [0, 1],
        delay: utils.stagger(100),
        easing: 'easeOutExpo',
        duration: 800
      });
    }
  }, [loading, data]);

  if (loading && data.length === 0) {
    return (
      <div className="pt-40 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-6 text-xs font-black uppercase tracking-[0.3em] text-slate-400">Summoning the legends...</p>
      </div>
    );
  }

  return (
    <div className="pt-28 px-4 pb-12 max-w-4xl mx-auto">
      <div className="text-center mb-10">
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

      <div className="flex justify-center mb-12">
        <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl flex gap-1">
          <button
            onClick={() => setSortBy('posts')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              sortBy === 'posts'
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-md'
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Most Posts
          </button>
          <button
            onClick={() => setSortBy('likes')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              sortBy === 'likes'
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-md'
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            <Heart className="w-4 h-4" />
            Most Liked
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {data.map((user, index) => (
          <div
            key={user.id}
            className={`leaderboard-item flex items-center gap-4 p-6 rounded-[2.5rem] transition-all border opacity-0 ${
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

            <div className="flex gap-8 px-4">
              <div className="text-center">
                <p className={`text-xl font-black ${index === 0 ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{user.post_count}</p>
                <p className={`text-[9px] font-black uppercase tracking-tighter ${index === 0 ? 'text-orange-100' : 'text-slate-400'}`}>Items</p>
              </div>
              <div className="text-center">
                <p className={`text-xl font-black ${index === 0 ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{user.like_count}</p>
                <p className={`text-[9px] font-black uppercase tracking-tighter ${index === 0 ? 'text-orange-100' : 'text-slate-400'}`}>Likes</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;
