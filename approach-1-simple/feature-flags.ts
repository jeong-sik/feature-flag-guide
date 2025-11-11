/**
 * Approach 1: Simple Feature Flags
 *
 * 가장 간단한 구현 - 상수 객체로 관리
 */

// ============================================================================
// 기본 버전 (최소)
// ============================================================================

export const FEATURE_FLAGS = {
  newCheckout: false,
  improvedSearch: true,
  darkMode: false,
  experimentalUI: false,
  analytics: true,
} as const

export type FeatureFlagKey = keyof typeof FEATURE_FLAGS

// ============================================================================
// 개선 버전 1: 환경변수 지원
// ============================================================================

function getEnvFlag(key: string, defaultValue: boolean): boolean {
  const envKey = `NEXT_PUBLIC_FLAG_${key.toUpperCase()}`
  const envValue = process.env[envKey]

  if (envValue === undefined) return defaultValue
  return envValue === 'true'
}

export const FEATURE_FLAGS_WITH_ENV = {
  newCheckout: getEnvFlag('newCheckout', false),
  improvedSearch: getEnvFlag('improvedSearch', true),
  darkMode: getEnvFlag('darkMode', false),
  experimentalUI: getEnvFlag('experimentalUI', false),
  analytics: getEnvFlag('analytics', true),
} as const

// ============================================================================
// 개선 버전 2: 메타데이터 포함
// ============================================================================

export const FEATURE_FLAGS_WITH_META = {
  newCheckout: {
    enabled: false,
    description: '새로운 결제 플로우',
    owner: 'payment-team',
    createdAt: '2025-01-15',
  },
  improvedSearch: {
    enabled: true,
    description: '검색 성능 개선',
    owner: 'search-team',
    createdAt: '2025-01-10',
  },
  darkMode: {
    enabled: false,
    description: '다크모드 UI',
    owner: 'design-team',
    createdAt: '2025-01-20',
  },
} as const

export type FeatureFlagWithMeta = typeof FEATURE_FLAGS_WITH_META[keyof typeof FEATURE_FLAGS_WITH_META]

// ============================================================================
// 개선 버전 3: 환경별 설정
// ============================================================================

const ENV = process.env.NODE_ENV || 'development'

const FLAGS_BY_ENV = {
  development: {
    newCheckout: true,    // dev에서는 켜기
    improvedSearch: true,
    darkMode: true,
    experimentalUI: true,  // dev에서만 실험
    analytics: false,      // dev에서는 끄기
  },
  staging: {
    newCheckout: true,
    improvedSearch: true,
    darkMode: false,
    experimentalUI: true,
    analytics: true,
  },
  production: {
    newCheckout: false,    // prod는 보수적
    improvedSearch: true,
    darkMode: false,
    experimentalUI: false,
    analytics: true,
  },
} as const

export const FEATURE_FLAGS_BY_ENV = FLAGS_BY_ENV[ENV as keyof typeof FLAGS_BY_ENV] || FLAGS_BY_ENV.development

// ============================================================================
// 개선 버전 4: 롤아웃 비율 (간단 버전)
// ============================================================================

export const FEATURE_FLAGS_WITH_ROLLOUT = {
  newCheckout: {
    enabled: false,
    rolloutPercent: 0,    // 0% → 10% → 50% → 100%
  },
  improvedSearch: {
    enabled: true,
    rolloutPercent: 100,
  },
  darkMode: {
    enabled: false,
    rolloutPercent: 10,   // 10%만 활성화
  },
} as const

/**
 * 사용자 ID 기반 간단한 롤아웃
 */
export function isRolledOut(userId: string, rolloutPercent: number): boolean {
  if (rolloutPercent === 0) return false
  if (rolloutPercent === 100) return true

  // 간단한 해시 기반 (실제로는 더 정교한 로직 필요)
  const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return (hash % 100) < rolloutPercent
}
