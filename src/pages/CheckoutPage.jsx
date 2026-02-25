import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../app/useCart.js'
import { useSessionUser } from '../app/useSessionUser.js'
import { clearCart } from '../lib/cart.js'
import { createOrder, getProduct, upsertProduct } from '../lib/db.js'
import { money } from '../lib/format.js'

export function CheckoutPage() {
  const user = useSessionUser()
  const cart = useCart()
  const navigate = useNavigate()

  const lines = useMemo(() => {
    return cart.items
      .map((i) => {
        const product = getProduct(i.productId)
        return product ? { ...i, product } : null
      })
      .filter(Boolean)
  }, [cart.items])

  const totals = useMemo(() => {
    return lines.reduce(
      (acc, l) => {
        acc.currency = l.product.currency || acc.currency
        acc.subtotal += l.product.price * l.qty
        return acc
      },
      { subtotal: 0, currency: 'USD' },
    )
  }, [lines])

  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function placeOrder() {
    setError('')
    if (!user) {
      setError('Please login first.')
      return
    }
    if (!lines.length) {
      setError('Your cart is empty.')
      return
    }
    if (!address.trim()) {
      setError('Shipping address is required.')
      return
    }

    const stockIssues = lines.filter((l) => l.qty > l.product.stock)
    if (stockIssues.length) {
      setError('Some items exceed available stock. Please adjust quantities.')
      return
    }

    setBusy(true)
    try {
      for (const l of lines) {
        upsertProduct({ ...l.product, stock: l.product.stock - l.qty })
      }

      const order = createOrder({
        buyerId: user.id,
        items: lines.map((l) => ({
          productId: l.product.id,
          title: l.product.title,
          unitPrice: l.product.price,
          currency: l.product.currency,
          qty: l.qty,
          farmerId: l.product.farmerId,
        })),
        subtotal: totals.subtotal,
        currency: totals.currency,
        shippingAddress: address.trim(),
        notes: notes.trim(),
      })

      clearCart(user.id)
      navigate('/buyer/orders', { replace: true, state: { placed: order.id } })
    } catch (e) {
      setError(e?.message || 'Could not place order.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <div className="pageHead">
        <div className="h2">Checkout</div>
        <div className="muted">Confirm details and place your order.</div>
      </div>

      <div className="grid grid--2">
        <div className="card">
          <div className="h3">Shipping</div>
          <div className="spacer" />
          <label className="field">
            <span className="field__label">Address</span>
            <textarea
              className="input"
              rows={5}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, City, State, Country, Postal code"
            />
          </label>
          <label className="field">
            <span className="field__label">Notes (optional)</span>
            <textarea
              className="input"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preferred carrier, delivery window, etc."
            />
          </label>
          {error ? <div className="alert alert--error">{error}</div> : null}
          <button className="btn btn--wide" onClick={placeOrder} disabled={busy}>
            {busy ? 'Placing…' : 'Place order'}
          </button>
        </div>

        <div className="card card--soft">
          <div className="h3">Order summary</div>
          <div className="spacer" />
          {lines.length ? (
            <div className="stack">
              {lines.map((l) => (
                <div key={l.productId} className="row row--between row--gap">
                  <div>
                    <div className="strong">{l.product.title}</div>
                    <div className="muted tiny">
                      {l.qty} × {money(l.product.price, l.product.currency)}
                    </div>
                  </div>
                  <div className="price">
                    {money(l.product.price * l.qty, l.product.currency)}
                  </div>
                </div>
              ))}
              <div className="divider" />
              <div className="row row--between">
                <span className="muted">Subtotal</span>
                <span className="price">{money(totals.subtotal, totals.currency)}</span>
              </div>
            </div>
          ) : (
            <div className="muted">Your cart is empty.</div>
          )}
        </div>
      </div>
    </div>
  )
}

