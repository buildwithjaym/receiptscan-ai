
export default function ProfileSkeleton() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-7 pb-24">
      <div className="space-y-3">
        <div className="h-3 w-32 animate-pulse rounded bg-neutral-100" />
        <div className="h-9 w-48 animate-pulse rounded bg-neutral-100" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-neutral-100" />
      </div>

      <section className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="size-24 shrink-0 animate-pulse rounded-full bg-neutral-100" />

          <div className="flex-1 space-y-3">
            <div className="h-5 w-40 animate-pulse rounded bg-neutral-100" />
            <div className="h-4 w-56 max-w-full animate-pulse rounded bg-neutral-100" />
          </div>

          <div className="h-11 w-32 animate-pulse rounded-xl bg-neutral-100" />
        </div>
      </section>

      <section className="space-y-5 rounded-3xl border border-neutral-200 bg-white p-6">
        <div className="h-5 w-40 animate-pulse rounded bg-neutral-100" />

        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-3 w-24 animate-pulse rounded bg-neutral-100" />
              <div className="h-12 animate-pulse rounded-xl bg-neutral-100" />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
