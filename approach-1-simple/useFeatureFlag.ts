/**
 * Approach 1: Simple useFeatureFlag Hook
 */

import { FEATURE_FLAGS, FeatureFlagKey } from './feature-flags'

// ============================================================================
// 기본 버전 (최소)
// ============================================================================

/**
 * 가장 간단한 hook - 상수 객체 lookup
 */
export function useFeatureFlag(key: FeatureFlagKey): boolean {
  return FEATURE_FLAGS[key]
}

// ============================================================================
// 개선 버전 1: localStorage Override
// ============================================================================

/**
 * localStorage로 개발자가 override 가능
 *
 * 사용법:
 *   localStorage.setItem('flag_newCheckout', 'true')
 *   localStorage.removeItem('flag_newCheckout')
 */
export function useFeatureFlagWithOverride(key: FeatureFlagKey): boolean {
  // SSR 환경 체크
  if (typeof window === 'undefined') {
    return FEATURE_FLAGS[key]
  }

  const overrideKey = `flag_${key}`
  const override = localStorage.getItem(overrideKey)

  if (override !== null) {
    return override === 'true'
  }

  return FEATURE_FLAGS[key]
}

// ============================================================================
// 개선 버전 2: 디버그 정보 포함
// ============================================================================

interface FeatureFlagDebug {
  enabled: boolean
  source: 'default' | 'override' | 'env'
  key: string
}

/**
 * 디버그 정보 포함 버전
 */
export function useFeatureFlagDebug(key: FeatureFlagKey): FeatureFlagDebug {
  if (typeof window === 'undefined') {
    return {
      enabled: FEATURE_FLAGS[key],
      source: 'default',
      key,
    }
  }

  const overrideKey = `flag_${key}`
  const override = localStorage.getItem(overrideKey)

  if (override !== null) {
    return {
      enabled: override === 'true',
      source: 'override',
      key,
    }
  }

  return {
    enabled: FEATURE_FLAGS[key],
    source: 'default',
    key,
  }
}

// ============================================================================
// 개선 버전 3: Multiple flags 체크
// ============================================================================

/**
 * 여러 flag를 한번에 체크
 *
 * @example
 *   const [checkout, search] = useFeatureFlags(['newCheckout', 'improvedSearch'])
 */
export function useFeatureFlags(keys: FeatureFlagKey[]): boolean[] {
  return keys.map(key => useFeatureFlag(key))
}

/**
 * 모든 flag가 켜져있는지 체크 (AND)
 */
export function useAllFeatureFlags(keys: FeatureFlagKey[]): boolean {
  return keys.every(key => useFeatureFlag(key))
}

/**
 * 하나라도 켜져있는지 체크 (OR)
 */
export function useAnyFeatureFlag(keys: FeatureFlagKey[]): boolean {
  return keys.some(key => useFeatureFlag(key))
}

// ============================================================================
// 유틸리티
// ============================================================================

/**
 * 모든 flag 상태 가져오기 (디버그용)
 */
export function getAllFlags(): Record<FeatureFlagKey, boolean> {
  return { ...FEATURE_FLAGS }
}

/**
 * localStorage override 설정 (개발자 콘솔용)
 */
export function setFlagOverride(key: FeatureFlagKey, value: boolean): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(`flag_${key}`, String(value))
  console.log(`✅ Flag override set: ${key} = ${value}`)
}

/**
 * localStorage override 제거
 */
export function clearFlagOverride(key: FeatureFlagKey): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(`flag_${key}`)
  console.log(`🗑️ Flag override cleared: ${key}`)
}

/**
 * 모든 override 제거
 */
export function clearAllOverrides(): void {
  if (typeof window === 'undefined') return

  const keys = Object.keys(FEATURE_FLAGS) as FeatureFlagKey[]
  keys.forEach(key => {
    localStorage.removeItem(`flag_${key}`)
  })
  console.log('🗑️ All flag overrides cleared')
}

// ============================================================================
// 개발자 도구 (window에 추가)
// ============================================================================

if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).__featureFlags = {
    get: getAllFlags,
    set: setFlagOverride,
    clear: clearFlagOverride,
    clearAll: clearAllOverrides,
  }

  console.log('🎛️ Feature Flags Dev Tools:')
  console.log('  window.__featureFlags.get()')
  console.log('  window.__featureFlags.set("newCheckout", true)')
  console.log('  window.__featureFlags.clear("newCheckout")')
  console.log('  window.__featureFlags.clearAll()')
}
