import { useEffect, useRef, useState } from 'react';
import { collection, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { Power, ClipboardList, UtensilsCrossed } from 'lucide-react';
import toast from 'react-hot-toast';
import { db } from '../../lib/firebase';
import { formatCurrency, sortByCreatedAtDesc } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { KitchenSetup } from './KitchenSetup';
import { MenuManager } from './MenuManager';
import { KitchenOrders } from './KitchenOrders';

export function KitchenDashboard() {
  const { user } = useAuth();
  const [kitchen, setKitchen] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('orders');
  const prevPendingCountRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    const unsubKitchen = onSnapshot(doc(db, 'kitchens', user.uid), (snap) => {
      if (snap.exists()) {
        setKitchen({ id: snap.id, ...snap.data() });
      } else {
        setKitchen(null);
      }
      setLoading(false);
    });

    const ordersQ = query(collection(db, 'orders'), where('kitchenId', '==', user.uid));
    const unsubOrders = onSnapshot(
      ordersQ,
      (snap) => {
        const list = sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        const pendingCount = list.filter((o) => o.status === 'pending').length;
        if (prevPendingCountRef.current !== null && pendingCount > prevPendingCountRef.current) {
          toast.success('New incoming order ticket received.');
        }
        prevPendingCountRef.current = pendingCount;
        setOrders(list);
      },
      (err) => {
        console.error('Kitchen orders listener error:', err);
        toast.error('Unable to sync incoming kitchen orders.');
      }
    );

    return () => {
      unsubKitchen();
      unsubOrders();
    };
  }, [user]);

  async function toggleOpenStatus() {
    if (!kitchen) return;
    try {
      await updateDoc(doc(db, 'kitchens', kitchen.id), {
        isOpen: !kitchen.isOpen,
      });
      toast.success(!kitchen.isOpen ? 'Kitchen opened for orders.' : 'Kitchen closed for orders.');
    } catch (err) {
      console.error('Toggle kitchen status error:', err);
      toast.error('Could not update kitchen status.');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-28 rounded-2xl border border-white/[0.08] bg-[#121217] animate-pulse" />
      </div>
    );
  }

  if (!kitchen) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <KitchenSetup />
      </div>
    );
  }

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const preparingCount = orders.filter((o) => o.status === 'accepted').length;
  const completedRevenue = orders
    .filter((o) => o.status === 'delivered')
    .reduce((sum, o) => sum + (Number(o.subtotal) || 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#F4F4F6] sm:text-3xl">
              {kitchen.name}
            </h1>
            <span className="rounded-md border border-white/[0.08] bg-[#121217] px-2 py-0.5 text-[11px] font-medium text-[#9B9BA5]">
              {kitchen.cuisine}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#9B9BA5]">{kitchen.address}</p>
        </div>

        <button
          type="button"
          onClick={toggleOpenStatus}
          className={`inline-flex h-9 items-center gap-2 self-start rounded-xl border px-3.5 text-xs font-medium transition-all ${
            kitchen.isOpen
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15'
              : 'border-white/[0.08] bg-[#121217] text-[#9B9BA5] hover:text-[#F4F4F6]'
          }`}
        >
          <Power className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{kitchen.isOpen ? 'Kitchen Open' : 'Kitchen Closed'}</span>
        </button>
      </div>

      {/* Apple Metrics Cards */}
      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-4 sm:p-5 backdrop-blur-xl">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#7E7E8A]">
            Incoming Queue
          </span>
          <p className="tabular-nums mt-1.5 font-mono text-2xl font-semibold text-[#F4F4F6]">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-4 sm:p-5 backdrop-blur-xl">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#7E7E8A]">
            In Preparation
          </span>
          <p className="tabular-nums mt-1.5 font-mono text-2xl font-semibold text-[#F4F4F6]">
            {preparingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-4 sm:p-5 backdrop-blur-xl">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#7E7E8A]">
            Fulfilled Volume
          </span>
          <p className="tabular-nums mt-1.5 font-mono text-2xl font-semibold text-[#F4F4F6]">
            {formatCurrency(completedRevenue)}
          </p>
        </div>
      </div>

      {/* Apple Segmented Switcher */}
      <div className="mt-6 flex items-center justify-between border-b border-white/[0.08] pb-3">
        <div className="flex rounded-xl bg-[#0B0B0F] p-1 border border-white/[0.06]">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
              tab === 'orders'
                ? 'bg-[#1C1C24] text-[#F4F4F6] shadow-sm'
                : 'text-[#8E8E98] hover:text-[#F4F4F6]'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Order Tickets</span>
            {pendingCount > 0 && (
              <span className="ml-1 rounded-full bg-[#F97316] px-1.5 py-0.2 font-mono text-[10px] text-[#08080A]">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('menu')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
              tab === 'menu'
                ? 'bg-[#1C1C24] text-[#F4F4F6] shadow-sm'
                : 'text-[#8E8E98] hover:text-[#F4F4F6]'
            }`}
          >
            <UtensilsCrossed className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Menu Catalog</span>
          </button>
        </div>
      </div>

      <div className="mt-6">
        {tab === 'orders' && <KitchenOrders orders={orders} />}
        {tab === 'menu' && <MenuManager kitchen={kitchen} />}
      </div>
    </div>
  );
}
