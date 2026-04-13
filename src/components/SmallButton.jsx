export default function SmallButton({ children, onClick, variant = "default" }) {
  const styles =
    variant === "default"
      ? "bg-slate-900 text-white hover:bg-slate-800"
      : "bg-white text-slate-800 border border-slate-300 hover:bg-slate-50";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-3 py-2 text-sm font-medium transition ${styles}`}
    >
      {children}
    </button>
  );
}