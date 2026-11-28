import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Flame } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { Login } from './pages/Login';
import { RolePicker } from './pages/RolePicker';
import { CustomerPortal } from './pages/customer/CustomerPortal';
import { CustomerSetup } from './pages/customer/CustomerSetup';
import { KitchenDashboard } from './pages/kitchen/KitchenDashboard';
import { KitchenSetup } from './pages/kitchen/KitchenSetup';
import { RiderDashboard } from './pages/rider/RiderDashboard';
import { RiderSetup } from './pages/rider/RiderSetup';
import { Profile } from './pages/profile/Profile';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [isSwitchingWorkspace, setIsSwitchingWorkspace] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0C]">
        <div className="flex flex-col items-center gap-3 text-xs text-[#787880]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#141417] border border-white/[0.08] text-[#FF541E]">
            <Flame className="h-5 w-5 fill-current animate-pulse" strokeWidth={1.5} />
          </div>
          <span className="font-medium tracking-tight text-[#EDEDED]">Loading EmberEats...</span>
        </div>
      </div>
    );
  }

  // 1. Not signed in -> Dedicated Unslopped Login Screen
  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  // Retrieve previously chosen role for this authenticated user
  const savedRole = localStorage.getItem(`embereats_chosen_role_${user.uid}`);
  const inferredRole =
    savedRole ||
    (profile?.isKitchen
      ? 'kitchen'
      : profile?.isRider
      ? 'rider'
      : profile?.phone
      ? 'customer'
      : null);

  // If a role was inferred from existing profile data, persist it so it never asks again
  if (user.uid && inferredRole && !savedRole) {
    localStorage.setItem(`embereats_chosen_role_${user.uid}`, inferredRole);
  }

  // Active workspace (null only for first-time onboarding or explicit switch)
  const activeRole = isSwitchingWorkspace ? null : inferredRole;

  const handleSelectRole = (role) => {
    localStorage.setItem(`embereats_chosen_role_${user.uid}`, role);
    setIsSwitchingWorkspace(false);
  };

  const handleSwitchWorkspace = () => {
    setIsSwitchingWorkspace(true);
  };

  const handleCancelSetupAndSwitch = () => {
    localStorage.removeItem(`embereats_chosen_role_${user.uid}`);
    setIsSwitchingWorkspace(true);
  };

  // 2. First-time login OR explicit switch -> Show Unslopped Role Picker
  if (!activeRole) {
    return <RolePicker onSelectRole={handleSelectRole} />;
  }

  // 3. User chosen workspace: Customer
  if (activeRole === 'customer') {
    if (!profile?.phone) {
      return (
        <div className="min-h-screen bg-[#0A0A0C] text-[#EDEDED]">
          <main>
            <CustomerSetup
              onSaved={() => handleSelectRole('customer')}
              onBack={handleCancelSetupAndSwitch}
            />
          </main>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#08080A] text-[#F4F4F6]">
        <CustomerPortal onSwitchWorkspace={handleSwitchWorkspace} />
        <CartDrawer />
      </div>
    );
  }

  // 4. User chosen workspace: Kitchen
  if (activeRole === 'kitchen') {
    if (!profile?.isKitchen) {
      return (
        <div className="min-h-screen bg-[#0A0A0C] text-[#EDEDED]">
          <Navbar onSwitchWorkspace={handleSwitchWorkspace} />
          <main>
            <KitchenSetup
              onSaved={() => handleSelectRole('kitchen')}
              onBack={handleCancelSetupAndSwitch}
            />
          </main>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#08080A] text-[#F4F4F6]">
        <Navbar onSwitchWorkspace={handleSwitchWorkspace} />
        <main className="pb-16">
          <Routes>
            <Route path="/kitchen" element={<KitchenDashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/kitchen" replace />} />
          </Routes>
        </main>
      </div>
    );
  }

  // 5. User chosen workspace: Courier / Rider
  if (activeRole === 'rider') {
    if (!profile?.phone || !profile?.vehicleType) {
      return (
        <div className="min-h-screen bg-[#0A0A0C] text-[#EDEDED]">
          <Navbar onSwitchWorkspace={handleSwitchWorkspace} />
          <main>
            <RiderSetup
              onSaved={() => handleSelectRole('rider')}
              onBack={handleCancelSetupAndSwitch}
            />
          </main>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#08080A] text-[#F4F4F6]">
        <Navbar onSwitchWorkspace={handleSwitchWorkspace} />
        <main className="pb-16">
          <Routes>
            <Route path="/rider" element={<RiderDashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/rider" replace />} />
          </Routes>
        </main>
      </div>
    );
  }

  return <RolePicker onSelectRole={handleSelectRole} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppContent />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#121215',
                color: '#EDEDED',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '12px',
                borderRadius: '8px',
              },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
