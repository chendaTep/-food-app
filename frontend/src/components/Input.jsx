export default function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-muted">{label}</span>
      <input
        className="w-full rounded-xl border border-line bg-page px-4 py-3 text-ink outline-none transition placeholder:text-muted/50 focus:border-brand focus:ring-2 focus:ring-brand/30"
        {...props}
      />
    </label>
  );
}