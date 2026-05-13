"use client";
import React, { useState, useEffect } from 'react';
import { Cog6ToothIcon, UserIcon, KeyIcon } from '@heroicons/react/24/outline';

const AccountSettings = () => {
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [userEmail, setUserEmail] = useState('');

  // A helper function to get the auth token from storage
  const getAuthToken = () => {
    // Corrected to use 'token' to match the login page
    return localStorage.getItem('token');
  };

  useEffect(() => {
    const fetchUserEmail = async () => {
      const token = getAuthToken();
      if (!token) {
        setMessage('You are not logged in. Please log in to view your account settings.');
        return;
      }

      try {
        const response = await fetch('/api/users/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const user = await response.json();
        if (response.ok) {
          setUserEmail(user.email);
        } else {
          setMessage(`Error: ${user.detail}`);
        }
      } catch (error) {
        setMessage('Failed to fetch user data. Check your backend server.');
      }
    };
    fetchUserEmail();
  }, []);

  const handleEmailUpdate = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setMessage('');
    const token = getAuthToken();
    if (!token) {
      setMessage('You are not logged in. Please log in to update your settings.');
      return;
    }

    try {
      const response = await fetch('/api/users/update-email', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          new_email: newEmail,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage('Email updated successfully!');
        setUserEmail(newEmail);
        setNewEmail('');
      } else {
        setMessage(`Error: ${data.detail}`);
      }
    } catch (error) {
      setMessage('Failed to connect to the server.');
    }
  };

  const handlePasswordUpdate = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setMessage('');
    if (newPassword !== confirmNewPassword) {
      setMessage('New passwords do not match!');
      return;
    }
    const token = getAuthToken();
    if (!token) {
      setMessage('You are not logged in. Please log in to update your password.');
      return;
    }

    try {
      const response = await fetch('/api/users/update-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage('Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } else {
        setMessage(`Error: ${data.detail}`);
      }
    } catch (error) {
      setMessage('Failed to connect to the server.');
    }
  };

  return (
    <div className="relative flex-1 p-2 bg-gray-900 text-white min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-4 mb-8">
          <Cog6ToothIcon className="h-8 w-8 text-gray-400" />
          <h1 className="text-3xl font-bold">Account Settings</h1>
        </div>

        {message && <div className="bg-blue-600 text-white p-3 rounded-md mb-4 text-center">{message}</div>}

        <div className="bg-gray-950/40 rounded-xl p-6 shadow-lg border border-white mb-8">
          <h2 className="text-xl font-semibold mb-2">Current Login Details</h2>
          <p className="text-gray-400">You are currently logged in as: <span className="text-white font-medium">{userEmail}</span></p>
        </div>

        <div className="bg-gray-950/40 rounded-xl p-6 shadow-lg border border-white mb-8">
          <div className="flex items-center mb-4">
            <UserIcon className="h-6 w-6 mr-3 text-cyan-400" />
            <h2 className="text-xl font-semibold">Change Username / Email</h2>
          </div>
          <form onSubmit={handleEmailUpdate} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">New Email</label>
              <input
                type="email"
                id="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="mt-1 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                required
              />
            </div>
            <div className="flex justify-center w-full">
  <button
    type="submit"
    className="w-[50%] py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
  >
    Update Email
  </button>
</div>
          </form>
        </div>

        <div className="bg-gray-950/40 rounded-xl p-6 shadow-lg border border-white">
          <div className="flex items-center mb-4">
            <KeyIcon className="h-6 w-6 mr-3 text-amber-400" />
            <h2 className="text-xl font-semibold">Change Password</h2>
          </div>
          <form onSubmit={handlePasswordUpdate} className="space-y-4">
            <div>
              <label htmlFor="current-password" className="block text-sm font-medium text-gray-300">Current Password</label>
              <input
                type="password"
                id="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                required
              />
            </div>
            <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-gray-300">New Password</label>
              <input
                type="password"
                id="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                required
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-300">Confirm New Password</label>
              <input
                type="password"
                id="confirm-password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="mt-1 block w-full rounded-md bg-gray-700 border-gray-600 text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                required
              />
            </div>
            <div className="flex justify-center w-full">
  <button
    type="submit"
    className="w-[50%] py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
  >
    Update Password
  </button>
</div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;