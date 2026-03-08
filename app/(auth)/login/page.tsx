'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Cormorant_Garamond } from 'next/font/google';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
});

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState('');

  const { login } = useAuth();
  const router = useRouter();

  const handleForgotPassword = async () => {
    if (!email) {
      setErrorMsg('Please enter your email address first.');
      return;
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw error;
      setForgotMsg('Password reset link sent! Check your email.');
      setErrorMsg('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send reset email.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const user = await login(email, password);
      // Route based on role
      if (user?.role === 'customer') {
        setLoading(false);
        router.push('/customer');
      } else if (user?.role === 'admin' || user?.role === 'staff') {
        setLoading(false);
        router.push('/dashboard');
      } else if (user === null) {
        // Profile not found in public.users table — show a clear error instead of redirecting blindly
        setErrorMsg('Account setup incomplete. Please contact support or try signing up again.');
        setLoading(false);
      } else {
        setLoading(false);
        router.push('/dashboard');
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to sign in. Please check your credentials.';
      setErrorMsg(msg);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-linear-to-b from-gray-50 to-white">
      <main className="flex items-center justify-center px-4 py-12 sm:py-16 relative min-h-screen">
        {/* Decorative central curve */}
        <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 hidden md:block pointer-events-none z-0">
          <svg
            width="250"
            height="850"
            viewBox="0 0 100 800"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-auto text-gray-200"
            preserveAspectRatio="none"
            style={{ overflow: 'visible' }}
          >
            <path
              d="M50 0 C50 0 80 200 50 400 C20 600 50 800 50 800"
              stroke="currentColor"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              fill="none"
            />
          </svg>
        </div>

        <div className="w-full max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-32 px-4 md:px-12 relative z-10">

          {/* Left brand panel */}
          <div className="hidden md:flex h-full items-center justify-center">
            <div className="w-full h-[260px] lg:h-[340px] flex flex-col items-center justify-center">
              <span className={`${cormorant.className} text-6xl sm:text-7xl lg:text-9xl text-[#962323] font-semibold leading-none`}>
                Vehix
              </span>
              <span className={`${cormorant.className} text-xl sm:text-2xl text-[#962323] m-0 pl-66`}>
                by Queens
              </span>
            </div>
          </div>

          {/* Right form card */}
          <div className="w-full flex justify-center items-center">
            <div
              className="w-full max-w-md bg-white rounded-2xl shadow-md border border-gray-100 px-6 py-8 sm:px-8 sm:py-9"
              style={{ fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
            >
              <div className="mb-6 text-center">
                <h2 className="text-4xl font-bold text-gray-900">Welcome back!</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Sign in to continue with Queen Rent a Car.
                </p>
              </div>

              <form className="space-y-4" onSubmit={handleLogin}>
                {errorMsg && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg">
                    {errorMsg}
                  </div>
                )}

                {forgotMsg && (
                  <div className="p-3 text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg">
                    {forgotMsg}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5 tracking-wide" htmlFor="email">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-700 placeholder-gray-500 shadow-sm focus:border-black focus:ring-1 focus:ring-black/40 outline-none transition-colors disabled:bg-gray-50 disabled:cursor-not-allowed"
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-medium text-gray-700 tracking-wide" htmlFor="password">
                      Password
                    </label>
                    <button type="button" onClick={handleForgotPassword} className="text-xs font-medium text-black hover:underline cursor-pointer">
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-700 placeholder-gray-500 shadow-sm focus:border-black focus:ring-1 focus:ring-black/40 outline-none transition-colors disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 rounded-full bg-[#2C2C2C] py-2.75 text-sm font-semibold text-white shadow-sm hover:bg-[#2C2C2C]/80 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#962323] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing in…
                    </>
                  ) : (
                    'Sign in'
                  )}
                </button>
              </form>

              <p className="mt-6 text-xs text-gray-500 text-center">
                Don&apos;t have an account?{' '}
                <Link href="/signUp" className="text-black font-semibold hover:underline">
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
