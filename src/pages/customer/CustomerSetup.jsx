import { useState } from 'react';
import { User, Phone, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export function CustomerSetup({ onSaved, onBack }) {
  const { user, profile, updateUserProfile } = useAuth();
  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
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
        name: name.trim() || 'Valued Customer',
        phone: phone.trim(),
        activeRole: 'customer',
      });
      toast.success('Profile setup complete!');
      if (onSaved) onSaved();
    } catch (err) {
      console.error('Customer setup error:', err);
      toast.error('Could not save customer profile.');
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
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF541E]/10 text-[#FF541E] border border-[#FF541E]/20">
            <User className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#F4F4F6] sm:text-2xl">
            Complete Customer Setup
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#9B9BA5]">
            Add your contact number so kitchens and couriers can coordinate your deliveries.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
              Full Name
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
                placeholder="Pratyush"
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] pl-9 pr-3 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#FF541E] focus:outline-none focus:ring-2 focus:ring-[#FF541E]/20 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
              Phone Number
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
                placeholder="+977 9800000000"
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] pl-9 pr-3 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#FF541E] focus:outline-none focus:ring-2 focus:ring-[#FF541E]/20 transition-all font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#FF541E] text-xs font-medium text-white shadow-[0_2px_12px_rgba(255,84,30,0.3)] transition-all hover:bg-[#EA4714] active:scale-[0.99] disabled:opacity-50"
          >
            <span>{saving ? 'Saving Profile...' : 'Save & Start Exploring'}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </form>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#656570]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8E8E98]" strokeWidth={1.5} />
          <span>Your contact information is securely encrypted.</span>
        </div>
      </div>
    </div>
  );
}
