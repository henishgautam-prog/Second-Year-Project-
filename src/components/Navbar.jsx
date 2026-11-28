import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Flame,
  ShoppingBag,
  LogOut,
  Menu,
  X,
  ClipboardList,
  Store,
  Bike,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ROLE_BADGES = {
  customer: { label: 'Customer', color: 'text-[#A1A1AB] border-white/[0.08] bg-[#121217]' },
  kitchen: { label: 'Kitchen Partner', color: 'text-amber-400 border-amber-500/25 bg-amber-500/10' },
  rider: { label: 'Delivery Courier', color: 'text-sky-400 border-sky-500/25 bg-sky-500/10' },
};

export function Navbar({ onSwitchWorkspace }) {
  const { user, profile, logout } = useAuth();
  const { itemCount, setIsDrawerOpen } = useCart();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeRole = profile?.activeRole || 'customer';
  const roleBadge = ROLE_BADGES[activeRole] || ROLE_BADGES.customer;

  const navLinks = [
    // Customer Links
    { to: '/', label: 'Kitchens', icon: Store, show: activeRole === 'customer' },
    { to: '/orders', label: 'My Orders', icon: ClipboardList, show: activeRole === 'customer' },
    { to: '/profile', label: 'Profile', icon: User, show: activeRole === 'customer' },

    // Kitchen Links
    { to: '/kitchen', label: 'Live Orders', icon: Store, show: activeRole === 'kitchen' },
    { to: '/profile', label: 'Kitchen Profile', icon: User, show: activeRole === 'kitchen' },

    // Rider Links
    { to: '/rider', label: 'Radar & Deliveries', icon: Bike, show: activeRole === 'rider' },
    { to: '/profile', label: 'Courier Profile', icon: User, show: activeRole === 'rider' },
  ].filter((item) => item.show);

  const homeRoute =
    activeRole === 'kitchen' ? '/kitchen' : activeRole === 'rider' ? '/rider' : '/';

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#08080A]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link
            to={homeRoute}
            className="flex items-center gap-2.5 text-[#F4F4F6] transition-opacity hover:opacity-90"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-b from-[#F97316] to-[#EA580C] text-[#08080A]">
              <Flame className="h-4 w-4 fill-current" strokeWidth={2} />
            </div>
            <span className="text-sm font-semibold tracking-tight text-[#F4F4F6]">
              EmberEats
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.to === '/'
                  ? location.pathname === '/' || location.pathname.startsWith('/kitchen/')
                  : location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#1C1C24] text-[#F4F4F6] shadow-sm'
                      : 'text-[#8E8E98] hover:bg-[#121217] hover:text-[#F4F4F6]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Role Badge or Switch Role */}
          {onSwitchWorkspace ? (
            <button
              type="button"
              onClick={onSwitchWorkspace}
              className="flex items-center gap-1.5 h-8 rounded-lg border border-white/[0.08] bg-[#121217] px-2.5 text-xs text-[#9B9BA5] hover:text-[#F4F4F6] hover:border-[#FF541E] transition-colors"
              title="Switch Workspace Profile"
            >
              <span>🔄</span>
              <span className="hidden sm:inline font-medium">Switch Role</span>
            </button>
          ) : (
            <div
              className={`hidden items-center rounded-lg border px-2.5 py-1 text-[11px] font-medium sm:inline-flex ${roleBadge.color}`}
            >
              <span>{roleBadge.label}</span>
            </div>
          )}

          {/* Cart Trigger (Customer mode only) */}
          {activeRole === 'customer' && (
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="relative flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#121217] px-2.5 text-xs font-medium text-[#F4F4F6] transition-all hover:border-white/[0.15] hover:bg-[#181820]"
              aria-label="View Order"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#8E8E98]" strokeWidth={1.5} />
              <span className="hidden sm:inline">Order</span>
              {itemCount > 0 && (
                <span className="tabular-nums rounded-md bg-[#F97316] px-1.5 py-0.2 font-mono text-[11px] font-medium text-[#08080A]">
                  {itemCount}
                </span>
              )}
            </button>
          )}

          {/* Profile Quick Link */}
          <Link
            to="/profile"
            className="flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-[#121217] px-2 text-xs text-[#F4F4F6] hover:border-white/[0.15] transition-all"
            title="My Profile"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={profile?.name || 'User'}
                className="h-5 w-5 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1C1C24] text-[10px] font-semibold text-[#F4F4F6]">
                {(profile?.name || user?.email || 'U')[0].toUpperCase()}
              </div>
            )}
            <span className="hidden max-w-[100px] truncate sm:inline text-xs text-[#A1A1AB]">
              {profile?.name?.split(' ')[0] || 'Profile'}
            </span>
          </Link>

          {/* Sign Out */}
          <button
            type="button"
            onClick={logout}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#121217] text-[#8E8E98] transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#121217] text-[#8E8E98] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Menu className="h-3.5 w-3.5" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#0A0A0E] px-4 py-3 md:hidden">
          <div className="space-y-1">
            <div className="mb-2 px-3 py-1 text-[11px] font-medium text-[#7E7E8A] flex items-center justify-between">
              <span>Current Account</span>
              <span className={`px-2 py-0.5 rounded ${roleBadge.color}`}>{roleBadge.label}</span>
            </div>
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-[#F4F4F6] hover:bg-[#16161D]"
                >
                  <Icon className="h-3.5 w-3.5 text-[#8E8E98]" strokeWidth={1.5} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
