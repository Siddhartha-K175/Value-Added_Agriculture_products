import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { listOrders, listProducts, listUsers, upsertProduct } from '../lib/db.js'
import { humanDate, money } from '../lib/format.js'

function Stat({ label, value }) {
  return (
    <div className="card card--soft">
      <div className="muted tiny">{label}</div>
      <div className="h2">{value}</div>
    </div>
  )
}

export function AdminDashboardPage() {
  const [version, setVersion] = useState(0)

  const users = listUsers()
  const products = listProducts()
  const orders = listOrders()

  const pendingProducts = products.filter((p) => p.status === 'pending')
  const approvedProducts = products.filter((p) => p.status === 'approved')

  function approve(p) {
    upsertProduct({ ...p, status: 'approved' })
    setVersion((v) => v + 1)
  }

  return (
    <div className="page" key={version}>
      <div className="pageHead">
        <div className="h2">Admin dashboard</div>
        <div className="muted">
          Approve listings, view users, and monitor orders.
        </div>
      </div>

      <div className="grid grid--4">
        <Stat label="Users" value={users.length} />
        <Stat label="Products approved" value={approvedProducts.length} />
        <Stat label="Pending approval" value={pendingProducts.length} />
        <Stat label="Orders" value={orders.length} />
      </div>

      <div className="grid grid--2">
        <div className="card">
          <div className="row row--between row--gap">
            <div className="h3">Pending products</div>
            <span className="badge badge--neutral">{pendingProducts.length}</span>
          </div>
          <div className="spacer" />
          {pendingProducts.length ? (
            <div className="stack">
              {pendingProducts.map((p) => (
                <div key={p.id} className="card card--soft">
                  <div className="row row--between row--gap row--wrap">
                    <div>
                      <div className="strong">{p.title}</div>
                      <div className="muted tiny">
                        {p.category} · {p.origin} · {money(p.price, p.currency)} /{' '}
                        {p.unit}
                      </div>
                    </div>
                    <button className="btn" onClick={() => approve(p)}>
                      <CheckCircle2 size={16} /> Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="muted">Nothing waiting for approval.</div>
          )}
        </div>

        <div className="card">
          <div className="row row--between row--gap">
            <div className="h3">Recent orders</div>
            <span className="badge badge--neutral">{orders.length}</span>
          </div>
          <div className="spacer" />
          {orders.length ? (
            <div className="stack">
              {orders
                .slice()
                .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
                .slice(0, 8)
                .map((o) => (
                  <div key={o.id} className="card card--soft">
                    <div className="row row--between row--gap row--wrap">
                      <div>
                        <div className="strong">Order {o.id}</div>
                        <div className="muted tiny">{humanDate(o.createdAt)}</div>
                      </div>
                      <div className="row row--gap">
                        <span className="badge badge--neutral">{o.status}</span>
                        <span className="badge badge--neutral">
                          {money(o.subtotal, o.currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="muted">No orders yet.</div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="row row--between row--gap">
          <div className="h3">Users</div>
          <span className="badge badge--neutral">{users.length}</span>
        </div>
        <div className="spacer" />
        {users.length ? (
          <div className="tableWrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td className="muted">{u.email}</td>
                    <td>
                      <span className={`badge badge--${u.role}`}>{u.role}</span>
                    </td>
                    <td className="muted tiny">{humanDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="muted">No users found.</div>
        )}
      </div>
    </div>
  )
}
