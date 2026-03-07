'use client';

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import type { Car } from '@/app/types/database';

const CART_STORAGE_KEY = 'vehix_cart';

export interface CartItem {
  car: Car;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  pickupLocation: string;
  purpose: string;
}

interface CartContextType {
  items: CartItem[];
  addCar: (car: Car) => void;
  removeCar: (carId: string) => void;
  updateItem: (carId: string, fields: Partial<CartItem>) => void;
  clearCart: () => void;
  isInCart: (carId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addCar = useCallback((car: Car) => {
    setItems(prev => {
      if (prev.some(item => item.car.car_id === car.car_id)) return prev;
      return [...prev, {
        car,
        startDate: '',
        endDate: '',
        startTime: '08:00',
        endTime: '08:00',
        pickupLocation: '',
        purpose: '',
      }];
    });
  }, []);

  const removeCar = useCallback((carId: string) => {
    setItems(prev => prev.filter(item => item.car.car_id !== carId));
  }, []);

  const updateItem = useCallback((carId: string, fields: Partial<CartItem>) => {
    setItems(prev => prev.map(item =>
      item.car.car_id === carId ? { ...item, ...fields } : item
    ));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const isInCart = useCallback((carId: string) => {
    return items.some(item => item.car.car_id === carId);
  }, [items]);

  return (
    <CartContext.Provider value={{ items, addCar, removeCar, updateItem, clearCart, isInCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
