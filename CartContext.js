import React, { createContext, useState, useContext, useEffect } from "react";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const initialUsers = [
    {
      email: "admin@test.com",
      password: "password123",
      fullName: "Admin User",
      role: "admin",
    },
    {
      email: "cashier@test.com",
      password: "password123",
      fullName: "Cashier User",
      role: "cashier",
    },
  ];

  const [users, setUsers] = useState(initialUsers);

  const initialProducts = [];

  const [products, setProducts] = useState(
    initialProducts.map((p, i) => ({ ...p, id: (i + 1).toString() })),
  );

  const [orders, setOrders] = useState([]);

  const [sales, setSales] = useState([]);

  const initialTransactions = [];
  const [transactions, setTransactions] = useState(initialTransactions);

  const [dailySales, setDailySales] = useState([]);

  useEffect(() => {
    const stats = {};
    transactions.forEach((t) => {
      if (!stats[t.date]) {
        stats[t.date] = { date: t.date, total: 0, transactions: 0 };
      }
      stats[t.date].total += parseInt(t.total);
      stats[t.date].transactions += 1;
    });
    setDailySales(
      Object.values(stats).map((s) => ({ ...s, total: s.total.toString() })),
    );
  }, [transactions]);

  const addToCart = (product) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      if (existingItem) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item,
        );
      }
      return [...prevItems, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.id !== productId),
    );
  };

  const decreaseQuantity = (productId) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === productId);
      if (existingItem && existingItem.quantity > 1) {
        return prevItems.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        );
      }
      return prevItems.filter((item) => item.id !== productId);
    });
  };

  const deleteProduct = (productId) => {
    setProducts(products.filter((item) => item.id !== productId));
  };
  // Inside CartContext.js, add this function
  const addProduct = (newProduct) => {
    // Create a simple ID for the new product (in a real app, this might come from a database)
    const newId = (products.length + 1).toString();
    setProducts([...products, { ...newProduct, id: newId }]);
  };

  const registerUser = (newUser) => {
    setUsers([...users, newUser]);
  };

  const deleteSale = (saleId) => {
    setSales(sales.filter((item) => item.id !== saleId));
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => {
      const price =
        parseInt(item.price.replace(/[^0-9]/g, "")) || parseInt(item.price);
      return sum + price * (item.quantity || 1);
    }, 0);
  };

  const completeTransaction = (paymentMethod, amountPaid, change) => {
    const date = new Date().toISOString().split("T")[0];
    const total = calculateTotal();
    const itemsCount = cartItems.reduce(
      (sum, item) => sum + (item.quantity || 1),
      0,
    );

    const newTransaction = {
      id: `T${Math.floor(Math.random() * 10000)}`,
      cashier: "Current Cashier",
      items: itemsCount,
      total: total.toString(),
      date: date,
      paymentMethod: paymentMethod,
      amountPaid: amountPaid.toString(),
      change: change.toString(),
      cartItems: [...cartItems],
    };

    setTransactions([newTransaction, ...transactions]);

    const newSales = cartItems.map((item) => ({
      id: Math.random().toString(),
      customer: "Walk-in Customer",
      product: item.name,
      amount: item.price.replace(/[^0-9]/g, ""),
      date: date,
    }));
    setSales([...newSales, ...sales]);

    setCartItems([]);
    return newTransaction;
  };

  const checkout = () => {
    completeTransaction("Cash", calculateTotal(), 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        decreaseQuantity,
        completeTransaction,
        calculateTotal,
        transactions,
        dailySales,
        products,
        deleteProduct,
        addProduct,
        users,
        registerUser,
        sales,
        deleteSale,
        orders,
        checkout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
