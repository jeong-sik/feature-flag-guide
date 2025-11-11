# Feature Flag 접근법 비교 - Kidsnote 가이드

3가지 접근법 상세 비교 및 선택 가이드

## 📊 Quick Comparison

| 특징 | Approach 1 (Simple) | Approach 2 (Context) ⭐ | Approach 3 (Remote) |
|------|---------------------|------------------------|---------------------|
| **구현 시간** | 5분 | 30분 | 2-3시간 |
| **코드 복잡도** | ⭐ 매우 낮음 | ⭐⭐ 낮음 | ⭐⭐⭐⭐ 높음 |
| **유지보수** | 쉬움 | 쉬움 | 보통 |
| **환경별 설정** | ❌ | ✅ | ✅ |
| **런타임 변경** | ❌ | ❌ | ✅ |
| **Override 지원** | localStorage만 | localStorage + URL | API + Override |
| **A/B 테스트** | ❌ | ❌ | ✅ |
| **점진적 롤아웃** | 수동 | 수동 | ✅ 자동 |
| **팀 규모** | 1-5명 | 5-15명 | 20명+ |
| **Flag 개수** | ~5개 | 10-20개 | 제한 없음 |
| **인프라 필요** | 없음 | 없음 | 백엔드 API |
| **번들 크기** | 0.5KB | 2KB | 5KB |
| **Kidsnote 추천** | ❌ | ✅ **현재 최적** | 🔮 향후 확장 |

## 🎯 Decision Tree

```
팀 규모가 5명 이하?
├─ YES → Approach 1 (Simple)
└─ NO
    └─ 런타임 변경이 필수?
        ├─ YES → Approach 3 (Remote)
        └─ NO → Approach 2 (Context) ⭐
```

## 📈 실전 시나리오

### Scenario 1: 새로운 결제 플로우 추가

**요구사항**:
- dev에서 개발, staging에서 QA, prod에서 점진적 배포
- 개발자가 로컬에서 테스트 가능
- QA가 URL로 쉽게 테스트

**추천**: Approach 2 (Context)

**이유**:
- 환경별 설정 지원 (dev/staging/prod)
- localStorage + URL override로 유연한 테스트
- 런타임 변경 불필요 (배포로 해결 가능)

```tsx
// dev: 항상 켜짐
// staging: QA 중
// prod: 배포 후 활성화

<FeatureFlagProvider>
  <CheckoutPage />
</FeatureFlagProvider>
```

### Scenario 2: A/B 테스트 (사용자 50%만 새 디자인)

**요구사항**:
- 사용자 50%에게만 새 디자인 노출
- 실시간 비율 조정 필요
- 분석 데이터 수집

**추천**: Approach 3 (Remote)

**이유**:
- 런타임 비율 조정 (50% → 70% → 100%)
- 사용자 targeting 지원
- API로 분석 데이터 전송 가능

```tsx
// API에서 rollout percent 받아옴
const isEnabled = useFeatureFlag('newDesign')
// userId 기반 자동 할당
```

### Scenario 3: 간단한 다크모드 토글

**요구사항**:
- 간단한 on/off 토글
- 빠르게 구현
- 복잡한 관리 불필요

**추천**: Approach 1 (Simple)

**이유**:
- 5분이면 구현 완료
- 과도한 인프라 불필요
- 간단한 상수로 충분

```tsx
const FEATURE_FLAGS = {
  darkMode: true,
}
```

## 🎸 Kidsnote 추천: Approach 2 (Context)

### Why?

**현재 상황**:
- 팀 6명 (프론트엔드)
- Flag 예상 개수: 10-15개
- 환경별 다른 설정 필요 (dev/staging/prod)
- 런타임 변경 불필요 (배포로 충분)

**장점**:
1. ✅ **적절한 복잡도**: 과하지 않게, 부족하지 않게
2. ✅ **확장 가능**: 나중에 Approach 3로 업그레이드 쉬움
3. ✅ **테스트 용이**: localStorage + URL override
4. ✅ **Zero 인프라**: 백엔드 불필요
5. ✅ **팀 규모 적합**: 6명 팀에 최적

### Migration Path

```
현재: 없음
↓
Step 1: Approach 2 (Context) 도입 ← 지금 여기!
↓
Step 2: 팀 성장 + Flag 증가
↓
Step 3: Approach 3 (Remote) 전환 (필요시)
```

## 📋 Implementation Checklist

### Approach 2 도입 시

- [ ] `FeatureFlagContext.tsx` 추가
- [ ] App에 `<FeatureFlagProvider>` 적용
- [ ] 환경별 설정 파일 작성 (dev/staging/prod)
- [ ] 첫 번째 flag 추가 (예: `newCheckoutFlow`)
- [ ] localStorage override 테스트
- [ ] URL parameter 테스트
- [ ] 팀원들에게 사용법 공유
- [ ] JIRA에 flag 라이프사이클 문서화

### Flag 라이프사이클

```
1. 추가 (dev only)
   └─ feature-flags.config.ts에 추가
   └─ dev: true, staging: false, prod: false

2. 개발 완료 (staging)
   └─ staging: true

3. QA 완료 (prod 배포)
   └─ prod: true

4. 안정화 (2주 후)
   └─ flag 제거, 코드 정리
```

## 🚨 Anti-Patterns (피해야 할 것)

### ❌ 1. Flag가 영원히 남는 경우

```typescript
// 2년 전에 추가된 flag
const oldFeature = useFeatureFlag('experimentalUI') // 항상 true
```

**해결**: 분기마다 flag cleanup, 안정화된 flag 제거

### ❌ 2. Flag가 코드 전체에 흩어진 경우

```typescript
// 20개 파일에 흩어진 같은 flag
if (useFeatureFlag('newCheckout')) { ... }
```

**해결**: FeatureGate 컴포넌트로 한 곳에서 관리

### ❌ 3. 중첩된 Flag

```typescript
if (useFeatureFlag('feature1')) {
  if (useFeatureFlag('feature2')) {
    if (useFeatureFlag('feature3')) { // ❌ 복잡도 폭발
```

**해결**: 복합 flag 사용 (`useAllFlags(['f1', 'f2', 'f3'])`)

### ❌ 4. Flag 이름이 의미 없는 경우

```typescript
const FEATURE_FLAGS = {
  test1: true,  // ❌ 뭐하는 flag?
  tmp: false,   // ❌
  feature: true // ❌
}
```

**해결**: 명확한 이름 (`newCheckoutFlow`, `improvedSearch`)

## 📚 Best Practices

### 1. Flag 네이밍

```typescript
✅ Good:
- newCheckoutFlow
- improvedPaymentUI
- experimentalDesign

❌ Bad:
- feature1
- test
- tmp
```

### 2. 환경별 기본값

```typescript
development: {
  newCheckout: true,  // 개발 중이니 켜기
  analytics: false,   // 개발 시 분석 끄기
}

production: {
  newCheckout: false, // 안전하게 꺼둠
  analytics: true,    // 프로덕션에선 켜기
}
```

### 3. Override 활용

```bash
# localStorage (개발자)
localStorage.setItem('feature_flag_newCheckout', 'true')

# URL (QA)
https://app.kidsnote.com/checkout?flags=newCheckout,paymentRetry
```

### 4. 정리 주기

```
- 매주: Flag 상태 확인
- 매달: 안정화된 flag 제거
- 분기: 전체 cleanup
```

## 🔮 Future: Approach 3로 전환 시점

다음 상황이 **모두** 해당되면 Approach 3 고려:

1. ✅ 팀 규모 20명 이상
2. ✅ Flag 50개 이상
3. ✅ A/B 테스트 필수
4. ✅ 런타임 변경 요구 빈번
5. ✅ 백엔드 리소스 확보
6. ✅ PM/디자이너도 flag 관리 필요

현재 Kidsnote: 1개도 해당 안 됨 → **Approach 2가 최적** ✅

---

**결론**: Kidsnote는 **Approach 2 (Context)** 시작, 필요 시 Approach 3로 점진적 확장! 🎸
