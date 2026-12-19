import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  expiryDate,
  remainingDays,
  remainingText,
  warrantyStatus,
} from './warranty'
import type { WarrantyStatus } from './warranty'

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

type LoadedProducts = { products: Product[]; loadError: boolean }

function loadProducts(): LoadedProducts {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return { products: [], loadError: false }
    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return { products: [], loadError: true }
    const products = parsed.filter(
      (item): item is Product =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Product).id === 'string' &&
        typeof (item as Product).name === 'string' &&
        typeof (item as Product).brand === 'string' &&
        typeof (item as Product).purchaseDate === 'string' &&
        typeof (item as Product).warrantyMonths === 'number',
    )
    return { products, loadError: products.length !== parsed.length }
  } catch {
    return { products: [], loadError: true }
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

const statusLabel: Record<WarrantyStatus, string> = {
  active: 'Active',
  'expiring-soon': 'Expiring soon',
  expired: 'Expired',
}

const statusClass: Record<WarrantyStatus, string> = {
  active: 'bg-green-100 text-green-800',
  'expiring-soon': 'bg-amber-100 text-amber-800',
  expired: 'bg-red-100 text-red-800',
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-500'
const labelClass = 'mb-1 block text-sm font-medium text-slate-800'
const errorClass = 'mt-1 text-sm text-red-700'

export default function App() {
  const [initial] = useState(loadProducts)
  const [products, setProducts] = useState<Product[]>(initial.products)
  const [screen, setScreen] = useState<'products' | 'form'>('products')
  const [storageError, setStorageError] = useState(
    initial.loadError
      ? 'Some saved products could not be read, so they are not shown. Adding a product will save a fresh list on this device.'
      : '',
  )
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')
  const [warrantyMonths, setWarrantyMonths] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [savedMessage, setSavedMessage] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const query = search.trim().toLowerCase()
  const visibleProducts = query
    ? products.filter((product) =>
        product.name.toLowerCase().includes(query),
      )
    : products

  function saveProducts(next: Product[]) {
    setProducts(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setStorageError('')
    } catch {
      setStorageError(
        'This browser could not save your products. They will be lost when you close the page.',
      )
    }
  }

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

    if (editingId) {
      saveProducts(
        products.map((product) =>
          product.id === editingId
            ? {
                ...product,
                name: name.trim(),
                brand: brand.trim(),
                purchaseDate,
                warrantyMonths: months,
              }
            : product,
        ),
      )
      setSavedMessage(`${name.trim()} updated.`)
    } else {
      const product: Product = {
        id: crypto.randomUUID(),
        name: name.trim(),
        brand: brand.trim(),
        purchaseDate,
        warrantyMonths: months,
      }
      saveProducts([product, ...products])
      setSavedMessage(`${product.name} saved on this device.`)
    }
    setEditingId(null)
    setName('')
    setBrand('')
    setPurchaseDate('')
    setWarrantyMonths('')
    setScreen('products')
  }

  function startEdit(product: Product) {
    setEditingId(product.id)
    setDeletingId(null)
    setName(product.name)
    setBrand(product.brand)
    setPurchaseDate(product.purchaseDate)
    setWarrantyMonths(String(product.warrantyMonths))
    setErrors({})
    setSavedMessage('')
    setScreen('form')
  }

  function cancelEdit() {
    setScreen('products')
    setEditingId(null)
    setName('')
    setBrand('')
    setPurchaseDate('')
    setWarrantyMonths('')
    setErrors({})
  }

  function deleteProduct(product: Product) {
    saveProducts(products.filter((item) => item.id !== product.id))
    if (editingId === product.id) cancelEdit()
    setDeletingId(null)
    setSavedMessage(`${product.name} deleted.`)
  }

  return (
    <main className="mx-auto min-h-dvh w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 sm:mb-8">
        <p className="text-sm font-medium text-sky-700">Personal warranty organizer</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Warrantly</h1>
        <p className="mt-2 text-base text-slate-600">
          Keep your product warranties in one place and see how many days are
          left before each one ends.
        </p>
      </header>

      <nav aria-label="Warrantly screens" className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setScreen('products')}
          aria-current={screen === 'products' ? 'page' : undefined}
          className={`min-h-11 flex-1 rounded-lg px-4 py-2 text-sm font-medium sm:flex-none ${
            screen === 'products'
              ? 'bg-sky-700 text-white'
              : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
          }`}
        >
          Your products
        </button>
        <button
          type="button"
          onClick={() => setScreen('form')}
          aria-current={screen === 'form' ? 'page' : undefined}
          className={`min-h-11 flex-1 rounded-lg px-4 py-2 text-sm font-medium sm:flex-none ${
            screen === 'form'
              ? 'bg-sky-700 text-white'
              : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
          }`}
        >
          {editingId ? 'Edit product' : 'Add a product'}
        </button>
      </nav>

      {storageError && (
        <p
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {storageError}
        </p>
      )}

      {screen === 'form' ? (
      <section
        aria-labelledby="add-product-heading"
        className="mb-6 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-6"
      >
        <h2 id="add-product-heading" className="text-lg font-semibold text-slate-900">
          {editingId ? 'Edit product' : 'Add a product'}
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

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="min-h-11 w-full rounded-lg bg-sky-700 px-4 py-2 font-medium text-white hover:bg-sky-800 sm:w-auto"
            >
              {editingId ? 'Save changes' : 'Save product'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-50 sm:w-auto"
              >
                Cancel
              </button>
            )}
          </div>
          {savedMessage && (
            <p role="status" className="text-sm font-medium break-words text-green-800">
              {savedMessage}
            </p>
          )}
        </form>
      </section>
      ) : (
      <section aria-labelledby="products-heading">
        <h2 id="products-heading" className="mb-3 text-lg font-semibold text-slate-900">
          Your products
        </h2>
        {savedMessage && (
          <p role="status" className="mb-3 text-sm font-medium break-words text-green-800">
            {savedMessage}
          </p>
        )}
        {products.length > 0 && (
          <div className="mb-3">
            <label className={labelClass} htmlFor="product-search">
              Search by name
            </label>
            <div className="flex gap-2">
              <input
                id="product-search"
                className={`${inputClass} min-h-11 min-w-0 flex-1`}
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Example: earbuds"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="min-h-11 shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Clear
                </button>
              )}
            </div>
            {query && (
              <p role="status" className="mt-2 text-sm text-slate-600">
                {visibleProducts.length} of {products.length}{' '}
                {products.length === 1 ? 'product' : 'products'} match.
              </p>
            )}
          </div>
        )}
        {products.length === 0 ? (
          <div className="rounded-2xl border border-sky-100 bg-white p-5 text-center shadow-sm sm:p-6">
            <div
              aria-hidden="true"
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 text-2xl"
            >
              🛡️
            </div>
            <p className="font-semibold text-slate-900">No products yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600">
              Add your first product and Warrantly will work out when its
              warranty ends. It is saved only on this device.
            </p>
            <button
              type="button"
              onClick={() => setScreen('form')}
              className="mt-4 min-h-11 rounded-lg bg-sky-700 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800"
            >
              Add your first product
            </button>
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="rounded-2xl border border-sky-100 bg-white p-5 text-center shadow-sm sm:p-6">
            <p className="font-semibold break-words text-slate-900">
              No product matches "{search.trim()}"
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600">
              Check the spelling, or clear the search to see all your
              products.
            </p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-4 min-h-11 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-800 hover:bg-sky-100"
            >
              Clear search
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {visibleProducts.map((product) => {
              const expiry = expiryDate(
                product.purchaseDate,
                product.warrantyMonths,
              )
              const days = expiry ? remainingDays(expiry, today()) : null
              const status = days !== null ? warrantyStatus(days) : null
              return (
                <li
                  key={product.id}
                  className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 font-semibold break-words text-slate-900">
                      {product.name}
                    </p>
                    {status && (
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass[status]}`}
                      >
                        {statusLabel[status]}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm break-words text-slate-600">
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
                  {deletingId === product.id ? (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <p className="text-sm font-medium text-slate-800">
                        Delete this product?
                      </p>
                      <button
                        type="button"
                        onClick={() => deleteProduct(product)}
                        className="min-h-11 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
                      >
                        Yes, delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(null)}
                        className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                      >
                        Keep it
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => startEdit(product)}
                        className="min-h-11 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-800 hover:bg-sky-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(product.id)}
                        className="min-h-11 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
      )}
    </main>
  )
}
