import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot } from 'firebase/firestore';
import { Search, MapPin, Store } from 'lucide-react';
import { db } from '../../lib/firebase';
import { CUISINE_CATEGORIES, sortByCreatedAtDesc } from '../../lib/format';
import { SafeImage } from '../../components/SafeImage';

export function Home() {
  const [kitchens, setKitchens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'kitchens'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setKitchens(sortByCreatedAtDesc(list));
        setLoading(false);
      },
      (err) => {
        console.error('Kitchens listener error:', err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const filteredKitchens = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return kitchens
      .filter((k) => {
        const matchesCuisine =
          selectedCuisine === 'All' ||
          (k.cuisine || '').toLowerCase().includes(selectedCuisine.toLowerCase());
        const matchesSearch =
          !q ||
          (k.name || '').toLowerCase().includes(q) ||
          (k.cuisine || '').toLowerCase().includes(q) ||
          (k.description || '').toLowerCase().includes(q) ||
          (k.address || '').toLowerCase().includes(q);
        return matchesCuisine && matchesSearch;
      })
      .sort((a, b) => Number(Boolean(b.isOpen)) - Number(Boolean(a.isOpen)));
  }, [kitchens, searchQuery, selectedCuisine]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#121217] px-3 py-1 text-[11px] font-medium text-[#9B9BA5] mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" />
            <span>Direct Kitchen Ordering</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#F4F4F6] sm:text-4xl">
            Artisanal Kitchens, Delivered Hot
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#9B9BA5] leading-relaxed">
            Order directly from independent culinary partners and trace every stage from the flame to your doorstep.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#656570]"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search kitchens, dishes, or cuisines"
            className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#121217] pl-10 pr-4 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
          />
        </div>
      </div>

      {/* Cuisine Filter Tabs */}
      <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {CUISINE_CATEGORIES.map((cuisine) => {
          const active = selectedCuisine === cuisine;
          return (
            <button
              key={cuisine}
              type="button"
              onClick={() => setSelectedCuisine(cuisine)}
              className={`h-8 shrink-0 rounded-lg px-3 text-xs font-medium transition-all ${
                active
                  ? 'bg-[#1C1C24] text-[#F4F4F6] border border-white/[0.12] shadow-sm'
                  : 'text-[#8E8E98] hover:text-[#F4F4F6] hover:bg-[#121217]'
              }`}
            >
              {cuisine}
            </button>
          );
        })}
      </div>

      {/* Kitchen Grid */}
      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#121217] p-3 animate-pulse"
            >
              <div className="aspect-[16/10] w-full rounded-xl bg-[#1C1C24]" />
              <div className="mt-4 space-y-2 px-1 pb-2">
                <div className="h-4 w-2/3 rounded bg-[#1C1C24]" />
                <div className="h-3 w-1/2 rounded bg-[#1C1C24]" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredKitchens.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-white/[0.08] bg-[#121217]/70 px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#0A0A0E] text-[#656570]">
            <Store className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h2 className="mt-4 text-sm font-semibold text-[#F4F4F6]">
            {kitchens.length === 0 ? 'No registered kitchens currently active' : 'No kitchens match your selection'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#9B9BA5]">
            {kitchens.length === 0
              ? 'Independent culinary partners will appear here once onboarded.'
              : 'Try clearing your search query or selecting a different cuisine filter.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredKitchens.map((kitchen) => (
            <Link
              key={kitchen.id}
              to={`/kitchen/${kitchen.id}`}
              className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-3 transition-all duration-200 hover:border-white/[0.18] hover:bg-[#181820] hover:shadow-xl active:scale-[0.99]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#08080A]">
                <SafeImage
                  src={kitchen.imageUrl}
                  alt={kitchen.name}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                  fallbackIcon={Store}
                />
                <div className="absolute left-2.5 top-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-medium backdrop-blur-md ${
                      kitchen.isOpen
                        ? 'border border-emerald-500/30 bg-[#08080A]/80 text-emerald-400'
                        : 'border border-white/[0.08] bg-[#08080A]/80 text-[#8E8E98]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        kitchen.isOpen ? 'bg-emerald-400' : 'bg-[#656570]'
                      }`}
                    />
                    <span>{kitchen.isOpen ? 'Open Now' : 'Closed'}</span>
                  </span>
                </div>
              </div>

              <div className="mt-3 px-1 pb-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="truncate text-sm font-semibold text-[#F4F4F6] group-hover:text-[#F97316] transition-colors">
                    {kitchen.name}
                  </h2>
                  <span className="shrink-0 rounded-md border border-white/[0.08] bg-[#0A0A0E] px-2 py-0.5 text-[10px] font-medium text-[#9B9BA5]">
                    {kitchen.cuisine || 'Kitchen'}
                  </span>
                </div>

                {kitchen.description && (
                  <p className="mt-1 line-clamp-1 text-xs text-[#9B9BA5]">
                    {kitchen.description}
                  </p>
                )}

                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#7E7E8A]">
                  <MapPin className="h-3 w-3 shrink-0 text-[#656570]" strokeWidth={1.5} />
                  <span className="truncate">{kitchen.address || 'Local delivery available'}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
