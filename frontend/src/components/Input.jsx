export default function Input({ type = "text", placeholder, value, onChange, required }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required={required}
      className="w-full px-4 py-2 rounded-xl border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/50"
    />
  );
}