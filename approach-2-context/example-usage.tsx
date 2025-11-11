/**
 * Approach 2: Context 사용 예제
 *
 * Kidsnote 실전 시나리오 기반
 */

import {
  FeatureFlagProvider,
  useFeatureFlag,
  useAllFlags,
  useAnyFlag,
} from './FeatureFlagContext'

// ============================================================================
// 예제 1: App 전체에 Provider 적용
// ============================================================================

export function App() {
  return (
    <FeatureFlagProvider>
      <Router>
        <Layout>
          <Routes />
        </Layout>
      </Router>
    </FeatureFlagProvider>
  )
}

function Router({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>
}

function Layout({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>
}

function Routes() {
  return <div>Routes</div>
}

// ============================================================================
// 예제 2: Checkout Flow (결제 플로우)
// ============================================================================

export function CheckoutPage() {
  const useNewFlow = useFeatureFlag('newCheckoutFlow')
  const hasRetry = useFeatureFlag('paymentRetry')

  if (!useNewFlow) {
    return <LegacyCheckout />
  }

  return (
    <div className="checkout-container">
      <CheckoutStepper />
      <PaymentForm />
      {hasRetry && <PaymentRetryButton />}
    </div>
  )
}

function LegacyCheckout() {
  return <div>Legacy Checkout</div>
}

function CheckoutStepper() {
  return <div>Checkout Steps</div>
}

function PaymentForm() {
  return <div>Payment Form</div>
}

function PaymentRetryButton() {
  return <button>결제 재시도</button>
}

// ============================================================================
// 예제 3: Search Bar (검색 기능)
// ============================================================================

export function SearchBar() {
  const improvedSearch = useFeatureFlag('improvedSearch')
  const autocomplete = useFeatureFlag('searchAutocomplete')
  const aiRecommendations = useFeatureFlag('aiRecommendations')

  const handleSearch = (query: string) => {
    if (improvedSearch) {
      performEnhancedSearch(query)
    } else {
      performBasicSearch(query)
    }
  }

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="검색..."
        onChange={(e) => handleSearch(e.target.value)}
      />
      {autocomplete && <AutocompleteDropdown />}
      {aiRecommendations && <AIRecommendations />}
    </div>
  )
}

function performEnhancedSearch(query: string) {
  console.log('Enhanced search:', query)
}

function performBasicSearch(query: string) {
  console.log('Basic search:', query)
}

function AutocompleteDropdown() {
  return <div>Autocomplete</div>
}

function AIRecommendations() {
  return <div>AI Recommendations</div>
}

// ============================================================================
// 예제 4: Layout (UI/UX)
// ============================================================================

export function MainLayout({ children }: { children: React.ReactNode }) {
  const darkMode = useFeatureFlag('darkMode')
  const newNav = useFeatureFlag('newNavigation')

  return (
    <div className={darkMode ? 'dark-theme' : 'light-theme'}>
      {newNav ? <NewNavigation /> : <LegacyNavigation />}
      <main>{children}</main>
    </div>
  )
}

function NewNavigation() {
  return <nav>New Navigation</nav>
}

function LegacyNavigation() {
  return <nav>Legacy Navigation</nav>
}

// ============================================================================
// 예제 5: Analytics & Monitoring
// ============================================================================

export function AppWithMonitoring() {
  const analytics = useFeatureFlag('analytics')
  const performance = useFeatureFlag('performanceMonitoring')
  const errorTracking = useFeatureFlag('errorTracking')

  return (
    <FeatureFlagProvider>
      <App />
      {analytics && <AnalyticsScript />}
      {performance && <PerformanceMonitor />}
      {errorTracking && <ErrorBoundary />}
    </FeatureFlagProvider>
  )
}

function AnalyticsScript() {
  return <script src="https://analytics.example.com/script.js" />
}

function PerformanceMonitor() {
  return <div>Performance Monitor</div>
}

function ErrorBoundary() {
  return <div>Error Boundary</div>
}

// ============================================================================
// 예제 6: Multiple Flags (여러 flag 동시 체크)
// ============================================================================

export function AdminDashboard() {
  // 모든 admin 기능이 켜져있어야 함
  const hasFullAccess = useAllFlags(['adminDashboardV2', 'debugMode'])

  // 하나라도 켜져있으면 개발자 메뉴 표시
  const showDevMenu = useAnyFlag(['debugMode', 'experimentalDesign'])

  if (!hasFullAccess) {
    return <div>접근 권한이 없습니다</div>
  }

  return (
    <div>
      <h1>관리자 대시보드</h1>
      {showDevMenu && <DeveloperMenu />}
      <AdminPanel />
    </div>
  )
}

function DeveloperMenu() {
  return <div>Developer Menu</div>
}

function AdminPanel() {
  return <div>Admin Panel</div>
}

// ============================================================================
// 예제 7: Test용 Provider Override
// ============================================================================

export function CheckoutTest() {
  return (
    <FeatureFlagProvider
      overrides={{
        newCheckoutFlow: true,
        paymentRetry: true,
      }}
    >
      <CheckoutPage />
    </FeatureFlagProvider>
  )
}

// ============================================================================
// 예제 8: Environment별 테스트
// ============================================================================

export function StagingTest() {
  return (
    <FeatureFlagProvider environment="staging">
      <App />
    </FeatureFlagProvider>
  )
}

// ============================================================================
// 예제 9: FeatureGate 컴포넌트 (재사용 패턴)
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

// 사용 예시
export function PaymentPage() {
  return (
    <FeatureGate
      flag="improvedPaymentUI"
      fallback={<LegacyPaymentUI />}
    >
      <NewPaymentUI />
    </FeatureGate>
  )
}

function LegacyPaymentUI() {
  return <div>Legacy Payment UI</div>
}

function NewPaymentUI() {
  return <div>New Payment UI</div>
}

// ============================================================================
// 예제 10: Debug Panel (개발자 도구)
// ============================================================================

export function DebugPanel() {
  const newCheckout = useFeatureFlag('newCheckoutFlow')
  const darkMode = useFeatureFlag('darkMode')
  const analytics = useFeatureFlag('analytics')

  return (
    <div className="debug-panel">
      <h3>Feature Flags Debug</h3>
      <table>
        <tbody>
          <tr>
            <td>New Checkout:</td>
            <td>{newCheckout ? '✅' : '❌'}</td>
          </tr>
          <tr>
            <td>Dark Mode:</td>
            <td>{darkMode ? '✅' : '❌'}</td>
          </tr>
          <tr>
            <td>Analytics:</td>
            <td>{analytics ? '✅' : '❌'}</td>
          </tr>
        </tbody>
      </table>

      <div className="dev-tools-hint">
        <p>개발자 콘솔에서 사용:</p>
        <code>window.__featureFlags.list()</code>
        <br />
        <code>window.__featureFlags.enable('newCheckoutFlow')</code>
        <br />
        <code>window.__featureFlags.disable('darkMode')</code>
        <br />
        <code>window.__featureFlags.reset()</code>
      </div>
    </div>
  )
}

// ============================================================================
// 예제 11: URL Parameter Override 사용
// ============================================================================

/**
 * URL: https://kidsnote.com/checkout?flags=newCheckoutFlow,paymentRetry
 *
 * 위 URL로 접속하면 두 flag가 자동으로 켜짐
 * QA/테스트 시 유용
 */
export function CheckoutWithUrlOverride() {
  const newCheckout = useFeatureFlag('newCheckoutFlow')
  const paymentRetry = useFeatureFlag('paymentRetry')

  return (
    <div>
      <p>New Checkout: {newCheckout ? 'ON' : 'OFF'}</p>
      <p>Payment Retry: {paymentRetry ? 'ON' : 'OFF'}</p>
    </div>
  )
}

// ============================================================================
// 예제 12: Kidsnote 실전 - 점진적 롤아웃
// ============================================================================

/**
 * Kidsnote 실제 시나리오:
 * 1. dev에서 개발 (newCheckoutFlow: true)
 * 2. staging에서 QA (newCheckoutFlow: true)
 * 3. prod에서 10% 롤아웃 (localStorage로 특정 유저만)
 * 4. 안정화 후 100% 활성화
 */
export function GradualRolloutExample() {
  const newCheckout = useFeatureFlag('newCheckoutFlow')

  return (
    <div>
      {newCheckout ? (
        <div>
          <h2>새로운 결제 플로우</h2>
          <p>개선된 UX를 경험해보세요!</p>
        </div>
      ) : (
        <div>
          <h2>기존 결제</h2>
        </div>
      )}
    </div>
  )
}
