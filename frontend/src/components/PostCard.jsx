import React, { useRef } from 'react';
import { Heart, Tag as TagIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { animate } from 'animejs';

const PostCard = ({ post, onClick, onOpenAuthModal, onUpdate, index }) => {
  const { user } = useAuth();
  const cardRef = useRef(null);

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

  const onMouseEnter = () => {
    if (cardRef.current) {
      animate(cardRef.current, {
        scale: 1.02,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        duration: 400,
        easing: 'easeOutQuad'
      });
    }
  };

  const onMouseLeave = () => {
    if (cardRef.current) {
      animate(cardRef.current, {
        scale: 1,
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        duration: 400,
        easing: 'easeOutQuad'
      });
    }
  };

  const isLiked = user && post.likes?.some(l => l.user_id === user.id);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.03 }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="relative group cursor-zoom-in mb-6 break-inside-avoid overflow-hidden rounded-3xl bg-slate-100 dark:bg-slate-800 shadow-sm transition-all duration-500"
      onClick={() => onClick(post)}
    >
      <img
        src={post.image_url}
        alt={post.title}
        className="w-full h-auto object-cover rounded-3xl transition-transform duration-700 group-hover:scale-110"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-5">
        <div className="flex justify-between items-start">
          <div className="flex flex-wrap gap-1 max-w-[80%]">
            {post.tags?.slice(0, 3).map(tag => (
              <span key={tag.id} className="bg-white/20 backdrop-blur-md text-[9px] font-black text-white px-2 py-1 rounded-full uppercase tracking-tighter flex items-center gap-1">
                <TagIcon className="w-2 h-2" /> {tag.name}
              </span>
            ))}
          </div>
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleLike}
            className={`${
              isLiked ? 'bg-red-500' : 'bg-white/20 backdrop-blur-md'
            } p-2.5 rounded-full transition-all shadow-xl border border-white/10`}
          >
            <Heart className={`w-4 h-4 text-white ${isLiked ? 'fill-current' : ''}`} />
          </motion.button>
        </div>

        <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
          <h3 className="font-bold text-white text-base truncate mb-2">{post.title}</h3>
          <div className="flex items-center gap-2">
            <img src={post.user?.picture} alt="" className="w-7 h-7 rounded-lg border-2 border-white/20 object-cover" />
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-bold text-white/90 truncate uppercase tracking-tighter">{post.user?.name}</span>
              <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest leading-none truncate">{post.user?.tier}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PostCard;
