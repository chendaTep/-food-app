import { useState } from "react";
import { useCart } from "../context/CartContext";

function PlusIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function MinusIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12h14" />
    </svg>
  );
}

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
    <div
      className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-lg transition duration-300 hover:-translate-y-1 hover:border-brand ${
        soldOut ? "opacity-60" : ""
      }`}
    >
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
        <h2 className="text-lg font-semibold text-ink">{item.name}</h2>

        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">
          {item.description || "No description"}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p className="text-xl font-bold text-brand">
            ${Number(item.price).toFixed(2)}
          </p>

          {!soldOut && quantity === 0 && (
            <button
              type="button"
              onClick={() => onAdd(item)}
              aria-label={`Add ${item.name} to cart`}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white shadow-sm transition duration-200 hover:scale-105 hover:opacity-90 active:scale-95"
            >
              <PlusIcon className="h-5 w-5" />
            </button>
          )}

          {!soldOut && quantity > 0 && (
            <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-brand bg-surface px-1.5 py-1 shadow-sm">
              <button
                type="button"
                onClick={handleMinus}
                aria-label={`Decrease quantity of ${item.name}`}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-brand transition hover:bg-brand/10 active:scale-95"
              >
                <MinusIcon className="h-4 w-4" />
              </button>

              <span className="min-w-5 text-center text-sm font-semibold tabular-nums text-ink">
                {quantity}
              </span>

              <button
                type="button"
                onClick={() => onAdd(item)}
                aria-label={`Increase quantity of ${item.name}`}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-white transition hover:opacity-90 active:scale-95"
              >
                <PlusIcon className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}