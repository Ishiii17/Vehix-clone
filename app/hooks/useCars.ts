'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/app/lib/supabase';
import type { Car } from '@/app/types/database';

export function useCars() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  const fetchCars = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase.from('car').select('*');
    if (!isMounted.current) return;
    if (err) {
      setError(err.message);
      setCars([]);
    } else {
      setCars((data as Car[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    isMounted.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount pattern
    void fetchCars();
    return () => { isMounted.current = false; };
  }, [fetchCars]);

  return { cars, loading, error, refetch: fetchCars };
}
