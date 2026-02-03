import React, { useState } from 'react';
import { X, Heart, MessageCircle, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const PostDetail = ({ post, onClose, onUpdate }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [comment, setComment] = useState('');
  const [replyTo, setReplyTo] = useState(null);

  const handleLike = async () => {
    try {
      await api.post(`/posts/${post.id}/like`);
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      await api.post(`/posts/${post.id}/comments`, {
        content: comment,
        parent_id: replyTo?.id
      });
      setComment('');
      setReplyTo(null);
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 w-full max-w-5xl h-[90vh] rounded-3xl overflow-hidden flex flex-col md:flex-row relative">
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 bg-white/80 dark:bg-gray-800/80 rounded-full">
          <X className="w-6 h-6" />
        </button>

        <div className="w-full md:w-1/2 h-full bg-gray-100 dark:bg-gray-800">
          <img src={post.image_url} alt={post.title} className="w-full h-full object-contain" />
        </div>

        <div className="w-full md:w-1/2 h-full flex flex-col p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <img src={post.user?.picture} alt="" className="w-10 h-10 rounded-full" />
              <span className="font-bold">{post.user?.name}</span>
            </div>
            <button onClick={handleLike} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-full font-bold hover:bg-red-100">
              <Heart className="w-5 h-5" />
              {post.likes?.length || 0}
            </button>
          </div>

          <h2 className="text-2xl font-bold mb-2">{post.title}</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">{post.description}</p>

          <div className="flex-1 border-t pt-6">
            <h3 className="font-bold mb-4">{t('post.comment')}</h3>
            <div className="space-y-4">
              {post.comments?.filter(c => !c.parent_id).map(cmt => (
                <div key={cmt.id} className="space-y-3">
                  <div className="flex gap-3">
                    <img src={cmt.user?.picture} alt="" className="w-8 h-8 rounded-full" />
                    <div>
                      <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-2xl">
                        <p className="text-sm font-bold mb-1">{cmt.user?.name}</p>
                        <p className="text-sm">{cmt.content}</p>
                      </div>
                      <button
                        onClick={() => setReplyTo(cmt)}
                        className="text-xs font-bold text-gray-500 mt-1 ml-2 hover:text-red-500"
                      >
                        {t('post.reply')}
                      </button>
                    </div>
                  </div>

                  {/* Replies */}
                  {cmt.replies?.map(reply => (
                    <div key={reply.id} className="flex gap-3 ml-10">
                      <img src={reply.user?.picture} alt="" className="w-6 h-6 rounded-full" />
                      <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-2xl">
                        <p className="text-xs font-bold mb-1">{reply.user?.name}</p>
                        <p className="text-sm">{reply.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {user && (
            <form onSubmit={handleComment} className="mt-6 pt-4 border-t">
              {replyTo && (
                <div className="text-xs text-gray-500 mb-2 flex items-center justify-between">
                  Replying to {replyTo.user?.name}
                  <button onClick={() => setReplyTo(null)} className="text-red-500">Cancel</button>
                </div>
              )}
              <div className="flex gap-3">
                <img src={user.picture} alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={t('post.comment')}
                    className="w-full bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-red-600">
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
