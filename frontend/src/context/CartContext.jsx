import { createContext, useContext, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [restaurantId, setRestaurantId] = useState(null);
  const [restaurantName, setRestaurantName] = useState(""); // used for the "Back to ..." link
  const [items, setItems] = useState([]); // { menu_item_id, name, price, image_url, quantity }

  // fromRestaurantName is optional, so old calls addItem(item, id) still work
  function addItem(menuItem, fromRestaurantId, fromRestaurantName = "") {
    // one order = one restaurant, so ask before mixing
    if (restaurantId && restaurantId !== fromRestaurantId && items.length > 0) {
      const ok = window.confirm(
        "Your cart has items from another restaurant. Clear it and start a new cart?"
      );
      if (!ok) return;
      setItems([]);
    }
    setRestaurantId(fromRestaurantId);
    if (fromRestaurantName) setRestaurantName(fromRestaurantName);

    setItems((prev) => {
      const found = prev.find((i) => i.menu_item_id === menuItem.id);
      if (found) {
        return prev.map((i) =>
          i.menu_item_id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          menu_item_id: menuItem.id,
          name: menuItem.name,
          price: Number(menuItem.price),
          image_url: menuItem.image_url, // <- new: so the cart can show the picture
          quantity: 1,
        },
      ];
    });
  }

  function changeQuantity(menuItemId, quantity) {
    if (quantity < 1) return removeItem(menuItemId);
    setItems((prev) =>
      prev.map((i) => (i.menu_item_id === menuItemId ? { ...i, quantity } : i))
    );
  }

  function removeItem(menuItemId) {
    setItems((prev) => {
      const next = prev.filter((i) => i.menu_item_id !== menuItemId);
      if (next.length === 0) {
        setRestaurantId(null);
        setRestaurantName("");
      }
      return next;
    });
  }

  function clearCart() {
    setItems([]);
    setRestaurantId(null);
    setRestaurantName("");
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        restaurantId,
        restaurantName,
        items,
        addItem,
        changeQuantity,
        removeItem,
        clearCart,
        total,
        count,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}