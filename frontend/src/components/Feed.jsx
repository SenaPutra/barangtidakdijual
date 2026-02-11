import React from 'react';
import Masonry from 'react-masonry-css';
import PostCard from './PostCard';
import Skeleton from './Skeleton';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Clock, Heart } from 'lucide-react';

const Feed = ({ posts, isLoading, onPostClick, onOpenAuthModal, onUpdate, sortBy, onSortChange }) => {
  const { t } = useTranslation();

  const breakpointColumnsObj = {
    default: 5,
    1800: 4,
    1200: 3,
    700: 2,
    500: 2
  };

  if (isLoading && posts.length === 0) {
    return (
      <div className="pt-32 px-4 pb-12 max-w-[2000px] mx-auto">
        <Masonry
          breakpointCols={breakpointColumnsObj}
          className="flex gap-6 w-auto"
          columnClassName="bg-clip-padding"
        >
          {[...Array(12)].map((_, i) => (
            <div key={i} className="mb-6 rounded-3xl overflow-hidden">
              <Skeleton className="w-full aspect-[3/4] rounded-3xl" />
              <div className="mt-3 flex items-center gap-3">
                <Skeleton className="w-8 h-8 rounded-lg" />
                <Skeleton className="h-4 w-32 rounded-full" />
              </div>
            </div>
          ))}
        </Masonry>
      </div>
    );
  }

  return (
    <div className="pt-28 px-4 pb-12 max-w-[2000px] mx-auto">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center"
      >
        <h2 className="text-5xl sm:text-7xl font-black text-slate-900 dark:text-white tracking-tighter mb-6 leading-tight">
          {t('home.title')}
        </h2>
        <div className="flex items-center justify-center gap-4 mb-10">
          <div className="h-[2px] w-8 bg-orange-500 rounded-full"></div>
          <p className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-[0.3em] text-xs">
            {t('home.subtitle')}
          </p>
          <div className="h-[2px] w-8 bg-orange-500 rounded-full"></div>
        </div>

        {/* Sorting Controls */}
        <div className="flex justify-center mb-16">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-2xl flex gap-1 border border-slate-100 dark:border-slate-800 shadow-sm">
            <button
              onClick={() => onSortChange('newest')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                sortBy === 'newest'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-md'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Newest
            </button>
            <button
              onClick={() => onSortChange('likes')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                sortBy === 'likes'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-md'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              Most Liked
            </button>
          </div>
        </div>
      </motion.div>

      <Masonry
        breakpointCols={breakpointColumnsObj}
        className="flex gap-6 w-auto"
        columnClassName="bg-clip-padding"
      >
        {posts.map((post, index) => (
          <PostCard
            key={post.id}
            index={index}
            post={post}
            onClick={onPostClick}
            onOpenAuthModal={onOpenAuthModal}
            onUpdate={onUpdate}
          />
        ))}
      </Masonry>

      {(!posts || posts.length === 0) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-40 text-slate-300 dark:text-slate-700"
        >
          <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800/50 rounded-3xl flex items-center justify-center mb-8 border border-dashed border-slate-200 dark:border-slate-800">
            <span className="text-4xl grayscale opacity-50">🏞️</span>
          </div>
          <p className="text-sm font-black uppercase tracking-[0.3em]">Nothing here yet</p>
          <p className="font-bold mt-2 text-slate-400">Be the pioneer and share your first item!</p>
        </motion.div>
      )}
    </div>
  );
};
export default Feed;
