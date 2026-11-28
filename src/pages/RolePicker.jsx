import { useState } from 'react';
import { ShoppingBag, Store, Bike, ArrowRight, LogOut, Flame } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export function RolePicker({ onSelectRole }) {
  const { profile, user, updateUserProfile, logout } = useAuth();
  const [selecting, setSelecting] = useState(null);

  const isCustomerSetup = Boolean(profile?.phone);
  const isKitchenSetup = Boolean(profile?.isKitchen);
  const isRiderSetup = Boolean(profile?.isRider && profile?.phone && profile?.vehicleType);

  const roles = [
    {
      id: 'customer',
      title: 'Customer',
      tagline: 'Order food and track deliveries',
      description: 'Browse menus, place orders, and follow live courier dispatch to your address.',
      icon: ShoppingBag,
      isConfigured: isCustomerSetup,
      statusLabel: isCustomerSetup ? 'Configured' : 'Setup required',
    },
    {
      id: 'kitchen',
      title: 'Kitchen Partner',
      tagline: 'Storefront and kitchen tickets',
      description: 'Manage dishes and availability, prepare tickets, and request courier pickup.',
      icon: Store,
      isConfigured: isKitchenSetup,
      statusLabel: isKitchenSetup ? 'Configured' : 'Setup required',
    },
    {
      id: 'rider',
      title: 'Delivery Courier',
      tagline: 'Live dispatch and delivery',
      description: 'Accept dispatch calls from kitchens, pick up meals, and complete deliveries.',
      icon: Bike,
      isConfigured: isRiderSetup,
      statusLabel: isRiderSetup ? 'Configured' : 'Setup required',
    },
  ];

  async function handleSelect(roleId) {
    setSelecting(roleId);
    try {
      if (user?.uid) {
        sessionStorage.setItem(`embereats_chosen_role_${user.uid}`, roleId);
      }
      await updateUserProfile({
        activeRole: roleId,
      });
      if (onSelectRole) {
        onSelectRole(roleId);
      }
    } catch (err) {
      console.error(err);
      toast.error('Could not select profile.');
    } finally {
      setSelecting(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-screen w-full items-center justify-center bg-[#0A0A0C]/95 px-4 py-10 text-[#EDEDED] antialiased backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-2xl border border-white/[0.1] bg-[#121215] p-6 shadow-2xl">
        {/* Popup Header Bar */}
        <div className="mb-6 flex items-center justify-between border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#141417] border border-white/[0.08] text-[#FF541E]">
              <Flame className="h-4 w-4 fill-current" strokeWidth={1.5} />
            </div>
            <span className="text-sm font-medium tracking-tight text-[#EDEDED]">
              EmberEats
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0A0A0C] px-2.5 py-1 text-xs text-[#A1A1A6] transition-colors hover:border-white/[0.14] hover:text-[#EDEDED]"
          >
            <LogOut className="h-3.5 w-3.5 text-[#787880]" strokeWidth={1.5} />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[#EDEDED] sm:text-2xl">
            Choose your role
          </h1>
          <p className="mt-1 text-xs text-[#A1A1A6]">
            Select how you want to use EmberEats to create your profile.
          </p>
        </div>

        {/* Roles Grid */}
        <div className="grid gap-4 sm:grid-cols-3">
          {roles.map((role) => {
            const Icon = role.icon;
            const isBusy = selecting === role.id;

            return (
              <div
                key={role.id}
                onClick={() => handleSelect(role.id)}
                className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0A0A0C] p-5 transition-all hover:border-white/[0.16] hover:bg-[#16161A] cursor-pointer"
              >
                <div>
                  {/* Top Bar: Icon and Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0A0A0C] text-[#EDEDED]">
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                    </div>

                    <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0A0A0C] px-2 py-0.5 text-[11px] text-[#A1A1A6]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          role.isConfigured ? 'bg-emerald-400' : 'bg-[#FF541E]'
                        }`}
                      />
                      <span>{role.statusLabel}</span>
                    </div>
                  </div>

                  {/* Content */}
                  <h2 className="mt-4 text-sm font-medium text-[#EDEDED]">
                    {role.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#A1A1A6]">
                    {role.tagline}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#787880]">
                    {role.description}
                  </p>
                </div>

                {/* Bottom Action */}
                <button
                  type="button"
                  disabled={isBusy}
                  className="mt-6 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1E1E24] text-xs font-medium text-[#EDEDED] transition-colors group-hover:border-[#FF541E] group-hover:bg-[#FF541E] group-hover:text-white"
                >
                  <span>{isBusy ? 'Opening...' : role.isConfigured ? 'Open Workspace' : 'Configure'}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
