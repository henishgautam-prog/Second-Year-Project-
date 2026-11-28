import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Bike, MapPin, Phone, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { db } from '../../lib/firebase';
import { formatCurrency, formatOrderTime } from '../../lib/format';
import { StatusBadge } from '../../components/StatusBadge';

export function KitchenOrders({ orders }) {
  const incoming = orders.filter((o) => o.status === 'pending');
  const preparing = orders.filter((o) => o.status === 'accepted');
  const dispatched = orders.filter((o) =>
    ['calling_rider', 'rider_assigned', 'picked_up', 'delivered', 'rejected', 'cancelled'].includes(
      o.status
    )
  );

  async function updateOrderStatus(orderId, nextStatus, successMsg) {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      toast.success(successMsg);
    } catch (err) {
      console.error('Order status update error:', err);
      toast.error('Could not update order status.');
    }
  }

  return (
    <div className="space-y-8">
      {/* Incoming */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#7E7E8A]">
            Incoming Order Tickets
          </h2>
          <span className="tabular-nums font-mono text-xs text-[#9B9BA5]">
            {incoming.length} awaiting review
          </span>
        </div>

        {incoming.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#121217]/70 p-8 text-center text-xs text-[#9B9BA5]">
            No incoming order tickets currently waiting for kitchen review.
          </div>
        ) : (
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {incoming.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-5 shadow-lg backdrop-blur-xl"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#F4F4F6]">
                          {order.customerName}
                        </span>
                        <span className="font-mono text-xs text-[#7E7E8A]">
                          #{order.id.slice(0, 6)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#7E7E8A]">
                        {formatOrderTime(order.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <ul className="mt-4 space-y-1.5 border-y border-white/[0.06] py-3 text-xs">
                    {order.items?.map((item, idx) => (
                      <li key={idx} className="flex justify-between text-[#F4F4F6]">
                        <span>
                          <span className="tabular-nums font-mono text-[#9B9BA5]">
                            {item.quantity}x
                          </span>{' '}
                          {item.name}
                        </span>
                        <span className="tabular-nums font-mono text-[#9B9BA5]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 space-y-1 text-xs text-[#9B9BA5]">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-[#656570]" strokeWidth={1.5} />
                      <span className="truncate">{order.deliveryAddress}</span>
                    </div>
                    {order.customerPhone && (
                      <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        <Phone className="h-3 w-3 text-[#656570]" strokeWidth={1.5} />
                        <span>{order.customerPhone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                  <span className="tabular-nums font-mono text-xs font-semibold text-[#F4F4F6]">
                    Subtotal: {formatCurrency(order.subtotal)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'rejected', 'Order ticket declined.')}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs font-medium text-[#9B9BA5] hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Decline</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'accepted', 'Order ticket accepted for prep.')}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F97316] px-3.5 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Accept Ticket</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Preparing */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#7E7E8A]">
            Active Preparation
          </h2>
          <span className="tabular-nums font-mono text-xs text-[#9B9BA5]">
            {preparing.length} firing
          </span>
        </div>

        {preparing.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#121217]/70 p-8 text-center text-xs text-[#9B9BA5]">
            No orders currently in kitchen preparation.
          </div>
        ) : (
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {preparing.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121217]/90 p-5 shadow-lg backdrop-blur-xl"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-sm font-semibold text-[#F4F4F6]">
                        {order.customerName}
                      </span>
                      <span className="ml-2 font-mono text-xs text-[#7E7E8A]">
                        #{order.id.slice(0, 6)}
                      </span>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <ul className="mt-3 space-y-1 text-xs text-[#9B9BA5]">
                    {order.items?.map((item, idx) => (
                      <li key={idx}>
                        <span className="tabular-nums font-mono text-[#F4F4F6]">
                          {item.quantity}x
                        </span>{' '}
                        {item.name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <span className="text-xs text-[#9B9BA5]">Food prepped & packaged?</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateOrderStatus(
                        order.id,
                        'calling_rider',
                        'Broadcasted to nearby couriers.'
                      )
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F97316] px-3.5 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all"
                  >
                    <Bike className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Call Courier</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Dispatched & History */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#7E7E8A]">
            Dispatched & Historical Archive
          </h2>
          <span className="tabular-nums font-mono text-xs text-[#9B9BA5]">
            {dispatched.length} entries
          </span>
        </div>

        {dispatched.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#121217]/70 p-8 text-center text-xs text-[#9B9BA5]">
            Dispatched, picked-up, and fulfilled orders will appear here.
          </div>
        ) : (
          <div className="mt-3 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121217]/90 backdrop-blur-xl">
            <div className="divide-y divide-white/[0.06]">
              {dispatched.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#7E7E8A]">
                        #{order.id.slice(0, 6)}
                      </span>
                      <span className="truncate text-xs font-semibold text-[#F4F4F6]">
                        {order.customerName}
                      </span>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 truncate text-xs text-[#9B9BA5]">
                      {order.items?.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-6 sm:justify-end">
                    <div className="text-right text-xs">
                      <p className="text-[#9B9BA5]">
                        {order.riderName ? `Courier: ${order.riderName}` : 'Waiting on courier'}
                      </p>
                      <p className="text-[#7E7E8A]">{formatOrderTime(order.createdAt)}</p>
                    </div>
                    <span className="tabular-nums font-mono text-xs font-semibold text-[#F4F4F6]">
                      {formatCurrency(order.subtotal)}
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
