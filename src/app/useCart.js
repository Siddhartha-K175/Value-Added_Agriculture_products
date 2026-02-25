import { useEffect, useState } from 'react'
import { getCart } from '../lib/cart.js'
import { useSessionUser } from './useSessionUser.js'

export function useCart() {
  const user = useSessionUser()
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const onCart = () => setTick((t) => t + 1)
    window.addEventListener('fsad:cart', onCart)
    return () => window.removeEventListener('fsad:cart', onCart)
  }, [])

  return tick >= 0 ? getCart(user?.id) : { items: [] }
}

