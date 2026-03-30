'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from './Header';
import Sidebar from './Sidebar';
import { Toaster } from 'react-hot-toast';

export default function Layout({ children, title = 'Dashboard' }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          router.push('/login');
        }
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/login');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // router will redirect
  }

  return (
    <div className="min-h-screen bg-gray-100 text-base">
      <Toaster position="top-right" />
      <Sidebar />
      
      <div className="lg:pl-64">
        <Header title={title} />
        
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto text-base">
          {children}
        </main>
        
        <footer className="mt-auto p-4 sm:p-6 lg:p-8 border-t border-gray-200 text-center text-gray-500 text-base">
          &copy; {new Date().getFullYear()} Puskita
        </footer>
      </div>
    </div>
  );
} 