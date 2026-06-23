import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  // Load from localStorage
  const getCartFromStorage = () => {
    const data = localStorage.getItem("cartItems");
    return data ? JSON.parse(data) : [];
  };

  const [cartItems, setCartItems] = useState(getCartFromStorage());
  const [userInfo, setUserInfo] = useState(
    JSON.parse(localStorage.getItem("userInfo")) || null
  );

  // SAVE CART TO LOCALSTORAGE
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  // ADD TO CART
  const addToCart = (product, qty) => {
    const exist = cartItems.find((x) => x._id === product._id);

    if (exist) {
      setCartItems(
        cartItems.map((x) =>
          x._id === product._id ? { ...x, qty } : x
        )
      );
    } else {
      setCartItems([...cartItems, { ...product, qty }]);
    }
  };

  // REMOVE ITEM
  const removeFromCart = (id) => {
    setCartItems(cartItems.filter((x) => x._id !== id));
  };

  // CLEAR CART
  const clearCart = () => {
    setCartItems([]);
  };

  // LOGIN 
  const login = (user) => {
    setUserInfo(user);
    localStorage.setItem("userInfo", JSON.stringify(user));
  };

  // REGISTER FUNCTION (Direct connection to Backend Port 5000)
  const register = async (name, email, password) => {
    try {
      // ध्यान दें: अगर आपके बैकएंड का रूट /api/users है, तो यह बिल्कुल सही काम करेगा
      const response = await fetch('http://localhost:5000/api/users', { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setUserInfo(data);
        localStorage.setItem("userInfo", JSON.stringify(data));
        return { success: true };
      } else {
        return { success: false, message: data.message || 'Registration failed' };
      }
    } catch (error) {
      console.error("Register Context Error:", error);
      return { success: false, message: 'Server connection error. Please restart backend.' };
    }
  };

  // LOGOUT
  const logout = () => {
    setUserInfo(null);
    localStorage.removeItem("userInfo");
  };

  return (
    <AuthContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        userInfo,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};