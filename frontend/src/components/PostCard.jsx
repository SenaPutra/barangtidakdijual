import React from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const PostCard = ({ post, onClick, onOpenAuthModal, onUpdate }) => {
  const { user } = useAuth();

  const handleLike = async (e) => {
    e.stopPropagation(); // Don't trigger card click
    if (!user) {
      onOpenAuthModal();
      return;
    }
    try {
      const isLiked = post.likes?.some(l => l.user_id === user.id);
      if (isLiked) {
        await api.post(`/posts/${post.id}/unlike`);
      } else {
        await api.post(`/posts/${post.id}/like`);
      }
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  const isLiked = user && post.likes?.some(l => l.user_id === user.id);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative group cursor-pointer mb-4 break-inside-avoid overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800"
      onClick={() => onClick(post)}
    >
      <img
        src={post.image_url}
        alt={post.title}
        className="w-full h-auto object-cover rounded-2xl group-hover:brightness-75 transition-all duration-300"
      />
      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4 text-white">
        <div className="flex justify-end">
          <button
            onClick={handleLike}
            className={`${isLiked ? 'bg-red-600' : 'bg-black/40 backdrop-blur-md'} p-2 rounded-full hover:scale-110 transition-all`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        </div>
        <div>
          <h3 className="font-bold text-sm truncate drop-shadow-md">{post.title}</h3>
          <div className="flex items-center gap-2 mt-2 drop-shadow-md">
            <img src={post.user?.picture} alt="" className="w-6 h-6 rounded-full border border-white/20" />
            <span className="text-xs font-semibold">{post.user?.name}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
export default PostCard;
