import React from 'react';
import Masonry from 'react-masonry-css';
import PostCard from './PostCard';
import LoadingSpinner from './LoadingSpinner';
import { useTranslation } from 'react-i18next';

const Feed = ({ posts, isLoading, onPostClick, onOpenAuthModal, onUpdate }) => {
  const { t } = useTranslation();

  const breakpointColumnsObj = {
    default: 5,
    1600: 4,
    1100: 3,
    700: 2,
    500: 2
  };

  if (isLoading) {
    return (
      <div className="pt-40 flex flex-col items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-gray-400 font-black animate-pulse uppercase tracking-[0.2em] text-xs">Curating masterpieces...</p>
      </div>
    );
  }

  return (
    <div className="pt-28 px-4 pb-12 max-w-[2000px] mx-auto">
      {/* Welcome Banner */}
      <div className="mb-12 text-center">
        <h2 className="text-4xl sm:text-6xl font-black text-gray-900 dark:text-white tracking-tighter mb-4">
          {t('home.title')}
        </h2>
        <p className="text-gray-500 dark:text-gray-400 font-bold max-w-2xl mx-auto px-4 text-sm sm:text-base uppercase tracking-widest">
          {t('home.subtitle')}
        </p>
      </div>

      <Masonry
        breakpointCols={breakpointColumnsObj}
        className="flex gap-4 w-auto"
        columnClassName="bg-clip-padding"
      >
        {posts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            onClick={onPostClick}
            onOpenAuthModal={onOpenAuthModal}
            onUpdate={onUpdate}
          />
        ))}
      </Masonry>

      {(!posts || posts.length === 0) && (
        <div className="flex flex-col items-center justify-center py-40 text-gray-300 dark:text-gray-700">
          <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
            <span className="text-4xl">🏜️</span>
          </div>
          <p className="text-xl font-black uppercase tracking-widest">Nothing here yet</p>
          <p className="font-bold mt-2">Be the pioneer and share your first item!</p>
        </div>
      )}
    </div>
  );
};
export default Feed;
