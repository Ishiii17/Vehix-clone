'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Cormorant_Garamond } from 'next/font/google';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
});

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [terms, setTerms] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { signUp, login } = useAuth();
  const router = useRouter();

  const handleGoogleSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/customer`,
        },
      });
      if (error) throw error;
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to sign in with Google.');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
     e.preventDefault();
     setErrorMsg('');

     if (password !== confirmPassword) {
        return setErrorMsg("Passwords do not match");
     }
     if (!terms) {
        return setErrorMsg("You must agree to the terms to continue");
     }

     setLoading(true);
     try {
        await signUp(email, password, { firstName, lastName, phone });
        // Now that public.users row exists, sign in to get a valid session + role
        const user = await login(email, password);
        if (user?.role === 'customer') {
          router.push('/customer');
        } else if (user?.role === 'admin' || user?.role === 'staff') {
          router.push('/dashboard');
        } else {
          router.push('/login');
        }
     } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "An error occurred during sign up");
     } finally {
        setLoading(false);
     }
  };

  return (
    <div className="min-h-screen flex flex-col bg-linear-to-b from-gray-50 to-white">
      <main className="flex items-center justify-center px-4 py-12 sm:py-16 relative min-h-screen">
        {/* Decorative central curve - hidden on mobile */}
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

          {/* Left visual / brand panel */}
          <div className="hidden md:flex h-full items-center justify-center">
            <div className="w-full h-[260px] lg:h-[340px] flex flex-col items-center justify-center">
              <span
                className={`${cormorant.className} text-6xl sm:text-7xl lg:text-9xl text-[#962323] font-semibold leading-none`}
              >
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
              className="w-full max-w-md bg-white rounded-2xl shadow-md border border-gray-100 px-6 py-6 sm:px-7 sm:py-7"
              style={{ fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
            >
              <div className="mb-4 text-center">
                <h2 className="text-3xl font-bold text-gray-900">Create Account</h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Join Queen Rent a Car today
                </p>
              </div>

              <form className="space-y-3" onSubmit={handleSignUp}>
                {errorMsg && (
                   <div className="p-3 text-sm text-red-500 bg-red-50 rounded-lg">
                      {errorMsg}
                   </div>
                )}
                {/* First Name and Last Name - Side by Side */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      className="block text-xs font-medium text-gray-700 mb-1 tracking-wide"
                      htmlFor="firstName"
                    >
                      First name
                    </label>
                    <input
                      id="firstName"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-500 shadow-sm focus:border-black focus:ring-1 focus:ring-black/40 outline-none transition-colors"
                      placeholder="Enter your first name"
                    />
                  </div>
                  <div>
                    <label
                      className="block text-xs font-medium text-gray-700 mb-1 tracking-wide"
                      htmlFor="lastName"
                    >
                      Last name
                    </label>
                    <input
                      id="lastName"
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-500 shadow-sm focus:border-black focus:ring-1 focus:ring-black/40 outline-none transition-colors"
                      placeholder="Enter your last name"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    className="block text-xs font-medium text-gray-700 mb-1 tracking-wide"
                    htmlFor="email"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-500 shadow-sm focus:border-black focus:ring-1 focus:ring-black/40 outline-none transition-colors"
                    placeholder="Enter your email"
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    className="block text-xs font-medium text-gray-700 mb-1 tracking-wide"
                    htmlFor="phone"
                  >
                    Phone number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-500 shadow-sm focus:border-black focus:ring-1 focus:ring-black/40 outline-none transition-colors"
                    placeholder="Enter your phone number"
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    className="block text-xs font-medium text-gray-700 mb-1 tracking-wide"
                    htmlFor="password"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-500 shadow-sm focus:border-black focus:ring-1 focus:ring-black/40 outline-none transition-colors"
                      placeholder="Create a password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label
                    className="block text-xs font-medium text-gray-700 mb-1 tracking-wide"
                    htmlFor="confirmPassword"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-500 shadow-sm focus:border-black focus:ring-1 focus:ring-black/40 outline-none transition-colors"
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Terms Checkbox */}
                <div className="flex items-start gap-2 text-xs text-gray-600 pt-1">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={terms}
                    onChange={(e) => setTerms(e.target.checked)}
                    className="h-3.5 w-3.5 mt-0.5 rounded border-gray-300 text-[#962323] focus:ring-[#962323]"
                  />
                  <label htmlFor="terms" className="cursor-pointer select-none leading-tight">
                    I agree to the{' '}
                    <Link href="/terms" className="text-black font-semibold hover:underline">
                      Terms of Service
                    </Link>
                    {' '}and{' '}
                    <Link href="/privacy" className="text-black font-semibold hover:underline">
                      Privacy Policy
                    </Link>
                  </label>
                </div>

                {/* Sign Up Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-1 rounded-full bg-[#2C2C2C] py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2C2C2C]/80 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#962323] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Signing up...' : 'Sign up'}
                </button>

                {/* Continue with Google Button */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="w-full rounded-full bg-white border-2 border-gray-300 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 cursor-pointer flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continue with Google
                </button>
              </form>

              <p className="mt-4 text-xs text-gray-500 text-center">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="text-black font-semibold hover:underline"
                >
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

    
    </div>
  );
}
