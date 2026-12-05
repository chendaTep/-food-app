
import { useState } from "react";
import { useCart } from "../context/CartContext";

export default function MenuCard({ item, onAdd }) {
  const [imageFailed, setImageFailed] = useState(false);

  const { items, changeQuantity } = useCart();

  const cartItem = items.find(
    (cartItem) => cartItem.menu_item_id === item.id
  );

  const quantity = cartItem ? cartItem.quantity : 0;
  const showImage = item.image_url && !imageFailed;
  const soldOut = item.is_available === false;

  function handleMinus() {
    changeQuantity(item.id, quantity - 1);
  }

  return (
    <div className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-lg transition duration-300 hover:-translate-y-1 hover:border-brand ${soldOut ? "opacity-60" : ""}`}>
      <div className="relative h-44 w-full overflow-hidden bg-page">
        {showImage ? (
          <img
            src={item.image_url}
            alt={item.name}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-5xl">
            🍜
          </div>
        )}

        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-semibold text-ink">
          {item.name}
        </h2>

        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">
          {item.description || "No description"}
        </p>

        <div className="mt-auto flex items-center justify-between pt-4">
          <p className="text-xl font-bold text-brand">
            ${Number(item.price).toFixed(2)}
          </p>

          {!soldOut && quantity === 0 && (
            <button
              type="button"
              onClick={() => onAdd(item)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-2xl text-white"
            >
              +
            </button>
          )}

          {!soldOut && quantity > 0 && (
            <div className="flex items-center gap-3 rounded-full border border-brand px-2 py-1">
              <button
                type="button"
                onClick={handleMinus}
                className="h-7 w-7 rounded-full text-lg font-bold text-brand"
              >
                −
              </button>

              <span className="min-w-4 text-center font-semibold">
                {quantity}
              </span>

              <button
                type="button"
                onClick={() => onAdd(item)}
                className="h-7 w-7 rounded-full bg-brand text-lg font-bold text-white"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
