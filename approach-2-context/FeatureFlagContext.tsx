/**
 * Approach 2: Context-based Feature Flags
 *
 * Kidsnote 추천 접근법 - 중앙 관리 + 환경별 설정 + Override 지원
 */

import React, { createContext, useContext, useMemo, ReactNode } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface FeatureFlags {
  // Checkout & Payment
  newCheckoutFlow: boolean
  improvedPaymentUI: boolean
  paymentRetry: boolean

  // Search & Discovery
  improvedSearch: boolean
  searchAutocomplete: boolean
  aiRecommendations: boolean

  // UI/UX
  darkMode: boolean
  newNavigation: boolean
  experimentalDesign: boolean

  // Analytics & Monitoring
  analytics: boolean
  performanceMonitoring: boolean
  errorTracking: boolean

  // Admin & Internal
  adminDashboardV2: boolean
  debugMode: boolean
}

export type FeatureFlagKey = keyof FeatureFlags

type Environment = 'development' | 'staging' | 'production'

interface FeatureFlagContextValue {
  flags: FeatureFlags
  isEnabled: (key: FeatureFlagKey) => boolean
  getAll: () => FeatureFlags
}

// ============================================================================
// Configuration
// ============================================================================

function getEnvironment(): Environment {
  const env = process.env.NODE_ENV

  if (env === 'production' || env === 'staging' || env === 'development') {
    return env
  }

  return 'development'
}

const ENVIRONMENT: Environment = getEnvironment()
const STORAGE_KEY_PREFIX = 'feature_flag_'

/**
 * 환경별 Feature Flag 기본값
 */
const FLAGS_BY_ENVIRONMENT: Record<Environment, FeatureFlags> = {
  development: {
    // Checkout & Payment
    newCheckoutFlow: true,
    improvedPaymentUI: true,
    paymentRetry: true,

    // Search & Discovery
    improvedSearch: true,
    searchAutocomplete: true,
    aiRecommendations: true,

    // UI/UX
    darkMode: true,
    newNavigation: true,
    experimentalDesign: true,

    // Analytics & Monitoring
    analytics: false,
    performanceMonitoring: false,
    errorTracking: true,

    // Admin & Internal
    adminDashboardV2: true,
    debugMode: true,
  },
  staging: {
    // Checkout & Payment
    newCheckoutFlow: true,
    improvedPaymentUI: true,
    paymentRetry: false,

    // Search & Discovery
    improvedSearch: true,
    searchAutocomplete: true,
    aiRecommendations: false,

    // UI/UX
    darkMode: false,
    newNavigation: true,
    experimentalDesign: true,

    // Analytics & Monitoring
    analytics: true,
    performanceMonitoring: true,
    errorTracking: true,

    // Admin & Internal
    adminDashboardV2: true,
    debugMode: true,
  },
  production: {
    // Checkout & Payment
    newCheckoutFlow: false,
    improvedPaymentUI: true,
    paymentRetry: false,

    // Search & Discovery
    improvedSearch: true,
    searchAutocomplete: true,
    aiRecommendations: false,

    // UI/UX
    darkMode: false,
    newNavigation: false,
    experimentalDesign: false,

    // Analytics & Monitoring
    analytics: true,
    performanceMonitoring: true,
    errorTracking: true,

    // Admin & Internal
    adminDashboardV2: false,
    debugMode: false,
  },
}

// ============================================================================
// Context
// ============================================================================

const FeatureFlagContext = createContext<FeatureFlagContextValue | undefined>(undefined)

// ============================================================================
// Override Resolution (Total Functions)
// ============================================================================

interface StorageResult {
  hasOverride: boolean
  value: boolean
}

/**
 * localStorage에서 override 값 가져오기 (Total Function)
 */
function getStorageOverride(key: FeatureFlagKey): StorageResult {
  if (typeof window === 'undefined') {
    return { hasOverride: false, value: false }
  }

  const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${key}`)

  if (stored === null) {
    return { hasOverride: false, value: false }
  }

  return {
    hasOverride: true,
    value: stored === 'true',
  }
}

/**
 * URL parameter에서 override 값 가져오기 (Total Function)
 */
function getUrlOverride(key: FeatureFlagKey): StorageResult {
  if (typeof window === 'undefined') {
    return { hasOverride: false, value: false }
  }

  const params = new URLSearchParams(window.location.search)
  const flagsParam = params.get('flags')

  if (!flagsParam) {
    return { hasOverride: false, value: false }
  }

  const enabledFlags = flagsParam.split(',').map(f => f.trim())

  return {
    hasOverride: enabledFlags.includes(key),
    value: true,
  }
}

/**
 * Flag 값 결정 (우선순위: URL > localStorage > 환경별 기본값)
 */
function resolveFlagValue(
  key: FeatureFlagKey,
  envValue: boolean,
  testOverride?: boolean
): boolean {
  // Test override (highest priority)
  if (testOverride !== undefined) {
    return testOverride
  }

  // URL parameter override
  const urlResult = getUrlOverride(key)
  if (urlResult.hasOverride) {
    return urlResult.value
  }

  // localStorage override
  const storageResult = getStorageOverride(key)
  if (storageResult.hasOverride) {
    return storageResult.value
  }

  // Environment default
  return envValue
}

// ============================================================================
// Provider
// ============================================================================

interface FeatureFlagProviderProps {
  children: ReactNode
  overrides?: Partial<FeatureFlags>
  environment?: Environment
}

export function FeatureFlagProvider({
  children,
  overrides = {},
  environment = ENVIRONMENT,
}: FeatureFlagProviderProps) {
  const flags = useMemo(() => {
    const envFlags = FLAGS_BY_ENVIRONMENT[environment]

    return {
      newCheckoutFlow: resolveFlagValue('newCheckoutFlow', envFlags.newCheckoutFlow, overrides.newCheckoutFlow),
      improvedPaymentUI: resolveFlagValue('improvedPaymentUI', envFlags.improvedPaymentUI, overrides.improvedPaymentUI),
      paymentRetry: resolveFlagValue('paymentRetry', envFlags.paymentRetry, overrides.paymentRetry),
      improvedSearch: resolveFlagValue('improvedSearch', envFlags.improvedSearch, overrides.improvedSearch),
      searchAutocomplete: resolveFlagValue('searchAutocomplete', envFlags.searchAutocomplete, overrides.searchAutocomplete),
      aiRecommendations: resolveFlagValue('aiRecommendations', envFlags.aiRecommendations, overrides.aiRecommendations),
      darkMode: resolveFlagValue('darkMode', envFlags.darkMode, overrides.darkMode),
      newNavigation: resolveFlagValue('newNavigation', envFlags.newNavigation, overrides.newNavigation),
      experimentalDesign: resolveFlagValue('experimentalDesign', envFlags.experimentalDesign, overrides.experimentalDesign),
      analytics: resolveFlagValue('analytics', envFlags.analytics, overrides.analytics),
      performanceMonitoring: resolveFlagValue('performanceMonitoring', envFlags.performanceMonitoring, overrides.performanceMonitoring),
      errorTracking: resolveFlagValue('errorTracking', envFlags.errorTracking, overrides.errorTracking),
      adminDashboardV2: resolveFlagValue('adminDashboardV2', envFlags.adminDashboardV2, overrides.adminDashboardV2),
      debugMode: resolveFlagValue('debugMode', envFlags.debugMode, overrides.debugMode),
    }
  }, [environment, overrides])

  const value: FeatureFlagContextValue = useMemo(
    () => ({
      flags,
      isEnabled: (key: FeatureFlagKey) => flags[key],
      getAll: () => ({ ...flags }),
    }),
    [flags]
  )

  return (
    <FeatureFlagContext.Provider value={value}>
      {children}
    </FeatureFlagContext.Provider>
  )
}

// ============================================================================
// Hooks
// ============================================================================

/**
 * Feature Flag를 체크하는 Hook
 *
 * @example
 *   const isNewCheckout = useFeatureFlag('newCheckoutFlow')
 */
export function useFeatureFlag(key: FeatureFlagKey): boolean {
  const context = useContext(FeatureFlagContext)

  if (context === undefined) {
    throw new Error('useFeatureFlag must be used within FeatureFlagProvider')
  }

  return context.isEnabled(key)
}

/**
 * 모든 Feature Flag 가져오기
 */
export function useAllFeatureFlags(): FeatureFlags {
  const context = useContext(FeatureFlagContext)

  if (context === undefined) {
    throw new Error('useAllFeatureFlags must be used within FeatureFlagProvider')
  }

  return context.getAll()
}

/**
 * 여러 Feature Flag 동시 체크 (AND)
 */
export function useAllFlags(keys: FeatureFlagKey[]): boolean {
  const context = useContext(FeatureFlagContext)

  if (context === undefined) {
    throw new Error('useAllFlags must be used within FeatureFlagProvider')
  }

  return keys.every(key => context.isEnabled(key))
}

/**
 * 여러 Feature Flag 동시 체크 (OR)
 */
export function useAnyFlag(keys: FeatureFlagKey[]): boolean {
  const context = useContext(FeatureFlagContext)

  if (context === undefined) {
    throw new Error('useAnyFlag must be used within FeatureFlagProvider')
  }

  return keys.some(key => context.isEnabled(key))
}

// ============================================================================
// Dev Tools (Development only)
// ============================================================================

interface DevTools {
  list: () => Record<string, boolean>
  enable: (key: string) => void
  disable: (key: string) => void
  reset: () => void
}

declare global {
  interface Window {
    __featureFlags: DevTools
  }
}

if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  const getAllFlagKeys = (): FeatureFlagKey[] => [
    'newCheckoutFlow',
    'improvedPaymentUI',
    'paymentRetry',
    'improvedSearch',
    'searchAutocomplete',
    'aiRecommendations',
    'darkMode',
    'newNavigation',
    'experimentalDesign',
    'analytics',
    'performanceMonitoring',
    'errorTracking',
    'adminDashboardV2',
    'debugMode',
  ]

  const devTools: DevTools = {
    list: () => {
      const flags: Record<string, boolean> = {}
      const keys = getAllFlagKeys()

      for (const key of keys) {
        const result = getStorageOverride(key)
        flags[key] = result.hasOverride
          ? result.value
          : FLAGS_BY_ENVIRONMENT.development[key]
      }

      return flags
    },

    enable: (key: string) => {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${key}`, 'true')
      console.log(`✅ Feature flag enabled: ${key}`)
    },

    disable: (key: string) => {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${key}`, 'false')
      console.log(`❌ Feature flag disabled: ${key}`)
    },

    reset: () => {
      const keys = getAllFlagKeys()

      for (const key of keys) {
        localStorage.removeItem(`${STORAGE_KEY_PREFIX}${key}`)
      }

      console.log('🔄 All feature flag overrides cleared')
    },
  }

  window.__featureFlags = devTools

  console.log('🎛️ Feature Flags Dev Tools:')
  console.log('  window.__featureFlags.list()')
  console.log('  window.__featureFlags.enable("newCheckoutFlow")')
  console.log('  window.__featureFlags.disable("newCheckoutFlow")')
  console.log('  window.__featureFlags.reset()')
}
