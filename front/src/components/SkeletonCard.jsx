export default function SkeletonCard() {
  return (
    <article>
      <div className="skeleton aspect-2/3 rounded border border-slate-800" />
      <div className="mt-2 space-y-1.5">
        <div className="skeleton h-3 w-4/5 rounded" />
        <div className="skeleton h-3 w-2/5 rounded" />
      </div>
    </article>
  );
}
