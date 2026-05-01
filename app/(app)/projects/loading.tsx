import { Skeleton } from "@/src/components/ui/skeleton";

export default function ProjectsLoading() {
  return (
    <div className="neo-route-loading" aria-busy="true" aria-live="polite">
      <section className="neo-hero neo-project-hero">
        <div className="neo-loading-copy">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-14 w-full max-w-xl" />
          <Skeleton className="h-5 w-full max-w-lg" />
        </div>
        <div className="neo-hero-actions">
          <Skeleton className="h-11 w-36" />
        </div>
      </section>

      <section className="neo-section" aria-live="polite" aria-busy="true">
        <div className="neo-metric-strip">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      </section>

      <section className="neo-section" aria-label="Loading projects">
        <div className="neo-section-header">
          <div className="neo-loading-copy">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-72" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>
        <Skeleton className="h-24" />
        <div className="neo-project-card-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton className="h-56" key={index} />
          ))}
        </div>
      </section>
    </div>
  );
}
