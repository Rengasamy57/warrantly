import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { expiryDate, remainingDays, remainingText } from './warranty'

type Product = {
  id: string
  name: string
  brand: string
  purchaseDate: string
  warrantyMonths: number
}

type FormErrors = {
  name?: string
  brand?: string
  purchaseDate?: string
  warrantyMonths?: string
}

const STORAGE_KEY = 'warrantly-products'

function loadProducts(): Product[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is Product =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Product).id === 'string' &&
        typeof (item as Product).name === 'string' &&
        typeof (item as Product).brand === 'string' &&
        typeof (item as Product).purchaseDate === 'string' &&
        typeof (item as Product).warrantyMonths === 'number',
    )
  } catch {
    return []
  }
}

function today(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400'
const labelClass = 'mb-1 block text-sm font-medium text-slate-800'
const errorClass = 'mt-1 text-sm text-red-700'

export default function App() {
  const [products, setProducts] = useState<Product[]>(loadProducts)
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')
  const [warrantyMonths, setWarrantyMonths] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [savedMessage, setSavedMessage] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
  }, [products])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: FormErrors = {}
    const months = Number(warrantyMonths)

    if (!name.trim()) nextErrors.name = 'Enter the product name.'
    if (!brand.trim()) nextErrors.brand = 'Enter the brand.'
    if (!purchaseDate) {
      nextErrors.purchaseDate = 'Choose the purchase date.'
    } else if (purchaseDate > today()) {
      nextErrors.purchaseDate = 'Purchase date cannot be in the future.'
    }
    if (!warrantyMonths.trim()) {
      nextErrors.warrantyMonths = 'Enter the warranty duration in months.'
    } else if (!Number.isInteger(months) || months < 1 || months > 120) {
      nextErrors.warrantyMonths = 'Use a whole number from 1 to 120 months.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setSavedMessage('')
      return
    }

    const product: Product = {
      id: crypto.randomUUID(),
      name: name.trim(),
      brand: brand.trim(),
      purchaseDate,
      warrantyMonths: months,
    }
    setProducts((current) => [product, ...current])
    setName('')
    setBrand('')
    setPurchaseDate('')
    setWarrantyMonths('')
    setSavedMessage(`${product.name} saved on this device.`)
  }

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
        aria-labelledby="add-product-heading"
        className="mb-6 rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 id="add-product-heading" className="text-lg font-semibold text-slate-900">
          Add a product
        </h2>
        <form className="mt-4 space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className={labelClass} htmlFor="product-name">
              Product name
            </label>
            <input
              id="product-name"
              className={inputClass}
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Example: Wireless earbuds"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'product-name-error' : undefined}
            />
            {errors.name && (
              <p id="product-name-error" className={errorClass}>
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass} htmlFor="product-brand">
              Brand
            </label>
            <input
              id="product-brand"
              className={inputClass}
              type="text"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              placeholder="Example: Soundcore"
              aria-invalid={Boolean(errors.brand)}
              aria-describedby={errors.brand ? 'product-brand-error' : undefined}
            />
            {errors.brand && (
              <p id="product-brand-error" className={errorClass}>
                {errors.brand}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="purchase-date">
                Purchase date
              </label>
              <input
                id="purchase-date"
                className={inputClass}
                type="date"
                value={purchaseDate}
                max={today()}
                onChange={(event) => setPurchaseDate(event.target.value)}
                aria-invalid={Boolean(errors.purchaseDate)}
                aria-describedby={
                  errors.purchaseDate ? 'purchase-date-error' : undefined
                }
              />
              {errors.purchaseDate && (
                <p id="purchase-date-error" className={errorClass}>
                  {errors.purchaseDate}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass} htmlFor="warranty-months">
                Warranty (months)
              </label>
              <input
                id="warranty-months"
                className={inputClass}
                type="number"
                inputMode="numeric"
                min="1"
                max="120"
                step="1"
                value={warrantyMonths}
                onChange={(event) => setWarrantyMonths(event.target.value)}
                placeholder="12"
                aria-invalid={Boolean(errors.warrantyMonths)}
                aria-describedby={
                  errors.warrantyMonths
                    ? 'warranty-months-error'
                    : 'warranty-months-hint'
                }
              />
              {errors.warrantyMonths ? (
                <p id="warranty-months-error" className={errorClass}>
                  {errors.warrantyMonths}
                </p>
              ) : (
                <p id="warranty-months-hint" className="mt-1 text-sm text-slate-500">
                  12 months means 1 year.
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-sky-700 px-4 py-2 font-medium text-white hover:bg-sky-800 sm:w-auto"
          >
            Save product
          </button>
          {savedMessage && (
            <p role="status" className="text-sm font-medium text-green-800">
              {savedMessage}
            </p>
          )}
        </form>
      </section>

      <section aria-labelledby="products-heading">
        <h2 id="products-heading" className="mb-3 text-lg font-semibold text-slate-900">
          Your products
        </h2>
        {products.length === 0 ? (
          <div className="rounded-2xl border border-sky-100 bg-white p-6 text-center shadow-sm">
            <div
              aria-hidden="true"
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 text-2xl"
            >
              🛡️
            </div>
            <p className="font-semibold text-slate-900">No products yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600">
              Add your first product above. It is saved only on this device.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {products.map((product) => {
              const expiry = expiryDate(
                product.purchaseDate,
                product.warrantyMonths,
              )
              const days = expiry ? remainingDays(expiry, today()) : null
              return (
                <li
                  key={product.id}
                  className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"
                >
                  <p className="font-semibold text-slate-900">{product.name}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {product.brand} · Bought {formatDate(product.purchaseDate)} ·{' '}
                    {product.warrantyMonths}{' '}
                    {product.warrantyMonths === 1 ? 'month' : 'months'} warranty
                  </p>
                  {expiry && days !== null && (
                    <p className="mt-2 text-sm text-slate-800">
                      Warranty ends {formatDate(expiry)} ·{' '}
                      <span className="font-medium">{remainingText(days)}</span>
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </main>
  )
}
