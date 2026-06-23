import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

// Create Context
const LuxuryStoreContext = createContext(null);

// Provider Component
export const LuxuryStoreProvider = ({ children }) => {
  // Initialize Cart State from localStorage
  const [cart, setCart] = useState(() => {
    try {
      const localCart = localStorage.getItem('luxury_cart');
      return localCart ? JSON.parse(localCart) : [];
    } catch (error) {
      console.error('Error parsing cart from localStorage', error);
      return [];
    }
  });

  // Cart Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  // Initialize Wishlist State from localStorage
  const [wishlist, setWishlist] = useState(() => {
    try {
      const localWishlist = localStorage.getItem('luxury_wishlist');
      return localWishlist ? JSON.parse(localWishlist) : [];
    } catch (error) {
      console.error('Error parsing wishlist from localStorage', error);
      return [];
    }
  });

  // Sync Cart with localStorage on change
  useEffect(() => {
    localStorage.setItem('luxury_cart', JSON.stringify(cart));
  }, [cart]);

  // Sync Wishlist with localStorage on change
  useEffect(() => {
    localStorage.setItem('luxury_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // --- Cart Methods ---

  // Add Item to Cart
  const addToCart = (product, size = 'M', color = 'Nude', quantity = 1) => {
    setCart((prevCart) => {
      // Find if item with same ID, size, and color exists
      const existingItemIndex = prevCart.findIndex(
        (item) =>
          item.id === (product.id || product._id) &&
          item.selectedSize === size &&
          item.selectedColor === color
      );

      if (existingItemIndex > -1) {
        // Item exists, update quantity
        const newCart = [...prevCart];
        newCart[existingItemIndex] = {
          ...newCart[existingItemIndex],
          quantity: newCart[existingItemIndex].quantity + quantity,
        };
        return newCart;
      } else {
        // Item does not exist, add as new line item
        return [
          ...prevCart,
          {
            id: product.id || product._id,
            name: product.name,
            price: product.price,
            selectedSize: size,
            selectedColor: color,
            image: product.image,
            quantity: quantity,
          },
        ];
      }
    });
    openDrawer();
  };

  // Remove Item from Cart
  const removeFromCart = (productId, size, color) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) =>
          !(item.id === productId && item.selectedSize === size && item.selectedColor === color)
      )
    );
  };

  // Update Quantity of Item in Cart
  const updateQuantity = (productId, size, color, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId && item.selectedSize === size && item.selectedColor === color
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  // Clear Cart Helper
  const clearCart = () => {
    setCart([]);
  };

  // Performance-optimized Cart stats using useMemo
  const cartCount = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.quantity, 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.quantity * item.price, 0);
  }, [cart]);


  // --- Wishlist Methods ---

  // Toggle item in Wishlist
  const toggleWishlist = (product) => {
    const productId = product.id || product._id;
    setWishlist((prevWishlist) => {
      const exists = prevWishlist.some((item) => (item.id || item._id) === productId);
      if (exists) {
        // Remove from wishlist
        return prevWishlist.filter((item) => (item.id || item._id) !== productId);
      } else {
        // Add to wishlist
        return [
          ...prevWishlist,
          {
            id: productId,
            _id: productId,
            name: product.name,
            price: product.price,
            image: product.image,
            brand: product.brand,
            category: product.category,
          },
        ];
      }
    });
  };

  // Check if item is in wishlist
  const isInWishlist = (productId) => {
    return wishlist.some((item) => (item.id || item._id) === productId);
  };

  return (
    <LuxuryStoreContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        toggleWishlist,
        isInWishlist,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
      }}
    >
      {children}
    </LuxuryStoreContext.Provider>
  );
};

// Custom Hook to consume state easily
export const useLuxuryStore = () => {
  const context = useContext(LuxuryStoreContext);
  if (!context) {
    throw new Error('useLuxuryStore must be used within a LuxuryStoreProvider');
  }
  return context;
};
