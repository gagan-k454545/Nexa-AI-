"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { SparklesCore } from '../../components/sections/ui/Sparkles';
import { API } from '@/lib/config';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(API.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('token', data.token);
        router.push('/dashboard');
      } else {
        const err = await res.json();
        setError(err.detail || 'Login failed. Please check your credentials.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-950 relative">
      <div className="absolute inset-0 z-0">
        <SparklesCore id="login-sparkles" background="transparent" minSize={1.0} maxSize={2.0}
          particleDensity={80} className="w-full h-full" particleColor="#a78bfa" />
      </div>
      <div className="w-full max-w-md p-8 space-y-8 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-2xl shadow-2xl z-10">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white">Welcome back</h2>
          <p className="mt-2 text-gray-400">Sign in to your Nexa AI account</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email address</label>
            <input type="email" required autoComplete="email"
              className="block w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
              placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <input type="password" required autoComplete="current-password"
              className="block w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
              placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {error && <div className="rounded-lg bg-red-900/40 border border-red-700 px-4 py-3"><p className="text-red-400 text-sm text-center">{error}</p></div>}
          <button type="submit" disabled={loading}
            className="w-full flex justify-center py-3 px-4 rounded-lg font-bold text-white bg-gradient-to-r from-blue-500 via-purple-600 to-teal-500 hover:opacity-90 transition-opacity disabled:opacity-50 shadow-lg">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-400">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="font-semibold text-blue-400 hover:text-blue-300 transition">Sign up for free</Link>
        </p>
      </div>
    </div>
  );
}
