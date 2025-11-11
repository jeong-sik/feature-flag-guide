/**
 * Approach 1: 사용 예제
 */

import { useFeatureFlag, useFeatureFlagWithOverride } from './useFeatureFlag'

// ============================================================================
// 예제 1: 기본 사용 (Component 분기)
// ============================================================================

export function CheckoutButton() {
  const isNewCheckout = useFeatureFlag('newCheckout')

  return isNewCheckout ? <NewCheckoutButton /> : <OldCheckoutButton />
}

function NewCheckoutButton() {
  return <button className="new-design">결제하기 (NEW)</button>
}

function OldCheckoutButton() {
  return <button className="old-design">결제하기</button>
}

// ============================================================================
// 예제 2: Route 분기
// ============================================================================

export function CheckoutPage() {
  const isNewCheckout = useFeatureFlag('newCheckout')

  if (!isNewCheckout) {
    return <Redirect to="/old-checkout" />
  }

  return <NewCheckoutFlow />
}

function Redirect({ to }: { to: string }) {
  // 실제로는 react-router의 <Redirect>
  return <div>Redirecting to {to}...</div>
}

function NewCheckoutFlow() {
  return <div>New Checkout Flow</div>
}

// ============================================================================
// 예제 3: 조건부 기능
// ============================================================================

export function SearchBar() {
  const isImprovedSearch = useFeatureFlag('improvedSearch')

  const handleSearch = (query: string) => {
    if (isImprovedSearch) {
      // 새로운 검색 로직
      performImprovedSearch(query)
    } else {
      // 기존 검색 로직
      performLegacySearch(query)
    }
  }

  return <input onChange={(e) => handleSearch(e.target.value)} />
}

function performImprovedSearch(query: string) {
  console.log('Improved search:', query)
}

function performLegacySearch(query: string) {
  console.log('Legacy search:', query)
}

// ============================================================================
// 예제 4: 조건부 렌더링
// ============================================================================

export function Dashboard() {
  const isDarkMode = useFeatureFlag('darkMode')
  const hasAnalytics = useFeatureFlag('analytics')

  return (
    <div className={isDarkMode ? 'dark' : 'light'}>
      <Header />
      <Content />
      {hasAnalytics && <AnalyticsScript />}
    </div>
  )
}

function Header() {
  return <header>Header</header>
}

function Content() {
  return <main>Content</main>
}

function AnalyticsScript() {
  return <script src="https://analytics.example.com/script.js" />
}

// ============================================================================
// 예제 5: localStorage Override 사용
// ============================================================================

export function DebugPanel() {
  const isNewCheckout = useFeatureFlagWithOverride('newCheckout')

  return (
    <div className="debug-panel">
      <h3>Debug: Feature Flags</h3>
      <div>
        New Checkout: {isNewCheckout ? '✅ ON' : '❌ OFF'}
      </div>

      {/* 개발자 콘솔에서: */}
      {/* localStorage.setItem('flag_newCheckout', 'true') */}
      <p>
        Tip: Open console and run:
        <code>localStorage.setItem('flag_newCheckout', 'true')</code>
      </p>
    </div>
  )
}

// ============================================================================
// 예제 6: FeatureGate 컴포넌트 (Wrapper Pattern)
// ============================================================================

interface FeatureGateProps {
  flag: Parameters<typeof useFeatureFlag>[0]
  fallback?: React.ReactNode
  children: React.ReactNode
}

export function FeatureGate({ flag, fallback = null, children }: FeatureGateProps) {
  const isEnabled = useFeatureFlag(flag)

  if (!isEnabled) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

// 사용 예제:
export function AppWithGate() {
  return (
    <FeatureGate flag="newCheckout" fallback={<OldCheckout />}>
      <NewCheckout />
    </FeatureGate>
  )
}

function OldCheckout() {
  return <div>Old Checkout</div>
}

function NewCheckout() {
  return <div>New Checkout</div>
}

// ============================================================================
// 예제 7: 조건부 Hook 사용 (주의!)
// ============================================================================

/**
 * ❌ 안티패턴: 조건부로 hook 호출
 */
export function BadExample() {
  const isNewCheckout = useFeatureFlag('newCheckout')

  // ❌ Hook은 항상 같은 순서로 호출되어야 함
  if (isNewCheckout) {
    const data = useSomeHook() // 조건부 hook 호출 금지!
    return <div>{data}</div>
  }

  return <OldComponent />
}

/**
 * ✅ 올바른 패턴: Flag 체크 후 컴포넌트 분리
 */
export function GoodExample() {
  const isNewCheckout = useFeatureFlag('newCheckout')

  return isNewCheckout ? <NewComponent /> : <OldComponent />
}

function NewComponent() {
  const data = useSomeHook() // ✅ 조건 없이 hook 호출
  return <div>{data}</div>
}

function OldComponent() {
  return <div>Old</div>
}

function useSomeHook() {
  return 'data'
}

// ============================================================================
// 예제 8: 점진적 롤아웃 (간단 버전)
// ============================================================================

export function GradualRollout() {
  const userId = 'user-123' // 실제로는 auth에서 가져옴
  const isNewCheckout = useFeatureFlag('newCheckout')

  // 간단한 user-based 활성화
  const isEnabledForUser = isNewCheckout && isUserInRollout(userId, 10) // 10%

  return isEnabledForUser ? <NewFeature /> : <OldFeature />
}

function isUserInRollout(userId: string, percent: number): boolean {
  const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return (hash % 100) < percent
}

function NewFeature() {
  return <div>New Feature</div>
}

function OldFeature() {
  return <div>Old Feature</div>
}
