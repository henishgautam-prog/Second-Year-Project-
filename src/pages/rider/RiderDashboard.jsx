import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Bike, MapPin, Phone, Store, ArrowRight, CheckCircle2, Power } from 'lucide-react';
import toast from 'react-hot-toast';
import { db } from '../../lib/firebase';
import { formatCurrency, formatOrderTime, sortByCreatedAtDesc } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { RiderSetup } from './RiderSetup';

export function RiderDashboard() {
  const { user, profile, updateUserProfile } = useAuth();
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [claimingId, setClaimingId] = useState(null);

  useEffect(() => {
    if (!user || !profile?.isRider) return;

    const myQ = query(collection(db, 'orders'), where('riderId', '==', user.uid));
    const unsubMy = onSnapshot(myQ, (snap) => {
      const list = sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setMyDeliveries(list);
    });

    const radarQ = query(collection(db, 'orders'), where('status', '==', 'calling_rider'));
    const unsubRadar = onSnapshot(radarQ, (snap) => {
      const list = sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setAvailableOrders(list);
    });

    return () => {
      unsubMy();
      unsubRadar();
    };
  }, [user, profile?.isRider]);

  async function toggleOnline() {
    if (!profile) return;
    const nextOnline = !profile.isOnline;
    try {
      await updateUserProfile({ isOnline: nextOnline });
      toast.success(nextOnline ? 'Courier is now online for dispatch.' : 'Courier is now offline.');
    } catch (err) {
      console.error('Online toggle error:', err);
      toast.error('Could not update status.');
    }
  }

  async function handleAcceptDelivery(orderId) {
    if (!user || !profile) return;
    setClaimingId(orderId);
    try {
      await runTransaction(db, async (transaction) => {
        const orderRef = doc(db, 'orders', orderId);
        const orderSnap = await transaction.get(orderRef);

        if (!orderSnap.exists()) {
          throw new Error('Order no longer exists.');
        }
        const data = orderSnap.data();
        if (data.status !== 'calling_rider' || data.riderId !== null) {
          throw new Error('This delivery was already claimed by another courier.');
        }

        transaction.update(orderRef, {
          status: 'rider_assigned',
          riderId: user.uid,
          riderName: profile.name || user.displayName || 'Courier',
          riderPhoto: user.photoURL || '',
          riderPhone: profile.phone || '',
          updatedAt: serverTimestamp(),
        });
      });
      toast.success('Delivery assignment claimed.');
    } catch (err) {
      console.error('Claim delivery error:', err);
      toast.error(err.message || 'Could not claim delivery.');
    } finally {
      setClaimingId(null);
    }
  }

  async function handleProgressDelivery(orderId, nextStatus, message) {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      toast.success(message);
    } catch (err) {
      console.error('Progress delivery error:', err);
      toast.error('Could not update delivery state.');
    }
  }

  if (!profile?.isRider) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <RiderSetup />
      </div>
    );
  }

  const activeDeliveries = myDeliveries.filter((o) =>
    ['rider_assigned', 'picked_up'].includes(o.status)
  );
  const completedDeliveries = myDeliveries.filter((o) => o.status === 'delivered');
  const totalEarnings = completedDeliveries.reduce(
    (sum, o) => sum + (Number(o.deliveryFee) || 0),
    0
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#F4F4F6] sm:text-3xl">
              Courier Dispatch Terminal
            </h1>
            <span className="rounded-md border border-white/[0.08] bg-[#121217] px-2 py-0.5 text-[11px] font-medium text-[#9B9BA5]">
              {profile.vehicleType || 'Transport'}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-[#9B9BA5]">{profile.phone}</p>
        </div>

        <button
          type="button"
          onClick={toggleOnline}
          className={`inline-flex h-9 items-center gap-2 self-start rounded-xl border px-3.5 text-xs font-medium transition-all ${
            profile.isOnline
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15'
              : 'border-white/[0.08] bg-[#121217] text-[#9B9BA5] hover:text-[#F4F4F6]'
          }`}
        >
          <Power className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{profile.isOnline ? 'Online for Dispatch' : 'Offline'}</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-4 sm:p-5 backdrop-blur-xl">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#7E7E8A]">
            Radar Opportunities
          </span>
          <p className="tabular-nums mt-1.5 font-mono text-2xl font-semibold text-[#F4F4F6]">
            {profile.isOnline ? availableOrders.length : 0}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-4 sm:p-5 backdrop-blur-xl">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#7E7E8A]">
            Completed Runs
          </span>
          <p className="tabular-nums mt-1.5 font-mono text-2xl font-semibold text-[#F4F4F6]">
            {completedDeliveries.length}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-4 sm:p-5 backdrop-blur-xl">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#7E7E8A]">
            Courier Payouts
          </span>
          <p className="tabular-nums mt-1.5 font-mono text-2xl font-semibold text-emerald-400">
            {formatCurrency(totalEarnings)}
          </p>
        </div>
      </div>

      {/* Active Delivery Card */}
      {activeDeliveries.length > 0 && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#7E7E8A]">Active Run</h2>
          <div className="mt-3 space-y-4">
            {activeDeliveries.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[#F97316]/40 bg-[#121217]/95 p-6 shadow-2xl backdrop-blur-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <StatusBadge status={order.status} />
                    <span className="font-mono text-xs text-[#7E7E8A]">
                      #{order.id.slice(0, 6)}
                    </span>
                  </div>
                  <span className="tabular-nums font-mono text-sm font-semibold text-[#F97316]">
                    Payout: {formatCurrency(order.deliveryFee)}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.06] bg-[#0A0A0E] p-4">
                    <span className="text-[10px] uppercase tracking-wider text-[#7E7E8A]">Pickup Storefront</span>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-[#F4F4F6]">
                      <Store className="h-4 w-4 text-[#9B9BA5]" strokeWidth={1.5} />
                      {order.kitchenName}
                    </p>
                    <p className="mt-1 text-xs text-[#9B9BA5]">
                      {order.kitchenAddress || 'Kitchen Address'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/[0.06] bg-[#0A0A0E] p-4">
                    <span className="text-[10px] uppercase tracking-wider text-[#7E7E8A]">Drop-off Destination</span>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-[#F4F4F6]">
                      <MapPin className="h-4 w-4 text-[#F97316]" strokeWidth={1.5} />
                      {order.customerName}
                    </p>
                    <p className="mt-1 text-xs text-[#9B9BA5]">{order.deliveryAddress}</p>
                    {order.customerPhone && (
                      <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-[#F4F4F6]">
                        <Phone className="h-3.5 w-3.5 text-[#7E7E8A]" strokeWidth={1.5} />
                        {order.customerPhone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
                  <p className="text-xs text-[#9B9BA5]">
                    {order.items?.reduce((s, i) => s + i.quantity, 0) || 0} items ·{' '}
                    {order.items?.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </p>

                  {order.status === 'rider_assigned' ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleProgressDelivery(order.id, 'picked_up', 'Order marked as picked up.')
                      }
                      className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#F97316] px-4 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all"
                    >
                      <span>Confirm Picked Up</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleProgressDelivery(order.id, 'delivered', 'Delivery completed and payout recorded.')
                      }
                      className="inline-flex h-9 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-xs font-medium text-[#08080A] shadow-sm hover:bg-emerald-400 active:scale-[0.99] transition-all"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Confirm Delivered</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Live Radar Feed */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#7E7E8A]">Live Radar Stream</h2>
          <span className="text-xs text-[#9B9BA5]">
            {profile.isOnline ? 'Scanning kitchen requests' : 'Offline'}
          </span>
        </div>

        {!profile.isOnline ? (
          <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#121217]/70 p-10 text-center">
            <Bike className="mx-auto h-6 w-6 text-[#656570]" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-semibold text-[#F4F4F6]">Courier Dispatch Offline</p>
            <p className="mt-1 text-xs text-[#9B9BA5]">
              Toggle your status to Online to scan broadcasting kitchen orders.
            </p>
          </div>
        ) : availableOrders.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#121217]/70 p-10 text-center text-xs text-[#9B9BA5]">
            No kitchens are currently calling for couriers. Orders appear dynamically here.
          </div>
        ) : (
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {availableOrders.map((order) => {
              const count = order.items?.reduce((s, i) => s + i.quantity, 0) || 0;
              return (
                <div
                  key={order.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-5 backdrop-blur-xl"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#F4F4F6]">
                          {order.kitchenName}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#9B9BA5]">
                          {order.kitchenAddress || 'Pickup Storefront'}
                        </p>
                      </div>
                      <span className="tabular-nums rounded-md border border-[#F97316]/30 bg-[#F97316]/10 px-2 py-0.5 font-mono text-xs font-medium text-[#F97316]">
                        {formatCurrency(order.deliveryFee)}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1 border-t border-white/[0.06] pt-3 text-xs text-[#9B9BA5]">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#656570]" strokeWidth={1.5} />
                        <span>Drop: {order.deliveryAddress}</span>
                      </div>
                      <p className="tabular-nums font-mono text-[11px] text-[#7E7E8A]">
                        {count} {count === 1 ? 'item' : 'items'} · {formatOrderTime(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={claimingId === order.id}
                    onClick={() => handleAcceptDelivery(order.id)}
                    className="mt-5 h-9 w-full rounded-xl bg-[#F97316] text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all disabled:opacity-50"
                  >
                    {claimingId === order.id ? 'Claiming Run...' : 'Claim Delivery Run'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Completed History */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#7E7E8A]">Completed Dispatch History</h2>
        {completedDeliveries.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#121217]/70 p-8 text-center text-xs text-[#9B9BA5]">
            Delivered orders and earned fees will be logged here.
          </div>
        ) : (
          <div className="mt-3 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121217]/90 backdrop-blur-xl">
            <div className="divide-y divide-white/[0.06]">
              {completedDeliveries.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#F4F4F6]">
                        {order.kitchenName}
                      </span>
                      <span className="font-mono text-[11px] text-[#7E7E8A]">
                        #{order.id.slice(0, 6)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#9B9BA5]">{order.deliveryAddress}</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-[11px] text-[#7E7E8A]">
                      {formatOrderTime(order.createdAt)}
                    </span>
                    <span className="tabular-nums font-mono text-xs font-medium text-emerald-400">
                      +{formatCurrency(order.deliveryFee)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
