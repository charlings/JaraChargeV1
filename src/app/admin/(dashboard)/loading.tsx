/** Shown while an admin page checks the session and loads its data. */
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <div className="bg-line/70 h-8 w-56 rounded-md" />
      <div className="bg-line/50 mt-3 h-4 w-80 max-w-full rounded-md" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="bg-line/40 rounded-card h-24" />
        <div className="bg-line/40 rounded-card h-24" />
        <div className="bg-line/40 rounded-card h-24" />
      </div>
    </div>
  );
}
