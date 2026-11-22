import { useState } from "react";

export default function MenuCard({ item, onAdd }) {
    const [imageFailed, setImageFailed] = useState(false);
    const showImage = item.image_url && !imageFailed;
    const soldOut = item.is_available === false;

    return (
        <div
            className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-lg shadow-stone-200/60 transition duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-2xl ${soldOut ? "opacity-60" : ""
                }`}
        >
            {/* Image */}
            <div className="relative h-44 w-full overflow-hidden bg-page">
                {showImage ? (
                    <img
                        src={item.image_url}
                        alt={item.name}
                        onError={() => setImageFailed(true)}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-5xl">
                        🍜
                    </div>
                )}

                {/* Sold out badge */}
                {soldOut && (
                    <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
                        Sold out
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-semibold leading-snug text-ink">
                    {item.name}
                </h2>

                {/* Always 2 lines high so all cards line up */}
                <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">
                    {item.description || "No description"}
                </p>

                {/* Price + add button pinned to the bottom */}
                <div className="mt-auto flex items-center justify-between pt-4">
                    <p className="text-xl font-bold text-brand">
                        ${Number(item.price).toFixed(2)}
                    </p>

                    {onAdd && (
                        <button
                            type="button"
                            onClick={() => onAdd(item)}
                            disabled={soldOut}
                            aria-label={`Add ${item.name} to cart`}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-2xl font-medium leading-none text-white transition hover:scale-110 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:bg-line disabled:hover:scale-100 disabled:hover:shadow-none"
                        >
                            <span className="translate-y-[-2.5px] select-none">+</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}