import React from 'react';
import Masonry from 'react-masonry-css';
import PostCard from './PostCard';
import Skeleton from './Skeleton';

const Feed = ({ posts, isLoading, onPostClick, onOpenAuthModal, onUpdate }) => {
  const breakpointColumnsObj = {
    default: 5,
    1400: 4,
    1100: 3,
    700: 2,
    500: 2
  };

  if (isLoading) {
    return (
      <div className="pt-24 px-4 pb-12">
        <Masonry
          breakpointCols={breakpointColumnsObj}
          className="flex gap-4 w-auto"
          columnClassName="bg-clip-padding"
        >
          {[...Array(10)].map((_, i) => (
            <div key={i} className="mb-4 rounded-2xl overflow-hidden">
              <Skeleton className="w-full aspect-[2/3] rounded-2xl" />
              <div className="mt-2 flex items-center gap-2">
                <Skeleton className="w-6 h-6 rounded-full" />
                <Skeleton className="h-4 w-24 rounded" />
              </div>
            </div>
          ))}
        </Masonry>
      </div>
    );
  }

  return (
    <div className="pt-24 px-4 pb-12">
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
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <p className="text-xl font-bold">No posts found.</p>
          <p>Be the first to share something!</p>
        </div>
      )}
    </div>
  );
};
export default Feed;
