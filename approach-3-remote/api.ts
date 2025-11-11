/**
 * Approach 3: Feature Flag API 클라이언트
 */

// ============================================================================
// Types
// ============================================================================

export interface FeatureFlags {
  newCheckoutFlow: boolean
  improvedPaymentUI: boolean
  paymentRetry: boolean
  improvedSearch: boolean
  searchAutocomplete: boolean
  aiRecommendations: boolean
  darkMode: boolean
  newNavigation: boolean
  experimentalDesign: boolean
  analytics: boolean
  performanceMonitoring: boolean
  errorTracking: boolean
  adminDashboardV2: boolean
  debugMode: boolean
}

export type FeatureFlagKey = keyof FeatureFlags

interface FeatureFlagResponse {
  flags: FeatureFlags
  userId?: string
  rolloutPercent?: Partial<Record<FeatureFlagKey, number>>
  timestamp: number
}

interface FetchOptions {
  userId?: string
  timeout?: number
}

// ============================================================================
// Configuration
// ============================================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_FEATURE_FLAG_API || '/api/feature-flags'
const DEFAULT_TIMEOUT = 5000 // 5초
const CACHE_KEY = 'feature_flags_cache'
const CACHE_TTL = 60 * 1000 // 1분

// ============================================================================
// Default Flags (Fallback)
// ============================================================================

const DEFAULT_FLAGS: FeatureFlags = {
  newCheckoutFlow: false,
  improvedPaymentUI: false,
  paymentRetry: false,
  improvedSearch: false,
  searchAutocomplete: false,
  aiRecommendations: false,
  darkMode: false,
  newNavigation: false,
  experimentalDesign: false,
  analytics: true,
  performanceMonitoring: true,
  errorTracking: true,
  adminDashboardV2: false,
  debugMode: false,
}

// ============================================================================
// Cache Management
// ============================================================================

function getCachedFlags(): FeatureFlagResponse | undefined {
  if (typeof window === 'undefined') return undefined

  try {
    const cached = localStorage.getItem(CACHE_KEY)
    if (!cached) return undefined

    const parsed = JSON.parse(cached) as FeatureFlagResponse
    const now = Date.now()

    // TTL 체크
    if (now - parsed.timestamp > CACHE_TTL) {
      return undefined
    }

    return parsed
  } catch {
    return undefined
  }
}

function setCachedFlags(response: FeatureFlagResponse): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(response))
  } catch (error) {
    console.warn('Failed to cache feature flags:', error)
  }
}

function clearCachedFlags(): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.removeItem(CACHE_KEY)
  } catch (error) {
    console.warn('Failed to clear cached flags:', error)
  }
}

// ============================================================================
// API Client
// ============================================================================

/**
 * Feature Flags API에서 flags 가져오기
 */
export async function fetchFeatureFlags(
  options: FetchOptions = {}
): Promise<FeatureFlagResponse> {
  const { userId, timeout = DEFAULT_TIMEOUT } = options

  // URL 생성
  const url = new URL(API_BASE_URL, window.location.origin)
  if (userId) {
    url.searchParams.set('userId', userId)
  }

  try {
    // Timeout 설정
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json() as FeatureFlagResponse

    // 캐싱
    setCachedFlags(data)

    return data
  } catch (error) {
    console.error('Failed to fetch feature flags:', error)

    // Fallback: 캐시 사용
    const cached = getCachedFlags()
    if (cached) {
      console.log('Using cached feature flags')
      return cached
    }

    // Final fallback: 기본값
    console.log('Using default feature flags')
    return {
      flags: DEFAULT_FLAGS,
      timestamp: Date.now(),
    }
  }
}

/**
 * Feature Flag를 강제로 설정 (개발/테스트용)
 */
export async function setFeatureFlag(
  key: FeatureFlagKey,
  value: boolean,
  userId?: string
): Promise<void> {
  const url = new URL(`${API_BASE_URL}/set`, window.location.origin)

  try {
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        key,
        value,
        userId,
      }),
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    // 캐시 무효화
    clearCachedFlags()
  } catch (error) {
    console.error('Failed to set feature flag:', error)
    throw error
  }
}

/**
 * 모든 flags 리프레시
 */
export async function refreshFeatureFlags(userId?: string): Promise<FeatureFlags> {
  clearCachedFlags()
  const response = await fetchFeatureFlags({ userId })
  return response.flags
}

// ============================================================================
// Rollout Logic
// ============================================================================

/**
 * 사용자 ID 기반 해시
 */
function hashUserId(userId: string): number {
  let hash = 0
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash)
}

/**
 * Rollout percent 기반 flag 결정
 */
export function isRolledOut(
  userId: string,
  rolloutPercent: number
): boolean {
  if (rolloutPercent <= 0) return false
  if (rolloutPercent >= 100) return true

  const hash = hashUserId(userId)
  return (hash % 100) < rolloutPercent
}

/**
 * Rollout 정보를 고려한 최종 flag 값
 */
export function resolveFlagValue(
  baseValue: boolean,
  userId: string | undefined,
  rolloutPercent: number | undefined
): boolean {
  // Rollout이 없으면 기본값 사용
  if (rolloutPercent === undefined || !userId) {
    return baseValue
  }

  // Rollout 체크
  return isRolledOut(userId, rolloutPercent)
}

// ============================================================================
// Dev Tools
// ============================================================================

if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  interface DevTools {
    refresh: () => Promise<FeatureFlags>
    clearCache: () => void
    getCache: () => FeatureFlagResponse | undefined
    setFlag: (key: FeatureFlagKey, value: boolean) => Promise<void>
  }

  const devTools: DevTools = {
    refresh: () => refreshFeatureFlags(),
    clearCache: clearCachedFlags,
    getCache: getCachedFlags,
    setFlag: (key, value) => setFeatureFlag(key, value),
  }

  declare global {
    interface Window {
      __featureFlagsAPI: DevTools
    }
  }

  window.__featureFlagsAPI = devTools

  console.log('🌐 Feature Flags API Dev Tools:')
  console.log('  window.__featureFlagsAPI.refresh()')
  console.log('  window.__featureFlagsAPI.clearCache()')
  console.log('  window.__featureFlagsAPI.getCache()')
  console.log('  window.__featureFlagsAPI.setFlag("newCheckoutFlow", true)')
}
