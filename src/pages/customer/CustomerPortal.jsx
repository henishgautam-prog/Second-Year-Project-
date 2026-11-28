import { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  ChevronDown,
  Bell,
  LogOut,
  Search,
  Heart,
  Store,
  Clock,
  ShoppingBag,
  FileText,
  User,
  Navigation,
  Utensils,
  X,
  Sparkles,
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { updatePassword } from 'firebase/auth';
import toast from 'react-hot-toast';
import { auth, db } from '../../lib/firebase';
import {
  formatCurrency,
  formatOrderTime,
  sortByCreatedAtDesc,
  DIETARY_CATEGORIES,
  FOOD_CATEGORIES,
} from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { StatusBadge } from '../../components/StatusBadge';
import { OrderStepper } from '../../components/OrderStepper';
import { SafeImage } from '../../components/SafeImage';

const SAMPLE_DISHES = [
  {
    id: 'sample-1',
    name: 'Avocado Toast',
    kitchenName: 'Sasto Restro',
    category: 'Mains',
    dietary: 'vegan',
    price: 230,
    prepTime: '31 min',
    isAvailable: true,
    rating: 'New ★ (0+)',
    imageUrl: 'https://images.unsplash.com/photo-1588137378633-dea1336ce1e2?auto=format&fit=crop&w=600&q=80',
    description: 'Crispy sourdough topped with mashed avocado, chili flakes, and extra virgin olive oil.',
  },
  {
    id: 'sample-2',
    name: 'Bacon, Egg and cheese Biscuit',
    kitchenName: 'op',
    category: 'Burger',
    dietary: 'non-veg',
    price: 240,
    prepTime: '31 min',
    isAvailable: true,
    rating: 'New ★ (0+)',
    imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
    description: 'Flaky buttermilk biscuit layered with smoked bacon, folded egg, and melted cheddar.',
  },
  {
    id: 'sample-3',
    name: 'Burger',
    kitchenName: 'cloud kitchen',
    category: 'Burger',
    dietary: 'non-veg',
    price: 250,
    prepTime: '31 min',
    isAvailable: false,
    rating: 'New ★ (0+)',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    description: 'Grilled beef patty with crisp lettuce, ripe tomatoes, and secret house sauce.',
  },
  {
    id: 'sample-4',
    name: 'Cheesecake',
    kitchenName: 'cloud kitchen',
    category: 'Dessert',
    dietary: 'veg',
    price: 180,
    prepTime: '31 min',
    isAvailable: false,
    rating: 'New ★ (0+)',
    imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80',
    description: 'Velvety New York style cheesecake with strawberry glaze and graham cracker crust.',
  },
  {
    id: 'sample-5',
    name: 'Steamed Chicken Momo',
    kitchenName: 'Himalayan Kitchen',
    category: 'Momo',
    dietary: 'non-veg',
    price: 200,
    prepTime: '25 min',
    isAvailable: true,
    rating: '★ 4.9 (120+)',
    imageUrl: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?auto=format&fit=crop&w=600&q=80',
    description: 'Juicy spiced minced chicken dumplings with spicy sesame tomato chutney.',
  },
  {
    id: 'sample-6',
    name: 'Hyderabadi Dum Biryani',
    kitchenName: 'Royal Spice',
    category: 'Biryani',
    dietary: 'non-veg',
    price: 350,
    prepTime: '40 min',
    isAvailable: true,
    rating: '★ 4.8 (85+)',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
    description: 'Fragrant basmati rice slow-cooked with saffron, spices, and tender chicken.',
  },
  {
    id: 'sample-7',
    name: 'Hakka Fried Noodles',
    kitchenName: 'Wok Master',
    category: 'Noodles',
    dietary: 'veg',
    price: 190,
    prepTime: '20 min',
    isAvailable: true,
    rating: '★ 4.7 (40+)',
    imageUrl: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80',
    description: 'Wok-tossed noodles with shredded cabbage, bell peppers, scallions, and soy glaze.',
  },
  {
    id: 'sample-8',
    name: 'Fresh Mango Smoothie',
    kitchenName: 'Juice Corner',
    category: 'Drinks',
    dietary: 'vegan',
    price: 150,
    prepTime: '10 min',
    isAvailable: true,
    rating: '★ 4.9 (60+)',
    imageUrl: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80',
    description: 'Sun-ripened Alphonso mango blended with crushed ice and mint leaves.',
  },
];

export function CustomerPortal({ onSwitchWorkspace }) {
  const { user, profile, updateUserProfile, logout } = useAuth();
  const { addItem, itemCount, setIsDrawerOpen } = useCart();

  // Navigation tab: 'menu' | 'orders' | 'history' | 'profile'
  const [activeTab, setActiveTab] = useState('menu');

  // Top Bar Location Modal
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [tempAddress, setTempAddress] = useState(profile?.address || '');
  const [lat, setLat] = useState('26.52785959138425');
  const [lng, setLng] = useState('87.28321653068772');

  // Menu Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState('All');
  const [selectedFoodCategory, setSelectedFoodCategory] = useState(null);
  const [favorites, setFavorites] = useState({});

  // Firestore Data
  const [kitchenDishes, setKitchenDishes] = useState([]);
  const [orders, setOrders] = useState([]);

  // Profile Password Form
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // History Tab Filters
  const [historySearch, setHistorySearch] = useState('');
  const [timeFilter, setTimeFilter] = useState('Today'); // 'All Time' | 'Today' | 'This Month'
  const [statusFilter, setStatusFilter] = useState('All Status'); // 'All Status' | 'Delivered' | 'Canceled/Rejected'

  useEffect(() => {
    // Listen to real menuItems from kitchens
    const unsubMenu = onSnapshot(collection(db, 'menuItems'), (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        name: d.data().name,
        kitchenName: d.data().kitchenName || 'Kitchen',
        category: d.data().category || 'Mains',
        price: Number(d.data().price) || 0,
        prepTime: '25 min',
        isAvailable: d.data().isAvailable !== false,
        imageUrl: d.data().imageUrl || '',
        description: d.data().description || '',
        dietary: 'veg',
        rating: 'New ★ (0+)',
      }));
      setKitchenDishes(list);
    });

    // Listen to customer orders
    let unsubOrders = () => {};
    if (user?.uid) {
      const q = query(collection(db, 'orders'), where('customerId', '==', user.uid));
      unsubOrders = onSnapshot(q, (snap) => {
        const list = sortByCreatedAtDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setOrders(list);
      });
    }

    return () => {
      unsubMenu();
      unsubOrders();
    };
  }, [user?.uid]);

  // Combined dishes (Firestore items + fallback sample items matching screenshots)
  const allDishes = useMemo(() => {
    if (kitchenDishes.length > 0) {
      return [...kitchenDishes, ...SAMPLE_DISHES];
    }
    return SAMPLE_DISHES;
  }, [kitchenDishes]);

  // Filtered dishes for Menu tab
  const filteredDishes = useMemo(() => {
    return allDishes.filter((dish) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        dish.name.toLowerCase().includes(q) ||
        dish.kitchenName.toLowerCase().includes(q) ||
        (dish.category && dish.category.toLowerCase().includes(q));

      const matchesDietary =
        dietaryFilter === 'All' ||
        (dietaryFilter === 'Veg' && dish.dietary === 'veg') ||
        (dietaryFilter === 'Non-veg' && dish.dietary === 'non-veg') ||
        (dietaryFilter === 'Vegan' && dish.dietary === 'vegan');

      const matchesCategory =
        !selectedFoodCategory ||
        (dish.category && dish.category.toLowerCase() === selectedFoodCategory.toLowerCase());

      return matchesSearch && matchesDietary && matchesCategory;
    });
  }, [allDishes, searchQuery, dietaryFilter, selectedFoodCategory]);

  // Active vs Past Orders
  const activeOrders = useMemo(() => {
    return orders.filter((o) =>
      ['pending', 'accepted', 'calling_rider', 'rider_assigned', 'picked_up'].includes(o.status)
    );
  }, [orders]);

  const historyOrders = useMemo(() => {
    const list = orders.filter((o) =>
      ['delivered', 'rejected', 'cancelled'].includes(o.status)
    );

    return list.filter((o) => {
      // Search
      const q = historySearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        o.kitchenName?.toLowerCase().includes(q) ||
        o.items?.some((i) => i.name?.toLowerCase().includes(q));

      // Status
      let matchesStatus = true;
      if (statusFilter === 'Delivered') {
        matchesStatus = o.status === 'delivered';
      } else if (statusFilter === 'Canceled/Rejected') {
        matchesStatus = o.status === 'rejected' || o.status === 'cancelled';
      }

      // Time (simplified heuristic)
      let matchesTime = true;
      if (timeFilter === 'Today' && o.createdAt?.toDate) {
        const orderDate = o.createdAt.toDate();
        const today = new Date();
        matchesTime = orderDate.toDateString() === today.toDateString();
      }

      return matchesSearch && matchesStatus && matchesTime;
    });
  }, [orders, historySearch, statusFilter, timeFilter]);

  function toggleFavorite(id) {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleUseGPS() {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude.toFixed(6));
          setLng(pos.coords.longitude.toFixed(6));
          toast.success('Coordinates acquired via GPS.');
        },
        () => {
          toast.error('Unable to retrieve GPS coordinates.');
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser.');
    }
  }

  async function handleSaveLocation(e) {
    e?.preventDefault();
    if (!tempAddress.trim()) {
      toast.error('Please enter a delivery location.');
      return;
    }
    try {
      await updateUserProfile({
        address: tempAddress.trim(),
      });
      setLocationModalOpen(false);
      toast.success('Delivery location saved.');
    } catch {
      toast.error('Could not save location.');
    }
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setSavingPassword(true);
    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
        toast.success('Password updated successfully.');
        setNewPassword('');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Could not update password. Please re-authenticate.');
    } finally {
      setSavingPassword(false);
    }
  }

  const displayName = profile?.name || user?.displayName || 'pratyush';
  const displayAddress = profile?.address || 'Set Delivery Location';

  return (
    <div className="min-h-screen bg-[#08080A] text-[#F4F4F6] pb-24">
      {/* ========================================================================= */}
      {/* TOP BAR (Matches Screenshot 1, 3, 5) */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#08080A]/95 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          {/* Location Selector */}
          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="flex items-center gap-2 text-left group"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF541E]/15 text-[#FF541E]">
              <MapPin className="h-4 w-4 fill-current" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#F4F4F6] group-hover:text-[#FF541E] transition-colors truncate max-w-[220px] sm:max-w-xs">
                {displayAddress}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#8E8E98]" />
            </div>
          </button>

          {/* Right Action Icons: Notification Bell, Switch Profile & Logout */}
          <div className="flex items-center gap-2">
            {onSwitchWorkspace && (
              <button
                type="button"
                onClick={onSwitchWorkspace}
                className="flex items-center gap-1.5 h-8 rounded-full border border-white/[0.08] bg-[#121216] px-2.5 text-xs text-[#9B9BA5] hover:text-[#F4F4F6] hover:border-[#FF541E] transition-colors"
                title="Switch Profile Workspace"
              >
                <span>🔄</span>
                <span className="hidden sm:inline">Role</span>
              </button>
            )}

            <button
              type="button"
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#121216] text-[#A1A1AA] hover:text-[#F4F4F6] transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" strokeWidth={1.75} />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#FF541E]" />
            </button>

            <button
              type="button"
              onClick={logout}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-500/20 bg-[#161214] text-rose-400 hover:bg-rose-500/20 transition-colors"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* TAB 1: MENU VIEW (Matches Screenshot 1 & Screenshot 2) */}
      {/* ========================================================================= */}
      {activeTab === 'menu' && (
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          {/* Greeting */}
          <div className="mb-4">
            <h1 className="text-2xl font-bold tracking-tight text-[#F4F4F6] sm:text-3xl">
              Hi {displayName}!
            </h1>
            <p className="mt-1 text-xs text-[#9B9BA5]">
              Khana Khaja se aata hai... aur muskaan tumhara naam dekh kar.
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute left-4 top-3 h-4 w-4 text-[#71717A]"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search "Momo"'
              className="h-10 w-full rounded-full border border-white/[0.08] bg-[#121216] pl-11 pr-4 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#FF541E] focus:outline-none focus:ring-1 focus:ring-[#FF541E] transition-all"
            />
          </div>

          {/* Screenshot Green Divider */}
          <div className="my-5 h-[2px] w-full bg-[#16A34A]/80 rounded-full" />

          {/* Vibrant Orange Promo Banner (Matches Screenshot 1) */}
          <div className="relative overflow-hidden rounded-2xl bg-[#FF541E] p-6 shadow-xl sm:p-8">
            {/* Background Food Silhouette Art */}
            <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 opacity-20 hidden sm:block">
              <svg width="220" height="120" viewBox="0 0 200 120" fill="currentColor">
                <circle cx="80" cy="60" r="50" />
                <rect x="50" y="80" width="80" height="20" rx="10" />
              </svg>
            </div>

            <span className="inline-block rounded-md bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white tracking-wide">
              Use code <span className="bg-white text-[#FF541E] px-1 py-0.2 rounded font-mono">FIRST50</span> at checkout. Hurry, offer ends soon!
            </span>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-3xl">
              Get 20% Off Your First Order!
            </h2>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('top-picks-section');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="mt-4 inline-flex h-9 items-center rounded-full bg-[#08080A] px-5 text-xs font-semibold text-white transition-transform hover:scale-105 active:scale-95"
            >
              Order Now
            </button>
          </div>

          {/* Dietary Filter Circles (Matches Screenshot 1) */}
          <div className="mt-6 flex items-center gap-6 overflow-x-auto pb-2 scrollbar-none">
            {DIETARY_CATEGORIES.map((item) => {
              const active = dietaryFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDietaryFilter(item.id)}
                  className="flex flex-col items-center gap-1.5 shrink-0 group"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${
                      active
                        ? 'bg-[#FF541E] text-white shadow-md shadow-[#FF541E]/30 scale-105'
                        : 'bg-[#18181D] border border-white/[0.08] hover:border-white/[0.2]'
                    }`}
                  >
                    {item.type === 'all' && <Utensils className="h-5 w-5" />}
                    {item.type === 'veg' && (
                      <span className="h-4 w-4 rounded-full bg-[#22C55E]" />
                    )}
                    {item.type === 'non-veg' && (
                      <span className="h-4 w-4 rounded-full bg-[#EF4444]" />
                    )}
                    {item.type === 'vegan' && (
                      <Sparkles className="h-5 w-5 text-[#22C55E]" />
                    )}
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      active ? 'text-[#FF541E] font-semibold' : 'text-[#9B9BA5] group-hover:text-[#F4F4F6]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Subcategory Pills Row (Burger, Pizza, Momo, Biryani, Noodles, Dessert, Drinks - Screenshot 2) */}
          <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {FOOD_CATEGORIES.map((cat) => {
              const active = selectedFoodCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setSelectedFoodCategory(active ? null : cat.id)
                  }
                  className={`flex flex-col items-center rounded-xl p-2.5 min-w-[64px] border transition-all ${
                    active
                      ? 'border-[#FF541E] bg-[#FF541E]/15 text-[#F4F4F6]'
                      : 'border-white/[0.06] bg-[#121217] text-[#9B9BA5] hover:text-[#F4F4F6] hover:bg-[#181820]'
                  }`}
                >
                  <span className="text-xl">{cat.icon}</span>
                  <span className="mt-1 text-[11px] font-medium">{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Section: Top picks on khaja™ (Screenshot 2) */}
          <div id="top-picks-section" className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#F4F4F6] sm:text-lg">
                Top picks on khaja™
              </h2>
              <button
                type="button"
                onClick={() => {
                  setDietaryFilter('All');
                  setSelectedFoodCategory(null);
                  setSearchQuery('');
                }}
                className="rounded-full bg-[#FFD700] px-3.5 py-1 text-xs font-bold text-[#08080A] shadow-sm hover:bg-[#FACC15] transition-transform active:scale-95"
              >
                See all
              </button>
            </div>

            {/* Food Dishes Grid */}
            <div className="mt-4 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {filteredDishes.map((dish) => {
                const isLiked = Boolean(favorites[dish.id]);

                return (
                  <div
                    key={dish.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#16161A] p-3 shadow-lg transition-all duration-200 hover:border-white/[0.18] hover:bg-[#1C1C22]"
                  >
                    {/* Image Area with Badges */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#08080A]">
                      <SafeImage
                        src={dish.imageUrl}
                        alt={dish.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />

                      {/* Top-Left Veg/Non-Veg Dot */}
                      <div className="absolute left-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 backdrop-blur-md border border-white/[0.08]">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            dish.dietary === 'veg' || dish.dietary === 'vegan'
                              ? 'bg-[#22C55E]'
                              : 'bg-[#EF4444]'
                          }`}
                        />
                      </div>

                      {/* Top-Right Heart Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(dish.id);
                        }}
                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 backdrop-blur-md text-white transition-colors hover:text-[#FF541E]"
                        aria-label="Favorite"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            isLiked ? 'fill-[#FF541E] text-[#FF541E]' : ''
                          }`}
                          strokeWidth={2}
                        />
                      </button>

                      {/* Bottom-Left Prep Time */}
                      <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                        <Clock className="h-3 w-3 text-[#FF541E]" />
                        <span>{dish.prepTime}</span>
                      </div>

                      {/* Out of Stock Overlay Stamp (Matches Screenshot 2) */}
                      {!dish.isAvailable && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
                          <span className="rotate-[-8deg] rounded-lg border-2 border-white px-3 py-1 font-mono text-xs font-black uppercase tracking-wider text-white shadow-xl">
                            OUT OF STOCK
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Dish Info */}
                    <div className="mt-3 px-1">
                      <h3 className="truncate text-sm font-bold text-[#F4F4F6] group-hover:text-[#FF541E] transition-colors">
                        {dish.name}
                      </h3>

                      <div className="mt-1 flex items-center gap-1 text-xs text-[#9B9BA5]">
                        <Store className="h-3 w-3 text-[#FF541E]" />
                        <span className="truncate">{dish.kitchenName}</span>
                      </div>

                      <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#F4F4F6]">
                        <span>{dish.rating}</span>
                      </div>
                    </div>

                    {/* Bottom Strip: Free delivery note & Bold Price Pill */}
                    <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                      <span className="text-[10px] font-semibold text-[#FF541E] tracking-tight">
                        Rs 0 Delivery fee upto RS 500
                      </span>

                      <button
                        type="button"
                        disabled={!dish.isAvailable}
                        onClick={() =>
                          addItem(
                            {
                              id: dish.id,
                              name: dish.name,
                              price: dish.price,
                              imageUrl: dish.imageUrl,
                            },
                            {
                              id: 'kitchen-' + dish.kitchenName,
                              name: dish.kitchenName,
                              address: displayAddress,
                            }
                          )
                        }
                        className="rounded-lg bg-[#08080A] border border-white/[0.12] px-2.5 py-1 text-xs font-bold font-mono text-[#F4F4F6] hover:bg-[#FF541E] hover:text-[#08080A] hover:border-[#FF541E] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {formatCurrency(dish.price)}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ACTIVE ORDERS (Matches Screenshot 3) */}
      {/* ========================================================================= */}
      {activeTab === 'orders' && (
        <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
          <h1 className="text-xl font-bold tracking-tight text-[#F4F4F6] sm:text-2xl mb-6">
            Active Orders
          </h1>

          {activeOrders.length === 0 ? (
            /* Screenshot 3 Empty State: "Doko khali xa! Your basket is empty." */
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#18181D] border border-white/[0.08] text-[#FF541E]">
                <ShoppingBag className="h-10 w-10" strokeWidth={1.5} />
              </div>
              <h2 className="mt-5 text-lg font-bold text-[#F4F4F6]">
                Doko khali xa!
              </h2>
              <p className="mt-1 text-xs text-[#9B9BA5]">
                Your basket is empty.
              </p>
              <p className="text-xs text-[#9B9BA5]">
                Add something delicious 🍲
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('menu')}
                className="mt-6 rounded-full bg-[#FF541E] px-5 py-2 text-xs font-semibold text-[#08080A] shadow-md hover:bg-[#EA4714]"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {activeOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#16161A] p-5 shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#F4F4F6]">
                        {order.kitchenName}
                      </h3>
                      <p className="text-[11px] text-[#7E7E8A]">
                        #{order.id.slice(0, 6)} · {formatOrderTime(order.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="my-4 border-y border-white/[0.06] py-3">
                    <OrderStepper status={order.status} />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#9B9BA5]">
                      {order.items?.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </span>
                    <span className="font-mono font-bold text-[#FF541E]">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ORDER HISTORY (Matches Screenshot 5) */}
      {/* ========================================================================= */}
      {activeTab === 'history' && (
        <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
          {/* Search History Bar */}
          <div className="relative w-full mb-4">
            <Search
              className="pointer-events-none absolute left-4 top-3 h-4 w-4 text-[#71717A]"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Search history..."
              className="h-10 w-full rounded-full border border-white/[0.08] bg-[#121216] pl-11 pr-4 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#FF541E] focus:outline-none transition-all"
            />
          </div>

          {/* Time & Status Filter Pills (Screenshot 5) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
            {/* Time filters */}
            {['All Time', 'Today', 'This Month'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTimeFilter(t)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
                  timeFilter === t
                    ? 'bg-[#0070F3] text-white shadow-sm'
                    : 'bg-[#18181D] text-[#8E8E98] border border-white/[0.08] hover:text-[#F4F4F6]'
                }`}
              >
                {t}
              </button>
            ))}

            <div className="h-4 w-[1px] bg-white/[0.12] mx-1" />

            {/* Status filters */}
            {['All Status', 'Delivered', 'Canceled/Rejected'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
                  statusFilter === s
                    ? 'bg-[#0070F3] text-white shadow-sm'
                    : 'bg-[#18181D] text-[#8E8E98] border border-white/[0.08] hover:text-[#F4F4F6]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Empty State (Matches Screenshot 5) */}
          {historyOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#18181D] border border-white/[0.08] text-[#9B9BA5]">
                <FileText className="h-10 w-10 text-[#FF541E]" strokeWidth={1.5} />
              </div>
              <h2 className="mt-5 text-lg font-bold text-[#F4F4F6]">
                No orders yet
              </h2>
              <p className="mt-1 text-xs text-[#9B9BA5]">
                Your order history will appear here.
              </p>
              <p className="text-xs text-[#9B9BA5]">
                Time to order something! 🍜
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {historyOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#16161A] p-4 flex items-center justify-between"
                >
                  <div>
                    <h3 className="text-sm font-bold text-[#F4F4F6]">{order.kitchenName}</h3>
                    <p className="text-xs text-[#9B9BA5] mt-0.5">
                      {order.items?.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </p>
                    <p className="text-[10px] text-[#7E7E8A] mt-1 font-mono">
                      {formatOrderTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={order.status} />
                    <p className="font-mono font-bold text-xs text-[#F4F4F6] mt-2">
                      {formatCurrency(order.totalAmount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: PROFILE & GPS (Matches Screenshot 4) */}
      {/* ========================================================================= */}
      {activeTab === 'profile' && (
        <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
          <div className="space-y-6">
            {/* Card 1: Delivery Address (Matches Screenshot 4) */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#16161A] p-6 shadow-xl">
              <h2 className="text-sm font-bold text-[#F4F4F6] mb-3">
                Delivery address
              </h2>

              <div className="space-y-3">
                <input
                  type="text"
                  value={tempAddress}
                  onChange={(e) => setTempAddress(e.target.value)}
                  placeholder="eg. Itahari-4, College Road"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#101014] px-4 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#FF541E] focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    placeholder="26.52785959138425"
                    className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#101014] px-4 font-mono text-xs text-[#F4F4F6] focus:border-[#FF541E] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    placeholder="87.28321653068772"
                    className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#101014] px-4 font-mono text-xs text-[#F4F4F6] focus:border-[#FF541E] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleUseGPS}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#24242A] text-xs font-semibold text-[#F4F4F6] hover:bg-[#2C2C34] transition-colors"
                >
                  <Navigation className="h-4 w-4" />
                  <span>Pick from Map / Use GPS</span>
                </button>

                {/* Primary Button: Save Address */}
                <button
                  type="button"
                  onClick={handleSaveLocation}
                  className="h-10 w-full rounded-xl bg-[#0070F3] text-xs font-bold text-white shadow-sm hover:bg-[#0060DF] transition-colors"
                >
                  Save Address
                </button>
              </div>
            </div>

            {/* Card 2: Update Password (Matches Screenshot 4) */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#16161A] p-6 shadow-xl">
              <h2 className="text-sm font-bold text-[#F4F4F6]">
                Update Password
              </h2>
              <p className="mt-1 text-xs text-[#9B9BA5]">
                Set a password to login on your mobile app using your email address.
              </p>

              <form onSubmit={handleUpdatePassword} className="mt-4 space-y-3">
                <input
                  type="password"
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New mobile password (min. 6 chars)"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#101014] px-4 text-xs text-[#F4F4F6] placeholder:text-[#52525C] focus:border-[#FF541E] focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="h-10 w-full rounded-xl bg-[#24242A] border border-white/[0.08] text-xs font-semibold text-[#F4F4F6] hover:bg-[#2C2C34] transition-colors disabled:opacity-50"
                >
                  {savingPassword ? 'Updating...' : 'Set Password'}
                </button>
              </form>
            </div>
          </div>
        </main>
      )}

      {/* ========================================================================= */}
      {/* FLOATING CART BUTTON (When items are in order) */}
      {/* ========================================================================= */}
      {itemCount > 0 && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 w-full max-w-md px-4">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="flex h-12 w-full items-center justify-between rounded-full bg-[#FF541E] px-5 text-xs font-bold text-[#08080A] shadow-2xl shadow-[#FF541E]/40 hover:bg-[#EA4714] active:scale-95 transition-all"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span>{itemCount} {itemCount === 1 ? 'item' : 'items'} in basket</span>
            </div>
            <span>View Order Ticket →</span>
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PERSISTENT BOTTOM NAVIGATION BAR (Matches all screenshots) */}
      {/* ========================================================================= */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.08] bg-[#0E0E12]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md items-center justify-around py-2">
          {/* Menu Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className={`flex flex-col items-center gap-1 py-1 px-4 transition-colors ${
              activeTab === 'menu' ? 'text-[#FF541E]' : 'text-[#8E8E98] hover:text-[#F4F4F6]'
            }`}
          >
            <span className="text-lg">🍔</span>
            <span className="text-[10px] font-semibold">Menu</span>
          </button>

          {/* Orders Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`relative flex flex-col items-center gap-1 py-1 px-4 transition-colors ${
              activeTab === 'orders' ? 'text-[#FF541E]' : 'text-[#8E8E98] hover:text-[#F4F4F6]'
            }`}
          >
            <FileText className="h-4 w-4" strokeWidth={activeTab === 'orders' ? 2.5 : 1.75} />
            <span className="text-[10px] font-semibold">Orders</span>
            {activeOrders.length > 0 && (
              <span className="absolute right-2 top-0.5 h-2 w-2 rounded-full bg-[#FF541E]" />
            )}
          </button>

          {/* History Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1 py-1 px-4 transition-colors ${
              activeTab === 'history' ? 'text-[#FF541E]' : 'text-[#8E8E98] hover:text-[#F4F4F6]'
            }`}
          >
            <Clock className="h-4 w-4" strokeWidth={activeTab === 'history' ? 2.5 : 1.75} />
            <span className="text-[10px] font-semibold">History</span>
          </button>

          {/* Profile Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 py-1 px-4 transition-colors ${
              activeTab === 'profile' ? 'text-[#FF541E]' : 'text-[#8E8E98] hover:text-[#F4F4F6]'
            }`}
          >
            <User className="h-4 w-4" strokeWidth={activeTab === 'profile' ? 2.5 : 1.75} />
            <span className="text-[10px] font-semibold">Profile</span>
          </button>
        </div>
      </nav>

      {/* ========================================================================= */}
      {/* LOCATION PICKER MODAL */}
      {/* ========================================================================= */}
      {locationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#121217] p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#FF541E]" />
                <h3 className="text-sm font-bold text-[#F4F4F6]">
                  Set Delivery Location
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0A0A0E] text-[#8E8E98] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <form onSubmit={handleSaveLocation} className="space-y-3">
              <input
                type="text"
                required
                value={tempAddress}
                onChange={(e) => setTempAddress(e.target.value)}
                placeholder="eg. Itahari-4, College Road"
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0E] px-3 text-xs text-[#F4F4F6] focus:border-[#FF541E] focus:outline-none"
              />

              <button
                type="button"
                onClick={handleUseGPS}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#1A1A22] text-xs font-semibold text-[#F4F4F6] hover:bg-[#22222C]"
              >
                <Navigation className="h-3.5 w-3.5 text-[#FF541E]" />
                <span>Use Current GPS Coordinates</span>
              </button>

              <button
                type="submit"
                className="h-9 w-full rounded-xl bg-[#FF541E] text-xs font-bold text-[#08080A] shadow-md hover:bg-[#EA4714]"
              >
                Save Location
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
