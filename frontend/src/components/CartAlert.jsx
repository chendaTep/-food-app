
import { useEffect } from "react";

export default function CartAlert({
  show,
  message = "Added to your basket!",
  onClose,
}) {
  useEffect(() => {
    if (!show) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, 2000);

    return () => clearTimeout(timer);
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-lg"
    >
      ✓ {message}
    </div>
  );
}
