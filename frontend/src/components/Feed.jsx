import React from 'react';
import Masonry from 'react-masonry-css';
import PostCard from './PostCard';

const Feed = ({ posts, onPostClick }) => {
  const breakpointColumnsObj = {
    default: 5,
    1100: 4,
    700: 3,
    500: 2
  };

  return (
    <div className="pt-20 px-4">
      <Masonry
        breakpointCols={breakpointColumnsObj}
        className="flex gap-4 w-auto"
        columnClassName="bg-clip-padding"
      >
        {posts.map(post => (
          <PostCard key={post.id} post={post} onClick={onPostClick} />
        ))}
      </Masonry>
    </div>
  );
};

export default Feed;
