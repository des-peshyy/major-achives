export default function ShopLoading() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10" aria-busy="true" aria-label="Loading shop">
      <div className="h-8 w-64 animate-pulse rounded bg-gray-200" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="h-64 animate-pulse rounded-lg bg-gray-100" />
        ))}
      </div>
    </main>
  );
}
