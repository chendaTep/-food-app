import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "munch_cart";

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return { restaurantId: null, restaurantName: "", items: [] };
    }
    const parsed = JSON.parse(raw);
    return {
      restaurantId: parsed?.restaurantId ?? null,
      restaurantName: typeof parsed?.restaurantName === "string" ? parsed.restaurantName : "",
      items: Array.isArray(parsed?.items) ? parsed.items : [],
    };
  } catch {
    localStorage.removeItem(CART_STORAGE_KEY);
    return { restaurantId: null, restaurantName: "", items: [] };
  }
}

export function CartProvider({ children }) {
  const [initialCart] = useState(readStoredCart);
  const [restaurantId, setRestaurantId] = useState(initialCart.restaurantId);
  const [restaurantName, setRestaurantName] = useState(initialCart.restaurantName); // used for the "Back to ..." link
  const [items, setItems] = useState(initialCart.items); // { menu_item_id, name, price, image_url, quantity }

  useEffect(() => {
    try {
      if (items.length === 0) {
        localStorage.removeItem(CART_STORAGE_KEY);
      } else {
        localStorage.setItem(
          CART_STORAGE_KEY,
          JSON.stringify({ restaurantId, restaurantName, items })
        );
      }
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [restaurantId, restaurantName, items]);

  // fromRestaurantName is optional, so old calls addItem(item, id) still work
  function addItem(menuItem, fromRestaurantId, fromRestaurantName = "") {
    const resolvedRestaurantId = fromRestaurantId ?? menuItem.restaurant_id ?? null;

    // one order = one restaurant, so ask before mixing
    if (
      restaurantId &&
      resolvedRestaurantId &&
      Number(restaurantId) !== Number(resolvedRestaurantId) &&
      items.length > 0
    ) {
      const ok = window.confirm(
        "Your cart has items from another restaurant. Clear it and start a new cart?"
      );
      if (!ok) return;
      setItems([]);
    }

    if (resolvedRestaurantId) {
      setRestaurantId(Number(resolvedRestaurantId));
    }
    if (fromRestaurantName) {
      setRestaurantName(fromRestaurantName);
    } else if (
      restaurantId &&
      resolvedRestaurantId &&
      Number(restaurantId) !== Number(resolvedRestaurantId)
    ) {
      setRestaurantName("");
    }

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
          image_url: menuItem.image_url,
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
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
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

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}
