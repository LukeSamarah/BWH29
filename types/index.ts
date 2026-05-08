export type User = {
  id: string
  email: string
  isGuest: boolean
}

export type UserRole = 'guest' | 'admin' | null

export type AuthState = {
  isLoggedIn: boolean
  userRole: UserRole
  userEmail?: string
}

export type GuestCode = {
  id: string
  code: string
  email: string | null
  validFrom: Date
  validUntil: Date
  active: boolean
}

export type Attraction = {
  id: string
  title: string
  description: string
  imageUrl: string
  distance?: string
  rating?: number
  published: boolean
}

export type Review = {
  id: string
  guestName: string
  guestEmail: string
  rating: 1 | 2 | 3 | 4 | 5
  text: string
  photos: string[]
  status: 'pending' | 'published' | 'rejected'
  highlighted: boolean
  submittedAt: Date
  adminResponse?: {
    text: string
    respondedAt: Date
    adminName: string
  }
}

export type LocalTip = {
  id: string
  title: string
  category: 'restaurant' | 'shopping' | 'activity'
  description: string
  distance: string
  hours: string
  phone?: string
  website?: string
  address?: string
  published?: boolean
}

export type ReviewStats = {
  total: number
  pending: number
  published: number
  rejected: number
  averageRating: number
}

export type BulkAction = 'publish' | 'reject' | 'delete'

export type ReviewFilter = {
  rating?: 1 | 2 | 3 | 4 | 5 | 'all'
  sortBy: 'newest' | 'highest' | 'lowest'
}

export type RatingDistribution = {
  5: number
  4: number
  3: number
  2: number
  1: number
}

export type PropertySettings = {
  id: string
  guestAccessCode: string
  wifiName: string
  wifiPassword: string
  smartTvCode?: string
  heatingCode?: string
  doorLockCode?: string
  propertyName: string
  propertyAddress: string
  checkInTime: string
  checkOutTime: string
  lastUpdated: Date
}
