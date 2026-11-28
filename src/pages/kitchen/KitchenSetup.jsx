import { useState } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { Store, MapPin, Phone, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { db } from '../../lib/firebase';
import { CUISINE_CATEGORIES } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';

export function KitchenSetup({ existingKitchen, onSaved, onBack }) {
  const { user, updateUserProfile } = useAuth();
  const [name, setName] = useState(existingKitchen?.name || '');
  const [cuisine, setCuisine] = useState(existingKitchen?.cuisine || 'Wood-Fired');
  const [description, setDescription] = useState(existingKitchen?.description || '');
  const [address, setAddress] = useState(existingKitchen?.address || '');
  const [phone, setPhone] = useState(existingKitchen?.phone || '');
  const [imageUrl, setImageUrl] = useState(existingKitchen?.imageUrl || '');
  const [saving, setSaving] = useState(false);

  const cuisineOptions = CUISINE_CATEGORIES.filter((c) => c !== 'All');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) return;
    if (!name.trim() || !address.trim() || !phone.trim()) {
      toast.error('Please fill in kitchen name, address, and phone number.');
      return;
    }

    setSaving(true);
    try {
      const kitchenRef = doc(db, 'kitchens', user.uid);
      if (existingKitchen) {
        await updateDoc(kitchenRef, {
          name: name.trim(),
          cuisine,
          description: description.trim(),
          address: address.trim(),
          phone: phone.trim(),
          imageUrl: imageUrl.trim(),
        });
        toast.success('Kitchen storefront updated.');
      } else {
        await setDoc(kitchenRef, {
          ownerId: user.uid,
          name: name.trim(),
          cuisine,
          description: description.trim(),
          address: address.trim(),
          phone: phone.trim(),
          imageUrl: imageUrl.trim(),
          isOpen: true,
          rating: 4.8,
          createdAt: serverTimestamp(),
        });
        await updateUserProfile({
          isKitchen: true,
          activeRole: 'kitchen',
        });
        toast.success('Kitchen storefront registered.');
      }
      if (onSaved) onSaved();
    } catch (err) {
      console.error('Kitchen save error:', err);
      toast.error('Could not save kitchen profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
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
            <Store className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#F4F4F6] sm:text-2xl">
            {existingKitchen ? 'Edit Storefront' : 'Initialize Kitchen Storefront'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#9B9BA5]">
            {existingKitchen
              ? 'Update your culinary storefront details visible to patrons.'
              : 'Register your culinary brand, pickup address, and menu to start receiving live orders.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Kitchen Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Hearth & Coal"
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Cuisine Specialty
              </label>
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
              >
                {cuisineOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
              Short Description / Bio
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Slow-fermented sourdough pizzas, blistered crusts, and organic local ingredients."
              className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] p-3 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Pickup Address
              </label>
              <div className="relative">
                <MapPin
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#656570]"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="418 Market St, Suite 2"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] pl-9 pr-3 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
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
                  placeholder="+1 (555) 239-0182"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] pl-9 pr-3 text-xs text-[#F4F4F6] font-mono placeholder:text-[#52525C] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
              Cover Image URL (optional)
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] text-xs font-medium text-[#08080A] shadow-[0_2px_12px_rgba(249,115,22,0.25)] transition-all hover:bg-[#EA580C] active:scale-[0.99] disabled:opacity-50"
          >
            <span>
              {saving
                ? 'Registering...'
                : existingKitchen
                ? 'Save Changes'
                : 'Launch Kitchen Storefront'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </form>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#656570]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8E8E98]" strokeWidth={1.5} />
          <span>Real-time kitchen order management with automated courier dispatching.</span>
        </div>
      </div>
    </div>
  );
}
