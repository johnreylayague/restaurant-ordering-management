export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl items-center justify-center p-6">
      <div
        className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-300 border-t-neutral-900"
        role="status"
        aria-label="Loading"
      />
    </main>
  );
}
