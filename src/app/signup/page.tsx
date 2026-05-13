"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { SparklesCore } from '../../components/sections/ui/Sparkles';
import { API } from '@/lib/config';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      const res = await fetch(API.signup, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        setSuccess('Account created! Redirecting to login...');
        setTimeout(() => router.push('/login'), 2000);
      } else {
        const err = await res.json();
        setError(err.detail || 'Sign up failed. Please try again.');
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
        <SparklesCore id="signup-sparkles" background="transparent" minSize={1.0} maxSize={2.0}
          particleDensity={80} className="w-full h-full" particleColor="#a78bfa" />
      </div>
      <div className="w-full max-w-md p-8 space-y-8 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-2xl shadow-2xl z-10">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white">Create account</h2>
          <p className="mt-2 text-gray-400">3-day free trial — no credit card required</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {[
            { label: 'Email address', type: 'email', val: email, set: setEmail, ph: 'you@example.com', ac: 'email' },
            { label: 'Password', type: 'password', val: password, set: setPassword, ph: 'Min. 8 characters', ac: 'new-password' },
            { label: 'Confirm Password', type: 'password', val: confirm, set: setConfirm, ph: 'Re-enter password', ac: 'new-password' },
          ].map(f => (
            <div key={f.label}>
              <label className="block text-sm font-medium text-gray-300 mb-1">{f.label}</label>
              <input type={f.type} required autoComplete={f.ac}
                className="block w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                placeholder={f.ph} value={f.val} onChange={e => f.set(e.target.value)} />
            </div>
          ))}
          {error && <div className="rounded-lg bg-red-900/40 border border-red-700 px-4 py-3"><p className="text-red-400 text-sm text-center">{error}</p></div>}
          {success && <div className="rounded-lg bg-green-900/40 border border-green-700 px-4 py-3"><p className="text-green-400 text-sm text-center">{success}</p></div>}
          <button type="submit" disabled={loading}
            className="w-full flex justify-center py-3 px-4 rounded-lg font-bold text-white bg-gradient-to-r from-blue-500 via-purple-600 to-teal-500 hover:opacity-90 transition-opacity disabled:opacity-50 shadow-lg">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-400">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-blue-400 hover:text-blue-300 transition">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
