import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { X, Plus, Minus, Trash2, MapPin, Phone, ShoppingBag, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { db } from '../lib/firebase';
import { formatCurrency } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    kitchen,
    items,
    subtotal,
    deliveryFee,
    totalAmount,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeItem,
    clearCart,
    pendingSwitch,
    confirmKitchenSwitch,
    cancelKitchenSwitch,
  } = useCart();

  const { user, profile, updateUserProfile } = useAuth();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Derive initial values smoothly if user hasn't typed anything yet
  const effectiveAddress = deliveryAddress || profile?.address || '';
  const effectivePhone = customerPhone || profile?.phone || '';

  async function handlePlaceOrder(e) {
    e.preventDefault();
    if (!user) return;
    if (!kitchen || items.length === 0) return;

    const finalAddress = effectiveAddress.trim();
    const finalPhone = effectivePhone.trim();

    if (!finalAddress || !finalPhone) {
      toast.error('Please enter delivery address and contact phone.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'orders'), {
        customerId: user.uid,
        customerName: profile?.name || user.displayName || 'Customer',
        customerPhoto: user.photoURL || '',
        customerPhone: finalPhone,
        deliveryAddress: finalAddress,
        kitchenId: kitchen.id,
        kitchenName: kitchen.name,
        kitchenAddress: kitchen.address || '',
        riderId: null,
        riderName: null,
        riderPhoto: null,
        riderPhone: null,
        items: items.map((i) => ({
          itemId: i.itemId,
          name: i.name,
          price: Number(i.price),
          quantity: i.quantity,
        })),
        subtotal: Number(subtotal.toFixed(2)),
        deliveryFee: Number(deliveryFee.toFixed(2)),
        totalAmount: Number(totalAmount.toFixed(2)),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Cache address & phone on customer profile
      if (profile && (!profile.address || !profile.phone)) {
        await updateUserProfile({
          address: finalAddress,
          phone: finalPhone,
        });
      }

      clearCart();
      setIsDrawerOpen(false);
      toast.success('Order ticket submitted to kitchen.');
      navigate('/orders');
    } catch (err) {
      console.error('Order placement error:', err);
      toast.error('Could not submit order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Kitchen Switch Alert Modal */}
      {pendingSwitch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#121217] p-6 shadow-2xl">
            <h3 className="text-sm font-semibold text-[#F4F4F6]">Start New Order?</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#9B9BA5]">
              Your order currently contains items from <span className="text-[#F4F4F6] font-medium">{kitchen?.name}</span>.
              Adding items from <span className="text-[#F4F4F6] font-medium">{pendingSwitch.kitchenInfo.name}</span> will start a fresh order ticket.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={cancelKitchenSwitch}
                className="h-8 rounded-lg border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs font-medium text-[#9B9BA5] hover:text-[#F4F4F6] transition-colors"
              >
                Keep Current
              </button>
              <button
                type="button"
                onClick={confirmKitchenSwitch}
                className="h-8 rounded-lg bg-[#F97316] px-3 text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] transition-all"
              >
                Start New Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Cart Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div
            className="fixed inset-0"
            onClick={() => setIsDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/[0.08] bg-[#0A0A0E] shadow-2xl">
            {/* Header */}
            <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-5 bg-[#121217]/50 backdrop-blur-md">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F6]">
                  Order Ticket
                </h2>
                {kitchen && (
                  <p className="text-[11px] text-[#9B9BA5]">{kitchen.name}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#121217] text-[#9B9BA5] hover:text-[#F4F4F6] transition-colors"
                aria-label="Close Order Ticket"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Content */}
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#121217] text-[#656570]">
                  <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <p className="mt-4 text-sm font-semibold text-[#F4F4F6]">Your Order is Empty</p>
                <p className="mt-1 text-xs text-[#9B9BA5]">
                  Select dishes from any active kitchen to begin.
                </p>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 scrollbar-none">
                  {/* Items */}
                  <div className="space-y-2.5">
                    {items.map((item) => (
                      <div
                        key={item.itemId}
                        className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#121217]/90 p-3"
                      >
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-12 w-12 shrink-0 rounded-lg bg-[#08080A]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#F4F4F6]">
                            {item.name}
                          </p>
                          <p className="tabular-nums mt-0.5 font-mono text-[11px] text-[#9B9BA5]">
                            {formatCurrency(item.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.itemId, item.quantity - 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-white/[0.08] bg-[#08080A] text-[#9B9BA5] hover:text-[#F4F4F6]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" strokeWidth={1.5} />
                          </button>
                          <span className="tabular-nums w-5 text-center font-mono text-xs text-[#F4F4F6]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.itemId, item.quantity + 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-white/[0.08] bg-[#08080A] text-[#9B9BA5] hover:text-[#F4F4F6]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.itemId)}
                            className="ml-1 flex h-6 w-6 items-center justify-center rounded-md text-[#656570] hover:text-rose-400"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Coordinates */}
                  <div className="space-y-3.5 border-t border-white/[0.06] pt-4">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-[#7E7E8A]">
                      Drop-off Coordinates
                    </span>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#A1A1AB]">
                        Delivery Address
                      </label>
                      <div className="relative">
                        <MapPin
                          className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#656570]"
                          strokeWidth={1.5}
                        />
                        <input
                          type="text"
                          required
                          value={effectiveAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Street address, building, apartment"
                          className="h-9 w-full rounded-xl border border-white/[0.08] bg-[#121217] pl-8 pr-3 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#A1A1AB]">
                        Contact Phone
                      </label>
                      <div className="relative">
                        <Phone
                          className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#656570]"
                          strokeWidth={1.5}
                        />
                        <input
                          type="tel"
                          required
                          value={effectivePhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="+1 (555) 014-8920"
                          className="h-9 w-full rounded-xl border border-white/[0.08] bg-[#121217] pl-8 pr-3 text-xs text-[#F4F4F6] font-mono placeholder:text-[#52525C] focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Breakdown */}
                <div className="border-t border-white/[0.08] bg-[#121217] px-5 py-4">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#9B9BA5]">
                      <span>Subtotal</span>
                      <span className="tabular-nums font-mono">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#9B9BA5]">
                      <span>Courier Dispatch Fee</span>
                      <span className="tabular-nums font-mono">{formatCurrency(deliveryFee)}</span>
                    </div>
                    <div className="flex justify-between border-t border-white/[0.06] pt-2 text-sm font-semibold text-[#F4F4F6]">
                      <span>Total Amount</span>
                      <span className="tabular-nums font-mono text-[#F97316]">
                        {formatCurrency(totalAmount)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] text-xs font-medium text-[#08080A] shadow-sm hover:bg-[#EA580C] active:scale-[0.99] transition-all disabled:opacity-50"
                  >
                    <span>
                      {submitting
                        ? 'Dispatching Order...'
                        : `Place Order Ticket · ${formatCurrency(totalAmount)}`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              </form>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
