import React, { useState, useEffect } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import './i18n/config';
import Header from './components/Header';
import Feed from './components/Feed';
import PostDetail from './components/PostDetail';
import CreatePostModal from './components/CreatePostModal';
import AuthModal from './components/AuthModal';
import Leaderboard from './components/Leaderboard';
import api from './api/axios';

function AppContent() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [isDark, setIsDark] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState('feed'); // 'feed' or 'leaderboard'

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/posts?search=${search}&sort=${sortBy}`);
      setPosts(res.data);
    } catch (err) {
      console.error("Failed to fetch posts:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'feed') fetchPosts();
  }, [search, view, sortBy]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const updateSelectedPost = async () => {
    if (!selectedPost) return;
    try {
      const res = await api.get(`/posts/${selectedPost.id}`);
      setSelectedPost(res.data);
      fetchPosts();
    } catch (err) {
      console.error("Failed to update post:", err);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
      <Header
        onSearch={setSearch}
        toggleTheme={() => setIsDark(!isDark)}
        isDark={isDark}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        currentView={view}
        onViewChange={setView}
      />

      <main>
        {view === 'feed' ? (
          <Feed
            posts={posts}
            isLoading={isLoading}
            onPostClick={setSelectedPost}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            onUpdate={fetchPosts}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        ) : (
          <Leaderboard />
        )}
      </main>

      {selectedPost && (
        <PostDetail
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onUpdate={updateSelectedPost}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
        />
      )}

      {isCreateModalOpen && (
        <CreatePostModal
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={fetchPosts}
        />
      )}

      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
        />
      )}
    </div>
  );
}

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider><AppContent /></AuthProvider>
    </GoogleOAuthProvider>
  );
}
export default App;
