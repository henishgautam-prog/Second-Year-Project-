import { useState } from 'react';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Flame,
  ShoppingBag,
  Store,
  Bike,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const ACCOUNT_ROLES = [
  {
    id: 'customer',
    title: 'Customer',
    tagline: 'Order food & track deliveries',
    description: 'Browse nearby kitchens, place orders, and follow live courier dispatch.',
    icon: ShoppingBag,
  },
  {
    id: 'kitchen',
    title: 'Kitchen Partner',
    tagline: 'Storefront & live kitchen tickets',
    description: 'Manage your menu, accept incoming orders, and dispatch couriers.',
    icon: Store,
  },
  {
    id: 'rider',
    title: 'Delivery Courier',
    tagline: 'Live dispatch & deliveries',
    description: 'Claim pickup requests from kitchens and deliver meals to customers.',
    icon: Bike,
  },
];

export function Login() {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 3-role popup shown when creating an account
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  async function handleEmailAuth(e) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    if (mode === 'signup') {
      if (!name.trim()) {
        toast.error('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        toast.error('Password must be at least 6 characters.');
        return;
      }
      setSelectedRole(null);
      setRoleModalOpen(true);
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
    } catch {
      // Toast notification is handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmRoleSignup() {
    if (!selectedRole) {
      toast.error('Please choose a role to continue.');
      return;
    }

    setSubmitting(true);
    try {
      await signUpWithEmail(email, password, name, selectedRole);
      setRoleModalOpen(false);
    } catch {
      // Toast notification is handled in AuthContext
      setRoleModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleAuth() {
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch {
      // Toast notification is handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0A0A0C] px-4 py-16 text-[#EDEDED] antialiased">
      <div className="w-full max-w-[380px]">
        {/* Brand Mark & Title */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#141417] border border-white/[0.08] text-[#FF541E]">
            <Flame className="h-5 w-5 fill-current" strokeWidth={1.5} />
          </div>
          <h1 className="mt-3 text-xl font-semibold tracking-tight text-[#EDEDED]">
            EmberEats
          </h1>
          <p className="mt-1 text-xs text-[#A1A1A6]">
            Food ordering and live courier dispatch
          </p>
        </div>

        {/* Auth Panel */}
        <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-6">
          {/* Segmented Switch: Sign In / Create Account */}
          <div className="mb-5 grid grid-cols-2 rounded-lg bg-[#0A0A0C] p-1 border border-white/[0.06]">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`h-7 rounded-md text-xs font-medium transition-colors ${
                mode === 'signin'
                  ? 'bg-[#1E1E24] text-[#EDEDED]'
                  : 'text-[#787880] hover:text-[#EDEDED]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`h-7 rounded-md text-xs font-medium transition-colors ${
                mode === 'signup'
                  ? 'bg-[#1E1E24] text-[#EDEDED]'
                  : 'text-[#787880] hover:text-[#EDEDED]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[#A1A1A6]">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#787880]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Pratyush"
                    className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#0A0A0C] pl-9 pr-3 text-xs text-[#EDEDED] placeholder:text-[#52525C] focus:border-[#FF541E] focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1A6]">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#787880]"
                  strokeWidth={1.5}
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#0A0A0C] pl-9 pr-3 text-xs text-[#EDEDED] placeholder:text-[#52525C] focus:border-[#FF541E] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1A6]">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#787880]"
                  strokeWidth={1.5}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#0A0A0C] pl-9 pr-9 text-xs text-[#EDEDED] placeholder:text-[#52525C] focus:border-[#FF541E] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2 text-[#787880] hover:text-[#EDEDED] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-1 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#FF541E] text-xs font-medium text-white transition-colors hover:bg-[#EA4714] active:opacity-90 disabled:opacity-50"
            >
              <span>
                {submitting
                  ? 'Verifying...'
                  : mode === 'signup'
                  ? 'Create Account'
                  : 'Sign In'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </form>

          {/* Hairline Divider */}
          <div className="relative my-4 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/[0.06]" />
            </div>
            <span className="relative bg-[#121215] px-2 text-[11px] text-[#787880]">
              or
            </span>
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleAuth}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-[#16161B] px-4 text-xs font-medium text-[#EDEDED] transition-colors hover:bg-[#1E1E24] hover:border-white/[0.12] active:opacity-90 disabled:opacity-50"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24">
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
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        {/* Footer info */}
        <p className="mt-5 text-center text-[11px] text-[#787880]">
          Patron, Kitchen, and Courier roles synchronize in real time.
        </p>
      </div>

      {/* Three-Role Selection Popup for Account Creation */}
      {roleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-white/[0.1] bg-[#121215] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] pb-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-[#EDEDED]">
                  Choose your role
                </h2>
                <p className="mt-1 text-xs text-[#A1A1A6]">
                  Select how you want to use EmberEats to create your profile.
                </p>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setRoleModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0A0A0C] text-[#A1A1A6] transition-colors hover:border-white/[0.16] hover:text-[#EDEDED] disabled:opacity-50"
                aria-label="Close role selection"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {ACCOUNT_ROLES.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole === role.id;

                return (
                  <button
                    key={role.id}
                    type="button"
                    disabled={submitting}
                    onClick={() => setSelectedRole(role.id)}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all disabled:opacity-50 ${
                      isSelected
                        ? 'border-[#FF541E] bg-[#FF541E]/10'
                        : 'border-white/[0.08] bg-[#0A0A0C] hover:border-white/[0.18] hover:bg-[#16161A]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                            isSelected
                              ? 'border-[#FF541E]/40 bg-[#FF541E]/15 text-[#FF541E]'
                              : 'border-white/[0.08] bg-[#141417] text-[#EDEDED]'
                          }`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.5} />
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border transition-colors ${
                            isSelected
                              ? 'border-[#FF541E] bg-[#FF541E]'
                              : 'border-white/[0.2] bg-transparent'
                          }`}
                        />
                      </div>

                      <h3 className="mt-4 text-sm font-medium text-[#EDEDED]">
                        {role.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-medium text-[#A1A1A6]">
                        {role.tagline}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#787880]">
                        {role.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setRoleModalOpen(false)}
                className="h-9 rounded-lg border border-white/[0.08] bg-[#0A0A0C] px-4 text-xs font-medium text-[#A1A1A6] transition-colors hover:border-white/[0.16] hover:text-[#EDEDED] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedRole || submitting}
                onClick={handleConfirmRoleSignup}
                className="flex h-9 items-center justify-center gap-2 rounded-lg bg-[#FF541E] px-5 text-xs font-medium text-white transition-colors hover:bg-[#EA4714] active:opacity-90 disabled:opacity-50"
              >
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
