import { Skeleton } from "@/src/components/ui/skeleton";

export default function AppLoading() {
  return (
    <div className="neo-route-loading" aria-busy="true" aria-live="polite">
      <section className="neo-hero">
        <div className="neo-loading-copy">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-16 w-full max-w-2xl" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>
        <div className="neo-hero-actions">
          <Skeleton className="h-11 w-32" />
          <Skeleton className="h-11 w-28" />
        </div>
      </section>

      <section className="neo-section" aria-label="Loading metrics">
        <div className="neo-stats">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton className="h-32" key={index} />
          ))}
        </div>
      </section>

      <section className="neo-section" aria-label="Loading workspace content">
        <div className="neo-grid">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </section>
    </div>
  );
}
