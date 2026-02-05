import React, { useState } from 'react';
import { X, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import LoadingSpinner from './LoadingSpinner';

const CreatePostModal = ({ onClose, onSuccess }) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !image) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('image', image);
    try {
      await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 w-full max-w-4xl h-auto rounded-3xl p-8 relative overflow-hidden">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
          <X className="w-6 h-6 dark:text-white" />
        </button>

        <h2 className="text-2xl font-bold dark:text-white mb-8">{t('header.create')}</h2>

        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-1/2">
            <label className="flex flex-col items-center justify-center w-full h-80 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 overflow-hidden relative">
              {preview ? (
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center">
                  <Upload className="w-12 h-12 text-gray-400 mb-2" />
                  <p className="text-gray-500 dark:text-gray-400 font-semibold">{t('post.upload')}</p>
                </div>
              )}
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100/50 dark:bg-gray-800/50">
                  <LoadingSpinner />
                </div>
              )}
              <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} disabled={loading} />
            </label>
          </div>

          <div className="w-full md:w-1/2 flex flex-col gap-4">
            <input
              type="text"
              placeholder={t('post.title')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700 focus:border-red-500 outline-none font-bold text-xl dark:text-white"
              disabled={loading}
            />
            <textarea
              placeholder={t('post.description')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="5"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700 focus:border-red-500 outline-none resize-none dark:text-white"
              disabled={loading}
            />
            <div className="flex-1" />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 rounded-full font-bold hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-white"
                disabled={loading}
              >
                {t('post.cancel')}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-2 bg-red-600 text-white rounded-full font-bold hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading && <LoadingSpinner size="sm" color="white" />}
                {t('post.submit')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
export default CreatePostModal;
