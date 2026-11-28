import { useState } from 'react';
import { User, Mail, Phone, MapPin, Check, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export function CustomerProfile() {
  const { user, profile, updateUserProfile, logout } = useAuth();
  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [address, setAddress] = useState(profile?.address || '');
  const [saving, setSaving] = useState(false);

  async function handleUpdate(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile({
        name: name.trim() || 'Valued Customer',
        phone: phone.trim(),
        address: address.trim(),
      });
      toast.success('Profile details updated.');
    } catch (err) {
      console.error('Update profile error:', err);
      toast.error('Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#F4F4F6]">
              Customer Profile
            </h1>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
              Verified Patron
            </span>
          </div>
          <p className="mt-1 text-xs text-[#9B9BA5]">
            Manage your personal delivery details and contact preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#121217] px-3.5 text-xs font-medium text-[#9B9BA5] transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {/* Account Summary Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-5 backdrop-blur-xl">
          <div className="flex flex-col items-center text-center">
            {profile?.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.name || 'User'}
                className="h-20 w-20 rounded-full border-2 border-white/[0.08] object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#1C1C24] text-xl font-semibold text-[#F4F4F6] border border-white/[0.08]">
                {(profile?.name || user?.email || 'U')[0].toUpperCase()}
              </div>
            )}
            <h2 className="mt-3 text-sm font-semibold text-[#F4F4F6]">
              {profile?.name || 'Customer'}
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-[#7E7E8A]">
              {user?.email}
            </p>

            <div className="mt-4 w-full rounded-xl border border-white/[0.05] bg-[#0A0A0E] p-3 text-left">
              <span className="text-[10px] uppercase tracking-wider text-[#656570]">Account Role</span>
              <p className="text-xs font-medium text-[#F4F4F6] mt-0.5">Customer (Ordering)</p>
              <span className="block mt-1 text-[10px] text-[#656570]">Permanent Role Bound</span>
            </div>
          </div>
        </div>

        {/* Profile Settings Form */}
        <div className="md:col-span-2 rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-6 backdrop-blur-xl">
          <h2 className="text-sm font-semibold text-[#F4F4F6]">Personal & Delivery Information</h2>
          <p className="mt-1 text-xs text-[#9B9BA5]">
            Keep your delivery coordinates current to ensure fast, reliable doorstep drops.
          </p>

          <form onSubmit={handleUpdate} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Display Name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#656570]"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] pl-9 pr-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#656570]"
                  strokeWidth={1.5}
                />
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="h-10 w-full rounded-xl border border-white/[0.05] bg-[#0A0A0E]/50 pl-9 pr-3 text-xs text-[#7E7E8A] cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Contact Phone
              </label>
              <div className="relative">
                <Phone
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#656570]"
                  strokeWidth={1.5}
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 234-5678"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] pl-9 pr-3 text-xs text-[#F4F4F6] font-mono focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Primary Delivery Address
              </label>
              <div className="relative">
                <MapPin
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#656570]"
                  strokeWidth={1.5}
                />
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address, apartment or suite number"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] pl-9 pr-3 pt-2.5 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#F97316] px-4 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{saving ? 'Updating...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
