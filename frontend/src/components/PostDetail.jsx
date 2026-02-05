import React, { useState, useEffect } from 'react';
import { X, Heart, MessageCircle, Send, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';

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
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 w-full max-w-5xl h-[90vh] rounded-3xl overflow-hidden flex flex-col md:flex-row relative shadow-2xl border border-gray-100 dark:border-gray-800">
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 bg-white/80 dark:bg-gray-800/80 rounded-full hover:bg-white dark:hover:bg-gray-700 transition-colors shadow-sm">
          <X className="w-6 h-6 text-gray-700 dark:text-white" />
        </button>

        <div className="w-full md:w-1/2 h-full bg-gray-50 dark:bg-gray-950 flex items-center justify-center relative">
          <img src={post.image_url} alt={post.title} className="max-w-full max-h-full object-contain" />
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100/50 dark:bg-gray-900/50 backdrop-blur-sm">
              <LoadingSpinner />
            </div>
          )}
        </div>

        <div className="w-full md:w-1/2 h-full flex flex-col p-6 overflow-y-auto bg-white dark:bg-gray-900">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <img src={post.user?.picture} alt="" className="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-700" />
              <span className="font-bold text-gray-900 dark:text-white">{post.user?.name}</span>
            </div>
            <div className="flex items-center gap-2">
              {isOwner && (
                <button
                  onClick={handleDelete}
                  disabled={deleteLoading}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                  title={t('post.delete', 'Delete Post')}
                >
                  {deleteLoading ? <LoadingSpinner size="sm" /> : <Trash2 className="w-5 h-5" />}
                </button>
              )}
              <button
                onClick={handleLike}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all transform active:scale-95 ${
                  isLiked
                  ? 'bg-red-600 text-white hover:bg-red-700 shadow-md shadow-red-200 dark:shadow-none'
                  : 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400'
                }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                {post.likes?.length || 0}
              </button>
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{post.title}</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">{post.description}</p>

          <div className="flex-1 border-t border-gray-100 dark:border-gray-800 pt-6">
            <h3 className="font-bold mb-4 text-gray-900 dark:text-white">{t('post.comment')}</h3>
            <div className="space-y-4">
              {loading ? (
                <div className="py-10 flex justify-center">
                  <LoadingSpinner size="md" />
                </div>
              ) : (
                <>
                  {post.comments?.filter(c => !c.parent_id).map(cmt => (
                    <div key={cmt.id} className="space-y-3">
                      <div className="flex gap-3">
                        <img src={cmt.user?.picture} alt="" className="w-8 h-8 rounded-full border border-gray-100 dark:border-gray-800" />
                        <div className="flex-1">
                          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-2xl">
                            <p className="text-sm font-bold mb-1 text-gray-900 dark:text-white">{cmt.user?.name}</p>
                            <p className="text-sm text-gray-700 dark:text-gray-200">{cmt.content}</p>
                          </div>
                          <button
                            onClick={() => {
                              if (!user) onOpenAuthModal();
                              else setReplyTo(cmt);
                            }}
                            className="text-xs font-bold text-gray-500 dark:text-gray-400 mt-1 ml-2 hover:text-red-500 transition-colors"
                          >
                            {t('post.reply')}
                          </button>
                        </div>
                      </div>

                      {cmt.replies?.map(reply => (
                        <div key={reply.id} className="flex gap-3 ml-10">
                          <img src={reply.user?.picture} alt="" className="w-6 h-6 rounded-full border border-gray-100 dark:border-gray-800" />
                          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-2xl flex-1">
                            <p className="text-xs font-bold mb-1 text-gray-900 dark:text-white">{reply.user?.name}</p>
                            <p className="text-sm text-gray-700 dark:text-gray-200">{reply.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                  {(!post.comments || post.comments.length === 0) && (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-4 italic">{t('post.no_comments', 'No comments yet.')}</p>
                  )}
                </>
              )}
            </div>
          </div>

          <form onSubmit={handleComment} className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
            {replyTo && (
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-2 rounded-lg">
                <span>Replying to <span className="font-bold text-red-500">{replyTo.user?.name}</span></span>
                <button onClick={() => setReplyTo(null)} className="text-red-500 font-bold hover:underline">Cancel</button>
              </div>
            )}
            <div className="flex gap-3">
              <img src={user?.picture || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'} alt="" className="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-700" />
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onFocus={() => { if (!user) onOpenAuthModal(); }}
                  placeholder={user ? t('post.comment') : t('post.login_to_comment', 'Login to comment...')}
                  className="w-full bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500 border border-transparent dark:border-gray-700"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-red-600 hover:scale-110 transition-transform">
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
export default PostDetail;
