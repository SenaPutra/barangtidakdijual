import React, { useState, useEffect } from 'react';
import { X, Heart, MessageCircle, Send, Trash2, Calendar, Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';

const PostDetail = ({ post: initialPost, onClose, onUpdate, onOpenAuthModal }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [post, setPost] = useState(initialPost);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [comment, setComment] = useState('');
  const [replyTo, setReplyTo] = useState(null);

  const fetchPostDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/posts/${initialPost.id}`);
      setPost(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostDetails();
  }, [initialPost.id]);

  const handleLike = async () => {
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
      fetchPostDetails();
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) {
      onOpenAuthModal();
      return;
    }
    if (!comment.trim()) return;
    try {
      await api.post(`/posts/${post.id}/comments`, { content: comment, parent_id: replyTo?.id });
      setComment('');
      setReplyTo(null);
      fetchPostDetails();
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(t('post.confirm_delete', 'Are you sure you want to delete this post?'))) return;

    setDeleteLoading(true);
    try {
      await api.delete(`/posts/${post.id}`);
      onUpdate();
      onClose();
    } catch (err) {
      console.error('Failed to delete post:', err);
      alert('Failed to delete post');
    } finally {
      setDeleteLoading(false);
    }
  };

  const isLiked = user && post.likes?.some(l => l.user_id === user.id);
  const isOwner = user && post.user_id === user.id;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-slate-950/60 backdrop-blur-xl overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 w-full max-w-6xl h-auto min-h-[50vh] max-h-[95vh] rounded-[2rem] sm:rounded-[3rem] overflow-hidden flex flex-col lg:flex-row relative shadow-2xl border border-white/10"
      >
        <button onClick={onClose} className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 p-2 sm:p-2.5 bg-white/80 dark:bg-slate-800/80 rounded-full hover:bg-white dark:hover:bg-gray-700 transition-all shadow-xl group">
          <X className="w-5 h-5 text-slate-700 dark:text-white group-hover:scale-110 transition-transform" />
        </button>

        {/* Left Side: Image */}
        <div className="w-full lg:w-[60%] h-[300px] sm:h-[400px] lg:h-full bg-slate-50 dark:bg-slate-950 flex items-center justify-center relative overflow-hidden group/img shrink-0">
          <img src={post.image_url} alt={post.title} className="max-w-full max-h-full object-contain z-10 p-4 transition-transform duration-700 group-hover/img:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/5 to-transparent opacity-50" />
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100/50 dark:bg-slate-900/50 backdrop-blur-sm z-20">
              <LoadingSpinner size="lg" />
            </div>
          )}
        </div>

        {/* Right Side: Details */}
        <div className="w-full lg:w-[40%] h-full flex flex-col bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800 overflow-hidden">
          <div className="p-6 sm:p-8 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={post.user?.picture} alt="" className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl border-2 border-slate-100 dark:border-slate-800 shadow-sm object-cover" />
              <div>
                <span className="block font-black text-sm sm:text-base text-slate-900 dark:text-white tracking-tight">{post.user?.name}</span>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Masterpiece Creator</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isOwner && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleDelete}
                  disabled={deleteLoading}
                  className="p-2 sm:p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-2xl transition-all"
                >
                  {deleteLoading ? <LoadingSpinner size="sm" /> : <Trash2 className="w-5 h-5" />}
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLike}
                className={`flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl font-black text-sm transition-all ${
                  isLiked
                  ? 'bg-red-500 text-white shadow-lg shadow-red-500/20'
                  : 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                {post.likes?.length || 0}
              </motion.button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-4">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 leading-tight">{post.title}</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base leading-relaxed mb-8">{post.description}</p>

            <div className="pt-6 border-t border-slate-50 dark:border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black uppercase tracking-widest text-[10px] sm:text-[11px] text-slate-400">{t('post.comment')} ({post.comments?.length || 0})</h3>
                <div className="h-[1px] flex-1 bg-slate-50 dark:bg-slate-800 mx-4"></div>
              </div>

              <div className="space-y-6">
                {loading ? (
                  <div className="py-10 flex justify-center"><LoadingSpinner size="md" /></div>
                ) : (
                  <>
                    {post.comments?.filter(c => !c.parent_id).map(cmt => (
                      <div key={cmt.id} className="space-y-4">
                        <div className="flex gap-4 group/cmt">
                          <img src={cmt.user?.picture} alt="" className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm object-cover" />
                          <div className="flex-1">
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 sm:p-4 rounded-[1.2rem] sm:rounded-[1.5rem] rounded-tl-none border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition-all">
                              <p className="text-[10px] sm:text-xs font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">{cmt.user?.name}</p>
                              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{cmt.content}</p>
                            </div>
                            <button
                              onClick={() => {
                                if (!user) onOpenAuthModal();
                                else setReplyTo(cmt);
                              }}
                              className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 ml-4 hover:text-orange-500 transition-colors"
                            >
                              {t('post.reply')}
                            </button>
                          </div>
                        </div>

                        {cmt.replies?.map(reply => (
                          <div key={reply.id} className="flex gap-3 sm:gap-4 ml-10 sm:ml-12">
                            <img src={reply.user?.picture} alt="" className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-slate-100 dark:border-slate-800 object-cover" />
                            <div className="bg-slate-50/50 dark:bg-slate-800/30 p-3 rounded-[1rem] sm:rounded-[1.2rem] rounded-tl-none flex-1">
                              <p className="text-[9px] sm:text-[10px] font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">{reply.user?.name}</p>
                              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{reply.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                    {(!post.comments || post.comments.length === 0) && (
                      <p className="text-center text-slate-300 dark:text-slate-700 py-10 text-xs font-black uppercase tracking-[0.3em]">{t('post.no_comments')}</p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 pt-4 border-t border-slate-50 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 shrink-0">
            <form onSubmit={handleComment}>
              <AnimatePresence>
                {replyTo && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-3 flex items-center justify-between"
                  >
                    <span>Replying to {replyTo.user?.name}</span>
                    <button onClick={() => setReplyTo(null)} className="hover:underline">Cancel</button>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="flex gap-4">
                <img src={user?.picture || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'} alt="" className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl shadow-sm border border-white dark:border-slate-800 object-cover" />
                <div className="flex-1 relative group">
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onFocus={() => { if (!user) onOpenAuthModal(); }}
                    placeholder={user ? t('post.comment') : t('post.login_to_comment')}
                    className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-5 sm:pl-6 pr-12 sm:pr-14 py-3 sm:py-3.5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 border border-slate-100 dark:border-slate-700 shadow-sm transition-all text-sm sm:text-base"
                  />
                  <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 sm:p-2.5 text-orange-500 hover:scale-110 transition-transform">
                    <Send className="w-5 h-5 fill-current" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
export default PostDetail;
