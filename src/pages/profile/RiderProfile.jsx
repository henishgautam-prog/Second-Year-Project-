import { useState } from 'react';
import { Bike, Phone, User, LogOut, Check, Power } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const VEHICLES = ['Bike', 'Scooter', 'Bicycle', 'Car'];

export function RiderProfile() {
  const { user, profile, updateUserProfile, logout } = useAuth();
  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [vehicleType, setVehicleType] = useState(profile?.vehicleType || 'Bike');
  const [saving, setSaving] = useState(false);

  async function handleUpdate(e) {
    e.preventDefault();
    if (!phone.trim()) {
      toast.error('Contact phone is required.');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile({
        name: name.trim() || 'Courier',
        phone: phone.trim(),
        vehicleType,
      });
      toast.success('Rider details saved.');
    } catch (err) {
      console.error('Update rider error:', err);
      toast.error('Could not update rider profile.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleOnline() {
    if (!profile) return;
    try {
      const next = !profile.isOnline;
      await updateUserProfile({ isOnline: next });
      toast.success(next ? 'You are now online.' : 'You are now offline.');
    } catch (err) {
      console.error('Online toggle error:', err);
      toast.error('Could not update status.');
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#F4F4F6]">
              Courier Profile
            </h1>
            <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-400">
              Active Courier
            </span>
          </div>
          <p className="mt-1 text-xs text-[#9B9BA5]">
            Manage vehicle assignment, contact line, and operational status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleOnline}
            className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors ${
              profile?.isOnline
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15'
                : 'border-white/[0.08] bg-[#121217] text-[#9B9BA5] hover:text-[#F4F4F6]'
            }`}
          >
            <Power className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{profile?.isOnline ? 'Online for Dispatch' : 'Offline'}</span>
          </button>

          <button
            type="button"
            onClick={logout}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#121217] px-3.5 text-xs font-medium text-[#9B9BA5] transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {/* Courier Pass Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-5 backdrop-blur-xl">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F97316]/10 text-[#F97316] border border-[#F97316]/20">
              <Bike className="h-8 w-8" strokeWidth={1.75} />
            </div>

            <h2 className="mt-3 text-sm font-semibold text-[#F4F4F6]">
              {profile?.name || 'Courier'}
            </h2>
            <p className="font-mono text-xs text-[#F97316] mt-0.5">{profile?.vehicleType || 'Vehicle'}</p>

            <div className="mt-4 w-full rounded-xl border border-white/[0.05] bg-[#0A0A0E] p-3 text-left">
              <span className="text-[10px] uppercase tracking-wider text-[#656570]">Status</span>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`h-2 w-2 rounded-full ${
                    profile?.isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-[#656570]'
                  }`}
                />
                <span className="text-xs font-medium text-[#F4F4F6]">
                  {profile?.isOnline ? 'Available on Radar' : 'Unavailable'}
                </span>
              </div>
            </div>

            <div className="mt-2 w-full rounded-xl border border-white/[0.05] bg-[#0A0A0E] p-3 text-left text-[11px] text-[#7E7E8A]">
              <span className="text-[10px] uppercase tracking-wider text-[#656570] block">Courier Binding</span>
              <p className="mt-1 text-[#F4F4F6] font-medium">Permanent Courier Account</p>
              <span className="block text-[10px] text-[#656570] mt-0.5">Role switching is locked.</span>
            </div>
          </div>
        </div>

        {/* Courier Edit Form */}
        <div className="md:col-span-2 rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-6 backdrop-blur-xl">
          <h2 className="text-sm font-semibold text-[#F4F4F6]">Courier Details</h2>
          <p className="mt-1 text-xs text-[#9B9BA5]">
            Update your registered transport and emergency contact number.
          </p>

          <form onSubmit={handleUpdate} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Courier Full Name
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
                Dispatch Phone Line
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
              <label className="mb-2 block text-xs font-medium text-[#A1A1AB]">
                Vehicle Type
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {VEHICLES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVehicleType(v)}
                    className={`h-9 rounded-xl border text-xs font-medium transition-all ${
                      vehicleType === v
                        ? 'border-[#F97316] bg-[#F97316]/10 text-[#F97316]'
                        : 'border-white/[0.08] bg-[#0A0A0E] text-[#8E8E98] hover:text-[#F4F4F6]'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#F97316] px-4 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{saving ? 'Updating...' : 'Save Courier Profile'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
