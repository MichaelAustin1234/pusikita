'use client';

import { useState, useEffect } from 'react';
import { UserCircleIcon, BellIcon } from '@heroicons/react/24/outline';

export default function Header({ title }) {
  const [username, setUsername] = useState('Admin');
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  useEffect(() => {
    // Get admin data from session (simple example)
    const getAdminData = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          if (data.username) {
            setUsername(data.username);
          }
        }
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      }
    };
    
    // Get notifications (example)
    const getNotifications = async () => {
      try {
        const response = await fetch('/api/notifications');
        if (response.ok) {
          const data = await response.json();
          setNotifications(data.slice(0, 5));
        }
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    };
    
    getAdminData();
    getNotifications();
  }, []);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 lg:ml-64">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
          
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-full text-gray-500 hover:text-gray-700 focus:outline-none"
              >
                <BellIcon className="h-6 w-6" />
                {notifications.length > 0 && (
                  <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-red-500 text-xs text-white flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>
              
              {/* Notifications dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg py-1 z-10">
                  <div className="px-4 py-2 text-sm font-medium text-gray-700 border-b">
                    Notifikasi
                  </div>
                  {notifications.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-gray-500">
                      Tidak ada notifikasi
                    </div>
                  ) : (
                    <>
                      {notifications.map((notification, index) => (
                        <div
                          key={index}
                          className="px-4 py-3 hover:bg-gray-50 border-b last:border-0"
                        >
                          <p className="text-sm font-medium text-gray-900">
                            {notification.title || 'Janji temu baru'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {notification.message || 'Ada pasien baru yang mendaftar'}
                          </p>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
            
            {/* User profile */}
            <div className="flex items-center">
              <UserCircleIcon className="h-8 w-8 text-gray-500" />
              <span className="ml-2 text-sm font-medium text-gray-700">{username}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
} 