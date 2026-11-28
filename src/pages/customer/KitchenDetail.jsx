import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { ArrowLeft, MapPin, Phone, Plus, Minus, Store, UtensilsCrossed } from 'lucide-react';
import { db } from '../../lib/firebase';
import { formatCurrency, sortByCreatedAtDesc } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import { SafeImage } from '../../components/SafeImage';

export function KitchenDetail() {
  const { kitchenId } = useParams();
  const { items: cartItems, addItem, updateQuantity } = useCart();

  const [kitchen, setKitchen] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    if (!kitchenId) return;

    const unsubKitchen = onSnapshot(doc(db, 'kitchens', kitchenId), (snap) => {
      if (snap.exists()) {
        setKitchen({ id: snap.id, ...snap.data() });
      } else {
        setKitchen(null);
      }
      setLoading(false);
    });

    const menuQuery = query(
      collection(db, 'menuItems'),
      where('kitchenId', '==', kitchenId)
    );
    const unsubMenu = onSnapshot(menuQuery, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMenuItems(sortByCreatedAtDesc(list));
    });

    return () => {
      unsubKitchen();
      unsubMenu();
    };
  }, [kitchenId]);

  const categories = useMemo(() => {
    const set = new Set(menuItems.map((m) => m.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return menuItems;
    return menuItems.filter((m) => m.category === activeCategory);
  }, [menuItems, activeCategory]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-56 rounded-2xl border border-white/[0.08] bg-[#121217] animate-pulse" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl border border-white/[0.08] bg-[#121217] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!kitchen) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-[#F4F4F6]">Kitchen Not Found</h1>
        <p className="mt-2 text-xs text-[#9B9BA5]">
          This culinary storefront is currently not reachable or has been retired.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#121217] px-4 text-xs font-medium text-[#F4F4F6] hover:bg-[#181820] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Browse All Kitchens</span>
        </Link>
      </div>
    );
  }

  const kitchenInfo = {
    id: kitchen.id,
    name: kitchen.name,
    address: kitchen.address || '',
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-medium text-[#9B9BA5] transition-colors hover:text-[#F4F4F6]"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span>Back to Kitchens</span>
      </Link>

      {/* Storefront Hero Card */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121217]/90 shadow-xl backdrop-blur-xl">
        <div className="grid md:grid-cols-12">
          <div className="aspect-[16/9] bg-[#0A0A0E] md:col-span-5 md:aspect-auto md:min-h-[220px]">
            <SafeImage
              src={kitchen.imageUrl}
              alt={kitchen.name}
              className="h-full w-full"
              fallbackIcon={Store}
            />
          </div>
          <div className="flex flex-col justify-between p-6 md:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-md border border-white/[0.08] bg-[#0A0A0E] px-2.5 py-0.5 text-[10px] font-medium text-[#9B9BA5]">
                  {kitchen.cuisine || 'Cuisine'}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-[10px] font-medium ${
                    kitchen.isOpen
                      ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : 'border border-white/[0.08] bg-[#0A0A0E] text-[#8E8E98]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      kitchen.isOpen ? 'bg-emerald-400' : 'bg-[#656570]'
                    }`}
                  />
                  <span>{kitchen.isOpen ? 'Accepting Orders' : 'Currently Paused'}</span>
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#F4F4F6] sm:text-3xl">
                {kitchen.name}
              </h1>
              {kitchen.description && (
                <p className="mt-2 text-xs leading-relaxed text-[#9B9BA5]">
                  {kitchen.description}
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-5 border-t border-white/[0.06] pt-4 text-xs text-[#9B9BA5]">
              {kitchen.address && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#656570]" strokeWidth={1.5} />
                  {kitchen.address}
                </span>
              )}
              {kitchen.phone && (
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Phone className="h-3.5 w-3.5 text-[#656570]" strokeWidth={1.5} />
                  {kitchen.phone}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      {categories.length > 1 && (
        <div className="mt-8 flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`h-8 shrink-0 rounded-lg px-3 text-xs font-medium transition-all ${
                activeCategory === cat
                  ? 'bg-[#1C1C24] text-[#F4F4F6] border border-white/[0.12] shadow-sm'
                  : 'text-[#8E8E98] hover:text-[#F4F4F6] hover:bg-[#121217]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Menu Dishes */}
      <div className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#7E7E8A]">
          Culinary Catalog
        </h2>
        {filteredItems.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-white/[0.08] bg-[#121217]/70 p-12 text-center">
            <UtensilsCrossed className="mx-auto h-6 w-6 text-[#656570]" strokeWidth={1.5} />
            <p className="mt-3 text-xs text-[#9B9BA5]">No dishes currently offered in this category.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {filteredItems.map((item) => {
              const inCart = cartItems.find((c) => c.itemId === item.id);
              const disabled = !kitchen.isOpen || !item.isAvailable;

              return (
                <div
                  key={item.id}
                  className="flex gap-4 rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-4 shadow-sm backdrop-blur-xl transition-all hover:border-white/[0.15]"
                >
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-24 w-24 shrink-0 rounded-xl bg-[#0A0A0E]"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-sm font-semibold text-[#F4F4F6]">
                          {item.name}
                        </h3>
                        <span className="tabular-nums shrink-0 font-mono text-xs font-semibold text-[#F4F4F6]">
                          {formatCurrency(item.price)}
                        </span>
                      </div>
                      {item.description && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#9B9BA5]">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] text-[#7E7E8A]">
                        {!item.isAvailable
                          ? 'Sold Out'
                          : !kitchen.isOpen
                          ? 'Store Closed'
                          : item.category || 'Specialty'}
                      </span>

                      {inCart ? (
                        <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0A0A0E] p-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, inCart.quantity - 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-md text-[#9B9BA5] hover:bg-[#16161D] hover:text-[#F4F4F6]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" strokeWidth={1.5} />
                          </button>
                          <span className="tabular-nums w-5 text-center font-mono text-xs text-[#F4F4F6]">
                            {inCart.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => updateQuantity(item.id, inCart.quantity + 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-md text-[#9B9BA5] hover:bg-[#16161D] hover:text-[#F4F4F6] disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" strokeWidth={1.5} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => addItem(item, kitchenInfo)}
                          className="h-8 rounded-xl bg-[#F97316] px-3.5 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all disabled:cursor-not-allowed disabled:bg-[#1C1C24] disabled:text-[#656570]"
                        >
                          Add to Order
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
