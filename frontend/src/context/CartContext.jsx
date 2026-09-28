import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();

  const [cartItems, setCartItems] = useState(() => {
    try {
      const stored = localStorage.getItem('yogaconnect_cart');
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('yogaconnect_cart', JSON.stringify(cartItems));
    } catch (err) {
      console.error('Failed to save cart to localStorage:', err);
    }
  }, [cartItems]);

  const addToCart = (yogaClass) => {
    if (!yogaClass || !yogaClass.id) return;

    setCartItems((prevItems) => {
      const safePrev = Array.isArray(prevItems) ? prevItems : [];
      const exists = safePrev.some((item) => item && item.id === yogaClass.id);
      if (exists) {
        return safePrev;
      } else {
        return [...safePrev, { ...yogaClass, addedAt: new Date().toISOString() }];
      }
    });
  };

  const removeFromCart = (classId) => {
    setCartItems((prevItems) => (Array.isArray(prevItems) ? prevItems.filter((item) => item && item.id !== classId) : []));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const isInCart = (classId) => {
    if (!classId || !Array.isArray(cartItems)) return false;
    return cartItems.some((item) => item && item.id === classId);
  };

  const cartTotal = cartItems.reduce((acc, item) => acc + (parseFloat(item.price) || 0), 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount: cartItems.length,
        cartTotal,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
