import React, { useState } from 'react';
import { X, Upload, Plus, Tag as TagIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';

const CreatePostModal = ({ onClose, onSuccess }) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState('');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      try {
        const base64 = await convertToBase64(file);
        setImageBase64(base64);
      } catch (err) {
        console.error("Failed to convert image to base64", err);
      }
    }
  };

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !imageBase64) return;
    setLoading(true);

    try {
      await api.post('/posts', {
        title,
        description,
        image: imageBase64,
        tags
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 w-full max-w-5xl h-auto max-h-[90vh] rounded-[3rem] p-6 sm:p-10 relative overflow-y-auto shadow-2xl border border-white/20 dark:border-slate-800"
      >
        <button onClick={onClose} className="absolute top-6 right-6 sm:top-8 sm:right-8 p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all z-10">
          <X className="w-6 h-6" />
        </button>

        <div className="mb-8 sm:mb-10">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tighter">{t('header.create')}</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] sm:text-xs mt-2">Share your masterpiece with the world</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <div className="w-full lg:w-1/2">
            <label className="group flex flex-col items-center justify-center w-full aspect-square lg:h-[450px] border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[2.5rem] cursor-pointer hover:border-orange-500/50 hover:bg-orange-50/30 dark:hover:bg-orange-950/10 transition-all overflow-hidden relative">
              {preview ? (
                <div className="relative w-full h-full">
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <p className="bg-white px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-xl">Change Image</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center p-10 text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-white transition-all shadow-sm">
                    <Upload className="w-8 h-8 text-slate-400 group-hover:text-orange-500 transition-colors" />
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs leading-relaxed">
                    {t('post.upload')}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase">Drag and drop or click to browse</p>
                </div>
              )}
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm z-10">
                  <div className="flex flex-col items-center">
                    <LoadingSpinner size="lg" />
                    <p className="mt-4 text-xs font-black uppercase tracking-widest text-slate-500">Processing...</p>
                  </div>
                </div>
              )}
              <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} disabled={loading} />
            </label>
          </div>

          <div className="w-full lg:w-1/2 flex flex-col gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black uppercase tracking-[0.3em] ml-1 text-slate-400">{t('post.title')}</label>
              <input
                type="text"
                placeholder="Give it a name"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-0 py-3 bg-transparent border-b-2 border-slate-100 dark:border-slate-800 focus:border-orange-500 outline-none font-black text-2xl sm:text-3xl text-slate-900 dark:text-white transition-all placeholder:text-slate-200 dark:placeholder:text-slate-700"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black uppercase tracking-[0.3em] ml-1 text-slate-400">Tags</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a tag..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="flex-1 px-5 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl outline-none text-slate-700 dark:text-slate-200 font-bold transition-all border border-transparent focus:border-orange-500/50"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="p-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl hover:scale-105 transition-all"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                <AnimatePresence>
                  {tags.map(tag => (
                    <motion.span
                      key={tag}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 group"
                    >
                      <TagIcon className="w-3 h-3" /> {tag}
                      <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <div className="space-y-2 flex-1">
              <label className="block text-[10px] font-black uppercase tracking-[0.3em] ml-1 text-slate-400">{t('post.description')}</label>
              <textarea
                placeholder="Tell the story behind this item..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
                className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 rounded-3xl focus:ring-2 focus:ring-orange-500/50 outline-none resize-none text-slate-700 dark:text-slate-200 font-medium transition-all"
                disabled={loading}
              />
            </div>

            <div className="flex justify-end items-center gap-6 mt-4 pb-4 lg:pb-0">
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white font-black uppercase tracking-widest text-xs transition-colors"
                disabled={loading}
              >
                {t('post.cancel')}
              </button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={loading}
                className="px-8 sm:px-10 py-3 sm:py-4 accent-gradient text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs hover:brightness-110 disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl shadow-orange-500/20"
              >
                {loading && <LoadingSpinner size="sm" color="white" />}
                {t('post.submit')}
              </motion.button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
export default CreatePostModal;
