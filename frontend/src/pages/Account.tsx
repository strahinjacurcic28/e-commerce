import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'

import Button from '../components/common/Button'
import Input from '../components/common/Input'
import { authApi, authStorage, orderApi } from '../lib/api'

interface UserProfile {
  id: number
  firstName: string
  lastName: string
  email: string
  role: string
}

interface OrderRecord {
  id: number
  orderNumber: string
  status: string
  subtotal: number
  shippingCost: number
  total: number
  paymentMethod: string
  createdAt: string
  city: string
  country: string
}

function Account() {
  const navigate = useNavigate()
  const token = authStorage.getToken()

  const [user, setUser] = useState<UserProfile | null>(null)
  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  })

  useEffect(() => {
    if (!token) {
      return
    }

    const loadAccount = async () => {
      try {
        const [profile, orderList] = await Promise.all([authApi.me(), orderApi.getOrders()])

        setUser(profile.user)
        setOrders(orderList)
        setForm({
          firstName: profile.user.firstName,
          lastName: profile.user.lastName,
          email: profile.user.email,
          password: '',
        })
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load your account.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadAccount()
  }, [token])

  const handleChange = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
    setSuccess('')
  }

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      const payload: { firstName?: string; lastName?: string; email?: string; password?: string } = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
      }

      if (form.password.trim()) {
        payload.password = form.password.trim()
      }

      const result = await authApi.updateProfile(payload)
      setUser(result.user)
      setForm({
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        email: result.user.email,
        password: '',
      })
      setSuccess('Profile updated successfully.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to update your profile.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogout = () => {
    authStorage.clearToken()
    navigate('/login')
  }

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm uppercase tracking-[0.2em] text-gray-500">
        Loading your account...
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-4 border-b border-gray-200 pb-6 dark:border-gray-800">
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-gray-500">Your account</p>
          <h1 className="text-4xl font-medium tracking-tight text-black dark:text-white">
            {user ? `${user.firstName} ${user.lastName}` : 'Account'}
          </h1>
        </div>
        <Button variant="secondary" onClick={handleLogout}>Log out</Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#181818]">
          <h2 className="mb-5 text-xl font-medium text-black dark:text-white">Profile</h2>

          {error ? <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
          {success ? <div className="mb-4 rounded border border-green-200 bg-green-50 p-3 text-sm text-green-700">{success}</div> : null}

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="First name" value={form.firstName} onChange={handleChange('firstName')} />
              <Input label="Last name" value={form.lastName} onChange={handleChange('lastName')} />
            </div>

            <Input label="Email" type="email" value={form.email} onChange={handleChange('email')} />
            <Input label="New password (optional)" type="password" value={form.password} onChange={handleChange('password')} placeholder="Leave blank to keep current password" />

            <Button type="submit" fullWidth disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save changes'}
            </Button>
          </form>
        </section>

        <section className="border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#181818]">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-xl font-medium text-black dark:text-white">Previous orders</h2>
            <Link to="/shop" className="text-xs font-medium uppercase tracking-[0.18em] text-black hover:text-gray-600 dark:text-white dark:hover:text-gray-300">
              Shop more
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="rounded border border-dashed border-gray-300 p-6 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-300">
              No orders yet. Start shopping to create your first order.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-[#1a1a1a]">
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-gray-500">Order #{order.orderNumber}</p>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className="rounded-full border border-gray-300 px-2 py-1 text-[10px] uppercase tracking-[0.15em] text-gray-700 dark:border-gray-600 dark:text-gray-200">
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2 text-sm text-gray-700 dark:text-gray-200 sm:grid-cols-2">
                    <div>
                      <span className="text-gray-500">Total:</span> ${order.total.toFixed(2)}
                    </div>
                    <div>
                      <span className="text-gray-500">Payment:</span> {order.paymentMethod}
                    </div>
                    <div>
                      <span className="text-gray-500">Shipping:</span> {order.city}, {order.country}
                    </div>
                    <div>
                      <span className="text-gray-500">Items:</span> {order.paymentMethod}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Account
