import { Skeleton } from "@/src/components/ui/skeleton";

export default function ProjectDetailsLoading() {
  return (
    <div className="neo-route-loading" aria-busy="true" aria-live="polite">
      <section className="neo-hero neo-project-hero">
        <div className="neo-loading-copy">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-14 w-full max-w-2xl" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>
        <div className="neo-hero-actions">
          <Skeleton className="h-11 w-28" />
          <Skeleton className="h-11 w-32" />
        </div>
      </section>

      <section className="neo-section" aria-live="polite" aria-busy="true">
        <div className="neo-metric-strip">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      </section>

      <section className="neo-section" aria-label="Loading project health">
        <div className="neo-priority-strip">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      </section>

      <section className="neo-section" aria-label="Loading project tasks">
        <div className="neo-task-list">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton className="h-72" key={index} />
          ))}
        </div>
      </section>
    </div>
  );
}
