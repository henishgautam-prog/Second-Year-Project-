import { useAuth } from '../../context/AuthContext';
import { CustomerProfile } from './CustomerProfile';
import { KitchenProfile } from './KitchenProfile';
import { RiderProfile } from './RiderProfile';

export function Profile() {
  const { profile } = useAuth();
  const role = profile?.activeRole || 'customer';

  if (role === 'kitchen') {
    return <KitchenProfile />;
  }

  if (role === 'rider') {
    return <RiderProfile />;
  }

  return <CustomerProfile />;
}
