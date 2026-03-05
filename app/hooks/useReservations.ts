'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/app/lib/supabase';
import type { Reservation } from '@/app/types/database';

interface UseReservationsOptions {
  userId?: string;
  status?: string;
  withRelations?: boolean;
}

export function useReservations(options: UseReservationsOptions = {}) {
  const { userId, status, withRelations = true } = options;
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  const fetchReservations = useCallback(async () => {
    setLoading(true);
    setError(null);

    let query = supabase.from('reservations').select(
      withRelations
        ? '*, car(brand, model, plate_number), users(first_name, last_name)'
        : '*'
    );

    if (userId) query = query.eq('user_id', userId);
    if (status) query = query.eq('status', status);

    query = query.order('created_at', { ascending: false });

    const { data, error: err } = await query;
    if (!isMounted.current) return;
    if (err) {
      setError(err.message);
      setReservations([]);
    } else {
      setReservations((data as unknown as Reservation[]) ?? []);
    }
    setLoading(false);
  }, [userId, status, withRelations]);

  useEffect(() => {
    isMounted.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount pattern
    void fetchReservations();
    return () => { isMounted.current = false; };
  }, [fetchReservations]);

  return { reservations, loading, error, refetch: fetchReservations };
}
