'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/lib/utils';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields.');
      return;
    }

    setIsLoading(true);
    try {
      const { token, user } = await authService.login(form);
      login(token, user);
      toast.success(`Welcome back, ${user.name}!`);
      router.push('/dashboard');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h2 className="font-display text-3xl font-medium text-ink-900 dark:text-ink-50">
          Welcome back
        </h2>
        <p className="mt-2 text-ink-500 dark:text-ink-400">
          Sign in to your notes
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className="input"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="password">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className="input pr-10"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600 dark:hover:text-ink-300"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary w-full py-3"
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="spinner border-white" />
          ) : (
            <LogIn size={16} />
          )}
          {isLoading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500 dark:text-ink-400">
        Don&apos;t have an account?{' '}
        <Link
          href="/auth/signup"
          className="text-accent-600 hover:text-accent-700 font-medium dark:text-accent-400"
        >
          Create one
        </Link>
      </p>

      {/* Demo credentials */}
      <div className="mt-8 p-4 rounded-lg bg-sage-50 dark:bg-sage-950/30 border border-sage-200 dark:border-sage-800">
        <p className="text-xs font-medium text-sage-700 dark:text-sage-400 mb-2">Demo Account</p>
        <p className="text-xs text-sage-600 dark:text-sage-500">
          Create an account to get started — or sign up with any email and password.
        </p>
      </div>
    </div>
  );
}
