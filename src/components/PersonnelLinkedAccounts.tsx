import { Link } from 'react-router-dom';
import { ACCOUNT_PLATFORM_DISPLAY } from '@/lib/accountPlatforms';
import { paymentProviderLabel } from '@/lib/paymentAccounts';
import { Badge } from '@/components/ui/badge';

export type LinkedFreelancingAccount = {
  id: string;
  platform: string;
  username: string;
  status: string;
};

export type LinkedPaymentAccount = {
  id: string;
  provider: string;
  label: string | null;
};

export function PersonnelLinkedAccounts({
  accounts,
  paymentAccounts,
  admin,
}: {
  accounts: LinkedFreelancingAccount[];
  paymentAccounts: LinkedPaymentAccount[];
  admin?: boolean;
}) {
  const accountsPath = admin ? '/admin/accounts' : '/dashboard/accounts';
  if (accounts.length === 0 && paymentAccounts.length === 0) {
    return <p className="text-sm text-muted-foreground">No accounts linked to this person yet.</p>;
  }
  return (
    <div className="space-y-3">
      {accounts.map((acc) => (
        <Link
          key={acc.id}
          to={accountsPath}
          className="flex items-center justify-between rounded-md border px-3 py-2 hover:bg-muted/40"
        >
          <div>
            <p className="text-sm font-medium">
              {(ACCOUNT_PLATFORM_DISPLAY[acc.platform] || ACCOUNT_PLATFORM_DISPLAY.other).label} @{acc.username}
            </p>
          </div>
          <Badge variant="secondary">{acc.status}</Badge>
        </Link>
      ))}
      {paymentAccounts.map((acc) => (
        <Link
          key={acc.id}
          to={admin ? '/admin/accounts#payment' : '/dashboard/accounts'}
          className="flex items-center justify-between rounded-md border px-3 py-2 hover:bg-muted/40"
        >
          <p className="text-sm font-medium">
            {paymentProviderLabel(acc.provider)} — {acc.label || 'Payment account'}
          </p>
          <Badge variant="outline">Payment</Badge>
        </Link>
      ))}
    </div>
  );
}
