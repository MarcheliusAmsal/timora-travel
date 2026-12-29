import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { destinations } from '@/data/destinations'
import { trips } from '@/data/trips'

const STORAGE_KEY = 'timora_wishlist_ids'
const DEFAULT_WISHLIST = ['dest-labuan-bajo', 'dest-pulau-padar']

const VALID_WISHLIST_TOKENS = new Set([
  ...destinations.flatMap((item) => [item.id, item.slug].filter(Boolean)),
  ...trips.flatMap((item) => [item.id, item.slug].filter(Boolean)),
])

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === null) return DEFAULT_WISHLIST
      const parsed = JSON.parse(saved)
      if (!Array.isArray(parsed)) return []
      return parsed.filter(
        (item) =>
          typeof item === 'string' &&
          item.trim() !== '' &&
          VALID_WISHLIST_TOKENS.has(item.trim()),
      )
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlistIds))
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [wishlistIds])

  const value = useMemo(() => {
    const toggleWishlist = (id) => {
      setWishlistIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
      )
    }

    const clearWishlist = () => setWishlistIds([])
    const isWishlisted = (id) => wishlistIds.includes(id)

    return {
      wishlistIds,
      wishlistCount: wishlistIds.length,
      isWishlisted,
      toggleWishlist,
      clearWishlist,
    }
  }, [wishlistIds])

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return ctx
}
