import React from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const PostCard = ({ post, onClick, onOpenAuthModal, onUpdate, index }) => {
  const { user } = useAuth();

  const handleLike = async (e) => {
    e.stopPropagation();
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
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="relative group cursor-zoom-in mb-6 break-inside-avoid overflow-hidden rounded-3xl bg-slate-100 dark:bg-slate-800 shadow-sm hover:shadow-2xl transition-all duration-500"
      onClick={() => onClick(post)}
    >
      {/* Image with subtle zoom on hover */}
      <motion.img
        whileHover={{ scale: 1.08 }}
        transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1] }}
        src={post.image_url}
        alt={post.title}
        className="w-full h-auto object-cover rounded-3xl transition-all"
      />

      {/* Overlay - appears on hover */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-5">
        <div className="flex justify-end">
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleLike}
            className={`${
              isLiked ? 'bg-red-500' : 'bg-white/20 backdrop-blur-md'
            } p-3 rounded-full transition-all shadow-xl border border-white/10`}
          >
            <Heart className={`w-5 h-5 text-white ${isLiked ? 'fill-current' : ''}`} />
          </motion.button>
        </div>

        <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
          <h3 className="font-bold text-white text-base truncate mb-2">{post.title}</h3>
          <div className="flex items-center gap-2">
            <img src={post.user?.picture} alt="" className="w-7 h-7 rounded-lg border-2 border-white/20 object-cover" />
            <span className="text-xs font-bold text-white/90 truncate uppercase tracking-tighter">{post.user?.name}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PostCard;
