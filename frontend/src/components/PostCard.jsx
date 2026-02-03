import React from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';

const PostCard = ({ post, onClick }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative group cursor-pointer mb-4 break-inside-avoid overflow-hidden rounded-2xl"
      onClick={() => onClick(post)}
    >
      <img src={post.image_url} alt={post.title} className="w-full h-auto object-cover rounded-2xl group-hover:brightness-75 transition-all duration-300" />

      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4 text-white">
        <div className="flex justify-end">
          <button className="bg-red-600 p-2 rounded-full hover:bg-red-700 transition-colors">
            <Heart className="w-5 h-5 fill-current" />
          </button>
        </div>
        <div>
          <h3 className="font-bold text-sm truncate">{post.title}</h3>
          <div className="flex items-center gap-2 mt-2">
            <img src={post.user?.picture} alt="" className="w-6 h-6 rounded-full" />
            <span className="text-xs font-semibold">{post.user?.name}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PostCard;
