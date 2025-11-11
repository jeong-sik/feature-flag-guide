# Approach 3: Remote Config Provider

Remote API 기반 피처플래그 - 런타임 변경 가능

## 📁 구조

```
approach-3-remote/
├── FeatureFlagProvider.tsx    # Provider + API 연동
├── useFeatureFlag.ts           # Hooks
├── api.ts                      # API 클라이언트
└── example-usage.tsx           # 사용 예제
```

## 🎯 핵심 아이디어

**Remote API + Caching + Fallback**

```tsx
// 1. API에서 flag 가져오기
const flags = await fetchFeatureFlags()

// 2. 캐싱 + 주기적 갱신
useEffect(() => {
  const interval = setInterval(refetch, 60000) // 1분마다
}, [])

// 3. 로딩 중에도 동작 (fallback)
const isEnabled = useFeatureFlag('newCheckout') // 즉시 반환
```

## ✅ 장점

1. **런타임 변경**: 배포 없이 flag 변경
2. **사용자 targeting**: A/B 테스트 가능
3. **점진적 롤아웃**: 10% → 50% → 100%
4. **중앙 관리**: 웹 대시보드로 관리
5. **팀 협업**: 개발자 외 PM/디자이너도 사용

## ❌ 단점

1. **복잡도 증가**: API, 캐싱, 에러 처리
2. **네트워크 의존**: API 장애 시 fallback 필요
3. **인프라 비용**: 백엔드 서버 필요
4. **Latency**: 초기 로딩 시간

## 🎨 주요 기능

### 1. Remote API 연동

```typescript
interface FeatureFlagResponse {
  flags: Record<string, boolean>
  userId?: string
  rolloutPercent?: Record<string, number>
}

async function fetchFeatureFlags(userId?: string): Promise<FeatureFlags> {
  const response = await fetch(`/api/feature-flags?userId=${userId}`)
  return response.json()
}
```

### 2. Optimistic Loading

```tsx
function FeatureFlagProvider() {
  const [flags, setFlags] = useState(getFromCache()) // 캐시부터 로드

  useEffect(() => {
    fetchFeatureFlags().then(setFlags) // 백그라운드 갱신
  }, [])
}
```

### 3. 실시간 갱신

```typescript
// WebSocket 또는 Polling
useEffect(() => {
  const ws = new WebSocket('ws://api/feature-flags')
  ws.onmessage = (event) => {
    setFlags(JSON.parse(event.data))
  }
}, [])
```

### 4. A/B 테스트

```typescript
interface ABTest {
  name: string
  variants: {
    control: number  // 50%
    treatment: number // 50%
  }
}

function assignVariant(userId: string, test: ABTest): 'control' | 'treatment' {
  const hash = hashUserId(userId)
  return hash % 100 < test.variants.control ? 'control' : 'treatment'
}
```

## 📊 언제 사용?

**적합한 경우**:
- ✅ 팀 20명 이상
- ✅ A/B 테스트 필요
- ✅ 런타임 변경 필수
- ✅ 사용자별 targeting
- ✅ 점진적 롤아웃

**부적합한 경우**:
- ❌ 팀 5명 이하
- ❌ 간단한 on/off만
- ❌ 백엔드 리소스 없음
- ❌ 네트워크 신뢰도 낮음

## 🚀 Migration Path

### From Approach 2 (Context)

```diff
  // Provider만 교체, Hook은 그대로!
  <FeatureFlagProvider>
+   {/* API 연동 추가 */}
    <App />
  </FeatureFlagProvider>
```

Hook signature 동일 유지 → 기존 코드 변경 불필요

## 🔧 인프라

### Backend API 예시

```typescript
// GET /api/feature-flags?userId=xxx
{
  "flags": {
    "newCheckout": true,
    "darkMode": false
  },
  "userId": "user-123",
  "rolloutPercent": {
    "newCheckout": 10  // 10%만 활성화
  }
}
```

### 캐싱 전략

```
1. Memory cache (React state)
2. localStorage (영구 캐시)
3. API (최종 source of truth)

로딩 순서:
Memory → localStorage → API
```

## ⚡ 성능

- **Initial load**: ~100ms (캐시 사용 시 0ms)
- **Refetch**: 백그라운드, 사용자 영향 없음
- **Bundle 크기**: ~5KB (gzipped)

## 🎓 Best Practices

### 1. Fallback 전략

```typescript
const DEFAULT_FLAGS = {
  newCheckout: false, // 안전한 기본값
}

function useFeatureFlag(key: string): boolean {
  const flags = useContext(FeatureFlagContext)
  return flags?.[key] ?? DEFAULT_FLAGS[key] ?? false
}
```

### 2. 에러 처리

```typescript
try {
  const flags = await fetchFeatureFlags()
  setFlags(flags)
} catch (error) {
  // 캐시 사용 또는 기본값
  console.error('Failed to fetch flags:', error)
  setFlags(getFromCache() || DEFAULT_FLAGS)
}
```

### 3. 점진적 롤아웃

```
Day 1: 1% (내부 테스트)
Day 3: 10% (Early adopters)
Week 2: 50% (Half users)
Week 4: 100% (Everyone)
```

## 🔌 Remote Config 서비스

### Self-hosted
- [Unleash](https://www.getunleash.io/) - 오픈소스, 강력함
- [Flagsmith](https://flagsmith.com/) - 오픈소스, UI 좋음

### SaaS
- [LaunchDarkly](https://launchdarkly.com/) - 엔터프라이즈급
- [Split.io](https://www.split.io/) - A/B 테스트 특화
- [PostHog](https://posthog.com/) - Feature flags + Analytics

### DIY
- 직접 구축 (간단한 REST API + DB)

---

**권장 사용**: 중대형 팀(20명+)이 **런타임 변경**과 **A/B 테스트** 필요할 때

Kidsnote는 현재 팀 규모(6명)에 **Approach 2 (Context)** 추천. 나중에 확장 시 고려! 🎸
