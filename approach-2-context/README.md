# Approach 2: Context-based Feature Flags

React Context를 활용한 확장 가능한 피처플래그 - **Kidsnote 추천!**

## 📁 구조

```
approach-2-context/
├── FeatureFlagContext.tsx    # Context + Provider
├── useFeatureFlag.ts          # Hook
├── feature-flags.config.ts    # 설정 파일
└── example-usage.tsx          # 사용 예제
```

## 🎯 핵심 아이디어

**Context로 중앙 관리 + 환경별 설정 + Override 지원**

```tsx
// 1. Provider로 앱 감싸기
<FeatureFlagProvider>
  <App />
</FeatureFlagProvider>

// 2. 어디서든 사용
const isEnabled = useFeatureFlag('newCheckout')

// 3. 환경별 자동 설정
// dev에서는 true, prod에서는 false
```

## ✅ 장점

1. **확장 가능**: Approach 1보다 구조화됨
2. **환경별 설정**: dev/staging/prod 각각 다르게
3. **Override 지원**: localStorage + URL params
4. **테스트 쉬움**: Mock Provider로 테스트
5. **중앙 관리**: 한 곳에서 모든 flag 관리
6. **Type-safe**: 여전히 타입 안전

## ❌ 단점

1. **Boilerplate 증가**: Approach 1보다 코드 많음
2. **여전히 정적**: Remote config 없음
3. **Context 오버헤드**: 약간의 성능 오버헤드

## 🎨 주요 기능

### 1. 환경별 설정

```typescript
const config = {
  development: {
    newCheckout: true,
    improvedSearch: true,
  },
  production: {
    newCheckout: false,
    improvedSearch: true,
  },
}
```

### 2. localStorage Override

```javascript
// 개발자 콘솔에서
localStorage.setItem('flag_newCheckout', 'true')

// 또는
window.__featureFlags.enable('newCheckout')
```

### 3. URL Parameter Override

```
https://example.com?flags=newCheckout,improvedSearch
```

### 4. 테스트 지원

```tsx
// Test code
<FeatureFlagProvider overrides={{ newCheckout: true }}>
  <ComponentToTest />
</FeatureFlagProvider>
```

## 📊 언제 사용?

**적합한 경우**: ✅ **← Kidsnote는 여기!**
- ✅ 팀 5-15명
- ✅ Flag 10-20개
- ✅ 환경별 다른 설정 필요
- ✅ 개발자 override 필요
- ✅ 테스트 작성

**부적합한 경우**:
- ❌ Remote config 필수
- ❌ A/B 테스트
- ❌ 실시간 변경 필요
- ❌ User targeting

## 🚀 Migration Path

### From Approach 1

```diff
- import { useFeatureFlag } from './useFeatureFlag'
+ import { useFeatureFlag } from './FeatureFlagContext'

  function App() {
+   return (
+     <FeatureFlagProvider>
        <YourApp />
+     </FeatureFlagProvider>
+   )
  }
```

호환성 유지하면서 점진적 마이그레이션 가능!

### To Approach 3 (나중에)

Provider 안에서만 로직 변경:
- localStorage → API fetch
- 동기 → 비동기
- Hook signature 동일 유지

## 🎓 Best Practices

### 1. Flag 네이밍

```typescript
✅ Good:
- newCheckout
- improvedSearch
- experimentalUI

❌ Bad:
- feature1
- test
- tmp
```

### 2. Flag 생명주기

```
1. 추가: dev에서만 true
2. 테스트: staging에서 true
3. 롤아웃: prod에서 점진적 활성화
4. 안정화: 코드 정리, flag 제거
```

### 3. 정리 주기

```
- 매주: Flag 상태 리뷰
- 매달: 안정화된 flag 제거
- 분기마다: 미사용 flag cleanup
```

## ⚡ 성능

- **번들 크기**: ~2KB (gzipped)
- **런타임**: O(1) Map lookup
- **리렌더링**: Context 변경 시에만

## 🔧 확장 포인트

나중에 필요하면 추가 가능:

1. **Analytics**: Flag 사용 추적
2. **Logging**: Flag 변경 이력
3. **Validation**: Flag 타입 검증
4. **Remote config**: API 연동 (→ Approach 3)

---

**권장 사용**: Kidsnote 같은 중소규모 팀이 **지금 시작**하기 좋은 접근법! 🎸

나중에 규모가 커지면 Approach 3으로 자연스럽게 업그레이드 가능.
