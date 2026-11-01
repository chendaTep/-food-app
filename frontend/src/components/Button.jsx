export default function Button({ children, className = "", ...props }) {
  return (
    <button
      className={`w-full rounded-xl bg-brand px-4 py-3 font-semibold text-white transition hover:bg-brand-hover disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}