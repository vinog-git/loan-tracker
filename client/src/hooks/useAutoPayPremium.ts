import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getUnpaidPremiums } from '@/api/activityHistory';

export function useAutoPayPremium() {
  const { isAuthenticated } = useAuth();
  const ran = useRef(false);
  const [unpaidLoanIds, setUnpaidLoanIds] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || ran.current) return;
    ran.current = true;

    (async () => {
      try {
        const { unpaidLoanIds: ids } = await getUnpaidPremiums();
        setUnpaidLoanIds(ids);
      } catch {
        // skip
      } finally {
        setChecked(true);
      }
    })();
  }, [isAuthenticated]);

  return { unpaidLoanIds, checked };
}
