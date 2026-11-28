import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, doc, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { ClipboardList, MapPin, Phone, Bike } from 'lucide-react';
import toast from 'react-hot-toast';
import { db } from '../../lib/firebase';
import { formatCurrency, formatOrderTime, sortByCreatedAtDesc } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { OrderStepper } from '../../components/OrderStepper';

const STATUS_TOASTS = {
  accepted: 'Kitchen accepted your order ticket.',
  calling_rider: 'Kitchen called a courier for pickup.',
  rider_assigned: 'A courier claimed your delivery.',
  picked_up: 'Courier picked up your order and is en route.',
  delivered: 'Order successfully delivered.',
  rejected: 'Kitchen declined your order ticket.',
};

export function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const prevStatusesRef = useRef({});

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'orders'), where('customerId', '==', user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));

        if (Object.keys(prevStatusesRef.current).length > 0) {
          for (const order of list) {
            const prev = prevStatusesRef.current[order.id];
            if (prev && prev !== order.status && STATUS_TOASTS[order.status]) {
              toast.success(`${order.kitchenName}: ${STATUS_TOASTS[order.status]}`);
            }
          }
        }
        const nextMap = {};
        for (const order of list) nextMap[order.id] = order.status;
        prevStatusesRef.current = nextMap;

        setOrders(list);
        setLoading(false);
      },
      (err) => {
        console.error('My orders listener error:', err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [user]);

  async function handleCancel(orderId) {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      toast.success('Order cancelled.');
    } catch (err) {
      console.error('Cancel order error:', err);
      toast.error('Could not cancel order.');
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-white/[0.08] pb-6">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#F4F4F6] sm:text-3xl">
          Order Activity
        </h1>
        <p className="mt-1 text-xs text-[#9B9BA5]">
          Real-time tracking from culinary preparation to your doorstep drop-off.
        </p>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-2xl border border-white/[0.08] bg-[#121217] animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#121217]/70 px-6 py-16 text-center">
          <ClipboardList className="mx-auto h-6 w-6 text-[#656570]" strokeWidth={1.5} />
          <h2 className="mt-4 text-sm font-semibold text-[#F4F4F6]">No Order History</h2>
          <p className="mt-1 text-xs text-[#9B9BA5]">
            Explore our curated kitchens and place your first culinary order.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex h-9 items-center rounded-xl bg-[#F97316] px-4 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all"
          >
            Browse Kitchens
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-5 sm:p-6 shadow-xl backdrop-blur-xl"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-sm font-semibold text-[#F4F4F6]">{order.kitchenName}</h2>
                    <span className="font-mono text-xs text-[#7E7E8A]">
                      #{order.id.slice(0, 6)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#7E7E8A]">
                    {formatOrderTime(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <StatusBadge status={order.status} />
                  {order.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(order.id)}
                      className="h-7 rounded-lg border border-white/[0.08] bg-[#0A0A0E] px-2.5 text-xs text-[#9B9BA5] hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 border-y border-white/[0.06] py-4">
                <OrderStepper status={order.status} />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {/* Items */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[#7E7E8A]">
                    Ordered Items
                  </span>
                  <ul className="space-y-1 text-xs text-[#F4F4F6]">
                    {order.items?.map((item, idx) => (
                      <li key={idx} className="flex justify-between gap-2">
                        <span className="truncate">
                          <span className="tabular-nums font-mono text-[#9B9BA5]">
                            {item.quantity}x
                          </span>{' '}
                          {item.name}
                        </span>
                        <span className="tabular-nums shrink-0 font-mono text-[#9B9BA5]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-between border-t border-white/[0.06] pt-2 text-xs font-semibold text-[#F4F4F6]">
                    <span>Total (incl. {formatCurrency(order.deliveryFee)} courier fee)</span>
                    <span className="tabular-nums font-mono text-[#F97316]">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Dispatch Coordinates */}
                <div className="space-y-2 rounded-xl border border-white/[0.06] bg-[#0A0A0E] p-3.5 text-xs">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[#7E7E8A]">
                    Destination & Courier
                  </span>
                  <div className="flex items-start gap-2 text-[#9B9BA5]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#656570]" strokeWidth={1.5} />
                    <span>{order.deliveryAddress}</span>
                  </div>
                  {order.riderName ? (
                    <div className="border-t border-white/[0.06] pt-2">
                      <div className="flex items-center justify-between text-[#F4F4F6]">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Bike className="h-3.5 w-3.5 text-[#F97316]" strokeWidth={1.5} />
                          {order.riderName}
                        </span>
                        {order.riderPhone && (
                          <span className="inline-flex items-center gap-1 font-mono text-[#9B9BA5]">
                            <Phone className="h-3 w-3" strokeWidth={1.5} />
                            {order.riderPhone}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="border-t border-white/[0.06] pt-2 text-[11px] text-[#656570]">
                      {order.status === 'calling_rider'
                        ? 'Broadcasting to nearby active couriers...'
                        : 'A courier will be assigned once the kitchen finishes preparation.'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
