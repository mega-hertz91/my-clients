export function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="px-4 py-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-4 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
        Раздел пока в разработке.
      </p>
    </main>
  )
}
