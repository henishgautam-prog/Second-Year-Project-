import { useEffect, useState } from 'react';
import { Store, MapPin, Phone, LogOut, Check, Power } from 'lucide-react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '../../lib/firebase';
import { CUISINE_CATEGORIES } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { SafeImage } from '../../components/SafeImage';

export function KitchenProfile() {
  const { user, logout } = useAuth();
  const [kitchen, setKitchen] = useState(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [cuisine, setCuisine] = useState('Wood-Fired');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, 'kitchens', user.uid), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setKitchen({ id: snap.id, ...data });
        setName(data.name || '');
        setCuisine(data.cuisine || 'Wood-Fired');
        setDescription(data.description || '');
        setAddress(data.address || '');
        setPhone(data.phone || '');
        setImageUrl(data.imageUrl || '');
      }
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  async function handleUpdate(e) {
    e.preventDefault();
    if (!user || !kitchen) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'kitchens', user.uid), {
        name: name.trim(),
        cuisine,
        description: description.trim(),
        address: address.trim(),
        phone: phone.trim(),
        imageUrl: imageUrl.trim(),
      });
      toast.success('Kitchen storefront updated.');
    } catch (err) {
      console.error('Update kitchen error:', err);
      toast.error('Could not update kitchen profile.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleStoreOpen() {
    if (!kitchen) return;
    try {
      await updateDoc(doc(db, 'kitchens', kitchen.id), {
        isOpen: !kitchen.isOpen,
      });
      toast.success(kitchen.isOpen ? 'Kitchen closed for orders.' : 'Kitchen opened for orders.');
    } catch (err) {
      console.error('Toggle status error:', err);
      toast.error('Could not toggle store status.');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="h-48 rounded-2xl border border-white/[0.08] bg-[#121217] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#F4F4F6]">
              Kitchen Storefront Profile
            </h1>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-400">
              Kitchen Partner
            </span>
          </div>
          <p className="mt-1 text-xs text-[#9B9BA5]">
            Configure your restaurant details, culinary branding, and customer contact line.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {kitchen && (
            <button
              type="button"
              onClick={toggleStoreOpen}
              className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors ${
                kitchen.isOpen
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15'
                  : 'border-white/[0.08] bg-[#121217] text-[#9B9BA5] hover:text-[#F4F4F6]'
              }`}
            >
              <Power className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{kitchen.isOpen ? 'Kitchen Open' : 'Kitchen Closed'}</span>
            </button>
          )}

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
        {/* Storefront Preview Card */}
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-4 backdrop-blur-xl">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#08080A]">
              <SafeImage
                src={kitchen?.imageUrl}
                alt={kitchen?.name}
                className="h-full w-full"
                fallbackIcon={Store}
              />
              <div className="absolute left-2.5 top-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-medium backdrop-blur-md ${
                    kitchen?.isOpen
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-black/60 text-[#8E8E98] border border-white/[0.08]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      kitchen?.isOpen ? 'bg-emerald-400' : 'bg-[#656570]'
                    }`}
                  />
                  <span>{kitchen?.isOpen ? 'Accepting Orders' : 'Store Paused'}</span>
                </span>
              </div>
            </div>

            <h3 className="mt-3 text-sm font-semibold text-[#F4F4F6]">
              {kitchen?.name || 'Kitchen Name'}
            </h3>
            <p className="text-xs text-[#9B9BA5] mt-0.5">{kitchen?.cuisine || 'Cuisine'}</p>

            <div className="mt-3 space-y-1.5 border-t border-white/[0.06] pt-3 text-[11px] text-[#7E7E8A]">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-[#656570]" strokeWidth={1.5} />
                <span className="truncate">{kitchen?.address || 'Pickup address'}</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono">
                <Phone className="h-3 w-3 text-[#656570]" strokeWidth={1.5} />
                <span>{kitchen?.phone || 'Contact phone'}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#0A0A0E] p-4 text-[11px] text-[#7E7E8A]">
            <span className="block text-[10px] uppercase tracking-wider text-[#656570]">Account Binding</span>
            <span className="font-medium text-[#F4F4F6] block mt-0.5">Kitchen Portal ID</span>
            <span className="font-mono text-[10px] text-[#656570] block mt-0.5 truncate">{user?.uid}</span>
            <p className="mt-2 text-[#656570]">
              This account is bound permanently to the Kitchen Operator workspace.
            </p>
          </div>
        </div>

        {/* Storefront Edit Form */}
        <div className="md:col-span-2 rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-6 backdrop-blur-xl">
          <h2 className="text-sm font-semibold text-[#F4F4F6]">Storefront Settings</h2>
          <p className="mt-1 text-xs text-[#9B9BA5]">
            Changes reflect instantly on the public diner discovery directory.
          </p>

          <form onSubmit={handleUpdate} className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                  Kitchen Storefront Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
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
                  {CUISINE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Story / Culinary Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] p-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                  Pickup Address (Couriers)
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                  Kitchen Phone Line
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] font-mono focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#A1A1AB]">
                Cover Photo URL
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#F97316] px-4 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{saving ? 'Saving...' : 'Update Storefront Details'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
