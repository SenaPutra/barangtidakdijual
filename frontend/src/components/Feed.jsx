import React from 'react';
import Masonry from 'react-masonry-css';
import PostCard from './PostCard';

const Feed = ({ posts, onPostClick, onOpenAuthModal, onUpdate }) => {
  const breakpointColumnsObj = {
    default: 5,
    1400: 4,
    1100: 3,
    700: 2,
    500: 2
  };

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
