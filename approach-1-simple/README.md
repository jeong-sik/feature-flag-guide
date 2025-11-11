# Approach 1: Simple Feature Flags

가장 간단한 피처플래그 구현 - 5분이면 완성!

## 📁 구조

```
approach-1-simple/
├── feature-flags.ts       # Flag 정의
├── useFeatureFlag.ts      # Hook
└── example-usage.tsx      # 사용 예제
```

## 🎯 핵심 아이디어

**상수 객체 + Type-safe Hook**

```typescript
// 1. Flag 정의 (단일 파일)
const FLAGS = {
  newCheckout: false,
  improvedSearch: true,
} as const

// 2. Hook (1줄)
export const useFeatureFlag = (key: keyof typeof FLAGS) => FLAGS[key]

// 3. 사용
const isEnabled = useFeatureFlag('newCheckout')
```

## ✅ 장점

1. **초간단**: 파일 2개, 코드 10줄
2. **Type-safe**: `useFeatureFlag('typo')` → 컴파일 에러
3. **Zero dependency**: React만 있으면 됨
4. **성능**: 객체 lookup, O(1)

## ❌ 단점

1. **정적**: 런타임에 변경 불가
2. **환경 구분 어려움**: dev/prod 같은 값
3. **Override 불가**: 개발자가 로컬에서 못 바꿈
4. **확장성 제한**: Flag 많아지면 관리 힘듦

## 🔧 개선 버전

### 환경변수 지원

```typescript
const FLAGS = {
  newCheckout: process.env.NEXT_PUBLIC_FLAG_NEW_CHECKOUT === 'true',
  improvedSearch: process.env.NEXT_PUBLIC_FLAG_IMPROVED_SEARCH === 'true',
} as const
```

**`.env.local`**:
```bash
NEXT_PUBLIC_FLAG_NEW_CHECKOUT=true
NEXT_PUBLIC_FLAG_IMPROVED_SEARCH=false
```

### localStorage Override

```typescript
export const useFeatureFlag = (key: keyof typeof FLAGS) => {
  const override = localStorage.getItem(`flag_${key}`)
  if (override !== null) return override === 'true'
  return FLAGS[key]
}

// 개발자 콘솔에서:
// localStorage.setItem('flag_newCheckout', 'true')
```

## 📊 언제 사용?

**적합한 경우**:
- ✅ 팀 5명 이하
- ✅ Flag 5개 이하
- ✅ 빠른 프로토타이핑
- ✅ 간단한 on/off 토글

**부적합한 경우**:
- ❌ 환경별 다른 설정
- ❌ 사용자별 targeting
- ❌ A/B 테스트
- ❌ 런타임 변경 필요

## 🚀 실전 예제

```tsx
// Button.tsx
export function Button() {
  const useNewDesign = useFeatureFlag('newCheckout')

  return useNewDesign ? <NewButton /> : <OldButton />
}

// Page.tsx
export function CheckoutPage() {
  const isEnabled = useFeatureFlag('newCheckout')

  if (!isEnabled) {
    return <Redirect to="/old-checkout" />
  }

  return <NewCheckoutFlow />
}
```

## ⚡ 성능

- **번들 크기**: ~0.5KB
- **런타임**: O(1)
- **리렌더링**: 없음 (상수)

## 🎓 배울 점

이 접근법은 **YAGNI**(You Aren't Gonna Need It) 원칙의 좋은 예시입니다:
- 복잡한 기능 추가하기 전에
- 실제로 필요한지 확인
- 간단하게 시작해서 필요시 확장

---

**다음 단계**: Flag가 10개 넘어가면 [Approach 2: Context](../approach-2-context/README.md)로 업그레이드
