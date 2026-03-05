'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/app/lib/supabase';
import type { Voucher } from '@/app/types/database';

interface UseVouchersOptions {
  userId?: string;
  status?: string;
}

export function useVouchers(options: UseVouchersOptions = {}) {
  const { userId, status } = options;
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  const fetchVouchers = useCallback(async () => {
    setLoading(true);
    setError(null);

    let query = supabase.from('vouchers').select('*');

    if (userId) query = query.eq('user_id', userId);
    if (status) query = query.eq('status', status);

    const { data, error: err } = await query;
    if (!isMounted.current) return;
    if (err) {
      setError(err.message);
      setVouchers([]);
    } else {
      setVouchers((data as Voucher[]) ?? []);
    }
    setLoading(false);
  }, [userId, status]);

  useEffect(() => {
    isMounted.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount pattern
    void fetchVouchers();
    return () => { isMounted.current = false; };
  }, [fetchVouchers]);

  return { vouchers, loading, error, refetch: fetchVouchers };
}
