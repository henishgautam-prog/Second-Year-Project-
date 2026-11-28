import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { DELIVERY_FEE } from '../lib/format';

const CartContext = createContext(null);
const STORAGE_KEY = 'embereats_cart_v2';

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage errors
    }
    return { kitchen: null, items: [] };
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  function addItem(menuItem, kitchenInfo) {
    if (cart.kitchen && cart.kitchen.id !== kitchenInfo.id && cart.items.length > 0) {
      setPendingSwitch({ menuItem, kitchenInfo });
      return;
    }

    setCart((prev) => {
      const existing = prev.items.find((i) => i.itemId === menuItem.id);
      if (existing) {
        return {
          kitchen: kitchenInfo,
          items: prev.items.map((i) =>
            i.itemId === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return {
        kitchen: kitchenInfo,
        items: [
          ...prev.items,
          {
            itemId: menuItem.id,
            name: menuItem.name,
            price: Number(menuItem.price),
            imageUrl: menuItem.imageUrl || '',
            quantity: 1,
          },
        ],
      };
    });

    toast.success(`Added ${menuItem.name} to order`);
  }

  function confirmKitchenSwitch() {
    if (!pendingSwitch) return;
    const { menuItem, kitchenInfo } = pendingSwitch;
    setCart({
      kitchen: kitchenInfo,
      items: [
        {
          itemId: menuItem.id,
          name: menuItem.name,
          price: Number(menuItem.price),
          imageUrl: menuItem.imageUrl || '',
          quantity: 1,
        },
      ],
    });
    setPendingSwitch(null);
    toast.success(`Started new order from ${kitchenInfo.name}`);
  }

  function cancelKitchenSwitch() {
    setPendingSwitch(null);
  }

  function updateQuantity(itemId, nextQuantity) {
    setCart((prev) => {
      if (nextQuantity <= 0) {
        const remaining = prev.items.filter((i) => i.itemId !== itemId);
        return {
          kitchen: remaining.length > 0 ? prev.kitchen : null,
          items: remaining,
        };
      }
      return {
        ...prev,
        items: prev.items.map((i) =>
          i.itemId === itemId ? { ...i, quantity: nextQuantity } : i
        ),
      };
    });
  }

  function removeItem(itemId) {
    updateQuantity(itemId, 0);
  }

  function clearCart() {
    setCart({ kitchen: null, items: [] });
  }

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cart.items.length > 0 ? DELIVERY_FEE : 0;
  const totalAmount = subtotal + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        kitchen: cart.kitchen,
        items: cart.items,
        itemCount,
        subtotal,
        deliveryFee,
        totalAmount,
        isDrawerOpen,
        setIsDrawerOpen,
        pendingSwitch,
        addItem,
        confirmKitchenSwitch,
        cancelKitchenSwitch,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
