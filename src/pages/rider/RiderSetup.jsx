import { useState } from 'react';
import { Bike, Phone, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const VEHICLES = ['Bike', 'Scooter', 'Bicycle', 'Car'];

export function RiderSetup({ onSaved, onBack }) {
  const { profile, updateUserProfile } = useAuth();
  const [phone, setPhone] = useState(profile?.phone || '');
  const [vehicleType, setVehicleType] = useState(profile?.vehicleType || 'Bike');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!phone.trim()) {
      toast.error('Please enter your contact phone number.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        phone: phone.trim(),
        vehicleType,
        isRider: true,
        isOnline: true,
        activeRole: 'rider',
      });
      toast.success('Courier profile setup completed.');
      if (onSaved) onSaved();
    } catch (err) {
      console.error('Rider setup error:', err);
      toast.error('Could not save courier details.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#121216] px-3 py-1.5 text-xs font-medium text-[#9B9BA5] transition-colors hover:border-[#FF541E]/40 hover:text-[#F4F4F6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Role Selection</span>
        </button>
      )}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F97316]/10 text-[#F97316] border border-[#F97316]/20">
            <Bike className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#F4F4F6] sm:text-2xl">
            Courier Onboarding
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#9B9BA5]">
            Configure your transit method and contact phone to unlock the live delivery radar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                placeholder="+1 (555) 839-1024"
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] pl-9 pr-3 text-xs text-[#F4F4F6] font-mono placeholder:text-[#52525C] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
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
                  className={`h-10 rounded-xl border text-xs font-medium transition-all ${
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

          <button
            type="submit"
            disabled={saving}
            className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] text-xs font-medium text-[#08080A] shadow-[0_2px_12px_rgba(249,115,22,0.25)] transition-all hover:bg-[#EA580C] active:scale-[0.99] disabled:opacity-50"
          >
            <span>{saving ? 'Registering...' : 'Start Delivering'}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </form>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#656570]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8E8E98]" strokeWidth={1.5} />
          <span>Real-time payouts synced immediately upon delivery completion.</span>
        </div>
      </div>
    </div>
  );
}
