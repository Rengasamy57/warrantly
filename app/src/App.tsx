export default function App() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-4 py-8 sm:px-6">
      <header className="mb-8">
        <p className="text-sm font-medium text-sky-700">Personal warranty organizer</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Warrantly</h1>
        <p className="mt-2 text-base text-slate-600">
          Keep your product warranties in one place and see how many days are
          left before each one ends.
        </p>
      </header>

      <section
        aria-label="Your products"
        className="rounded-2xl border border-sky-100 bg-white p-6 text-center shadow-sm"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 text-2xl"
        >
          🛡️
        </div>
        <h2 className="text-lg font-semibold text-slate-900">No products yet</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600">
          When you add a product, its warranty end date and remaining days
          will show here. Everything is saved only on this device.
        </p>
      </section>
    </main>
  )
}
