import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistService } from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState(() => {
    try {
      const stored = localStorage.getItem('yogaconnect_wishlist');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const fetchWishlist = useCallback(async () => {
    try {
      const data = await wishlistService.getAll();
      const items = data.map((item) => item.class_detail || item);
      setWishlistItems(items);
      localStorage.setItem('yogaconnect_wishlist', JSON.stringify(items));
    } catch (err) {
      console.error('Failed to sync wishlist with backend:', err);
    }
  }, []);

  useEffect(() => {
    fetchWishlist();
  }, [user, fetchWishlist]);

  const toggleWishlist = async (yogaClass) => {
    if (!yogaClass || !yogaClass.id) return;

    const exists = wishlistItems.some((item) => item.id === yogaClass.id);
    let updated;

    if (exists) {
      updated = wishlistItems.filter((item) => item.id !== yogaClass.id);
    } else {
      updated = [...wishlistItems, yogaClass];
    }

    setWishlistItems(updated);
    localStorage.setItem('yogaconnect_wishlist', JSON.stringify(updated));

    try {
      const res = await wishlistService.toggle(yogaClass.id);
      if (res && res.wishlist) {
        const synced = res.wishlist.map((w) => w.class_detail || w);
        setWishlistItems(synced);
        localStorage.setItem('yogaconnect_wishlist', JSON.stringify(synced));
      }
    } catch (err) {
      console.error('Wishlist toggle backend sync notice:', err);
    }
  };

  const isWishlisted = (classId) => {
    return wishlistItems.some((item) => item.id === classId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        toggleWishlist,
        isWishlisted,
        fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
