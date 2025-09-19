
'use client';

import { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getCropById, type Crop } from '@/lib/data';
import useSWR, { mutate } from 'swr';

const getCartKey = (uid: string | null) => uid ? `cart_${uid}` : null;

// SWR fetcher to get full crop details from IDs in localStorage
const cartFetcher = async (key: string | null): Promise<Crop[]> => {
    if (!key) return [];
    
    const cartIds: string[] = JSON.parse(localStorage.getItem(key) || '[]');
    if (cartIds.length === 0) return [];
    
    const cropPromises = cartIds.map(id => getCropById(id));
    const results = await Promise.all(cropPromises);
    return results.filter((crop): crop is Crop => crop !== null);
};


export function useCart() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const cartKey = getCartKey(authUser?.uid);

  // Subscribe to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
    });
    return () => unsubscribe();
  }, []);
  
  const { data: cartCrops, error, isLoading: isCartLoading } = useSWR(cartKey, cartFetcher, {
      revalidateOnFocus: false, // Avoid re-fetching when window is focused
  });

  const getCartIds = useCallback((): string[] => {
    if (!cartKey) return [];
    return JSON.parse(localStorage.getItem(cartKey) || '[]');
  }, [cartKey]);

  const addCropToCart = useCallback((cropId: string) => {
    if (!cartKey) return;
    const currentIds = getCartIds();
    if (!currentIds.includes(cropId)) {
        const newIds = [...currentIds, cropId];
        localStorage.setItem(cartKey, JSON.stringify(newIds));
        mutate(cartKey); // Revalidate SWR
    }
  }, [cartKey, getCartIds]);

  const removeCropFromCart = useCallback((cropId: string) => {
    if (!cartKey) return;
    const currentIds = getCartIds();
    const newIds = currentIds.filter(id => id !== cropId);
    localStorage.setItem(cartKey, JSON.stringify(newIds));
    mutate(cartKey); // Revalidate SWR
  }, [cartKey, getCartIds]);
  
  // Listen for storage events to sync across tabs
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === cartKey) {
        mutate(cartKey);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [cartKey]);


  return {
    authUser,
    cartCrops: cartCrops || [],
    cartIds: getCartIds(),
    cartCount: getCartIds().length,
    isCartLoading: isCartLoading && !!cartKey, // Only be loading if we have a key
    cartError: error,
    addCropToCart,
    removeCropFromCart,
  };
}
