// context/WishlistContext.jsx

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

// Gets the JWT from the same place AuthContext stores it
const getToken = () => {
  try {
    const u = JSON.parse(localStorage.getItem('lumafit_user'));
    return u?.token ?? null;
  } catch {
    return null;
  }
};

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!user) { setItems([]); return; }
    setLoading(true);
    try {
      const res  = await fetch('/api/wishlist', {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      setItems(data.wishlist ?? []);
    } catch (err) {
      console.error('WishlistContext fetchWishlist:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const isSaved = useCallback((item_id, item_type) => {
    return items.some(i => i.item_id === String(item_id) && i.item_type === item_type);
  }, [items]);

  const getWishlistId = useCallback((item_id, item_type) => {
    return items.find(i => i.item_id === String(item_id) && i.item_type === item_type)?._id ?? null;
  }, [items]);

  const save = useCallback(async (item) => {
    if (!user) return;
    try {
      const res  = await fetch('/api/wishlist', {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization:  `Bearer ${getToken()}`,
        },
        body: JSON.stringify(item),
      });
      const data = await res.json();
      if (res.ok && !data.already) {
        setItems(prev => [data.item, ...prev]);
      }
    } catch (err) {
      console.error('WishlistContext save:', err);
    }
  }, [user]);

  const remove = useCallback(async (item_id, item_type) => {
    if (!user) return;
    const wishlistId = getWishlistId(item_id, item_type);
    if (!wishlistId) return;

    setItems(prev => prev.filter(i => i._id !== wishlistId));

    try {
      await fetch(`/api/wishlist/${wishlistId}`, {
        method:  'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
    } catch (err) {
      console.error('WishlistContext remove:', err);
      fetchWishlist();
    }
  }, [user, getWishlistId, fetchWishlist]);

  const toggle = useCallback(async (item) => {
    if (isSaved(item.item_id, item.item_type)) {
      await remove(item.item_id, item.item_type);
    } else {
      await save(item);
    }
  }, [isSaved, save, remove]);

  const clearAll = useCallback(async () => {
    if (!user) return;
    setItems([]);
    try {
      await fetch('/api/wishlist/clear', {
        method:  'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
    } catch (err) {
      console.error('WishlistContext clearAll:', err);
      fetchWishlist();
    }
  }, [user, fetchWishlist]);

  return (
    <WishlistContext.Provider value={{
      items, loading,
      isSaved, save, remove, toggle, clearAll, fetchWishlist,
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside <WishlistProvider>');
  return ctx;
}