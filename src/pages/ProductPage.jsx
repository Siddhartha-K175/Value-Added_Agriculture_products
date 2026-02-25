import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MessageSquarePlus, Plus } from 'lucide-react'
import { getProduct, getUser, listFeedback, addFeedback } from '../lib/db.js'
import { money, humanDate } from '../lib/format.js'
import { addToCart } from '../lib/cart.js'
import { useSessionUser } from '../app/useSessionUser.js'

export function ProductPage() {
  const { productId } = useParams()
  const user = useSessionUser()
  const product = useMemo(() => getProduct(productId), [productId])

  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [info, setInfo] = useState('')

  const feedback = useMemo(() => {
    return listFeedback()
      .filter((f) => f.productId === productId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }, [productId])

  if (!product) {
    return (
      <div className="card">
        <div className="h2">Product not found</div>
        <div className="muted">It may have been removed.</div>
        <div className="spacer" />
        <Link className="btn btn--ghost" to="/marketplace">
          Back to marketplace
        </Link>
      </div>
    )
  }

  const farmer = getUser(product.farmerId)
  const price = money(product.price, product.currency)

  function submitFeedback(e) {
    e.preventDefault()
    setInfo('')
    if (!user || user.role !== 'buyer') {
      setInfo('Please login as a buyer to leave feedback.')
      return
    }
    addFeedback({
      productId: product.id,
      buyerId: user.id,
      rating: Number(rating),
      text: text.trim(),
    })
    setText('')
    setRating(5)
    setInfo('Thanks! Your feedback was added.')
  }

  return (
    <div className="page">
      <div className="row row--between row--gap row--wrap">
        <div>
          <div className="kicker">{product.category}</div>
          <div className="h1">{product.title}</div>
          <div className="muted">
            {product.origin} · Sold by {farmer?.name || 'Farmer'}
          </div>
        </div>
        <div className="card card--soft right">
          <div className="price price--big">{price}</div>
          <div className="muted tiny">per {product.unit}</div>
          <div className="spacer" />
          <button
            className="btn"
            onClick={() => addToCart(user?.id, product.id, 1)}
            disabled={product.stock <= 0}
          >
            <Plus size={16} /> Add to cart
          </button>
          <div className="muted tiny">Stock: {product.stock}</div>
        </div>
      </div>

      <div className="grid grid--2">
        <div className="card">
          <div className="h3">About</div>
          <div className="spacer" />
          <div className="prose">{product.description}</div>
          {Array.isArray(product.bullets) && product.bullets.length ? (
            <>
              <div className="spacer" />
              <ul className="list">
                {product.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>

        <div className="stack">
          <div className="card">
            <div className="row row--between row--gap">
              <div className="h3">Buyer feedback</div>
              <span className="badge badge--neutral">{feedback.length}</span>
            </div>
            <div className="spacer" />
            {feedback.length ? (
              <div className="stack">
                {feedback.slice(0, 6).map((f) => {
                  const buyer = getUser(f.buyerId)
                  return (
                    <div key={f.id} className="card card--soft">
                      <div className="row row--between row--gap">
                        <div className="row row--gap">
                          <span className="badge badge--buyer">buyer</span>
                          <div className="muted tiny">
                            {buyer?.name || 'Buyer'} · {humanDate(f.createdAt)}
                          </div>
                        </div>
                        <div className="badge badge--neutral">
                          {f.rating}/5
                        </div>
                      </div>
                      {f.text ? <div className="spacer" /> : null}
                      {f.text ? <div>{f.text}</div> : null}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="muted">No feedback yet.</div>
            )}
          </div>

          <div className="card">
            <div className="row row--gap">
              <MessageSquarePlus size={18} />
              <div>
                <div className="h3">Leave feedback</div>
                <div className="muted tiny">
                  You must be logged in as a buyer.
                </div>
              </div>
            </div>
            <div className="spacer" />
            <form className="stack" onSubmit={submitFeedback}>
              <label className="field">
                <span className="field__label">Rating</span>
                <select
                  className="input"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field__label">Comment</span>
                <textarea
                  className="input"
                  rows={4}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="What did you like? What can be improved?"
                />
              </label>
              {info ? <div className="alert">{info}</div> : null}
              <button className="btn btn--ghost">Submit</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

