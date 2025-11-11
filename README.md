# Feature Flag Implementation Guide

**Educational example implementation** for frontend feature flags in React/TypeScript.

Based on real-world scenarios but fully generic and reusable.

> 한국어로 작성된 상세 가이드 포함 🇰🇷

## 📊 비교표

| Approach | 복잡도 | 확장성 | Remote | Type-safe | 추천 상황 |
|----------|--------|--------|--------|-----------|-----------|
| 1. Simple | ⭐ | ⭐ | ❌ | ✅ | 시작, 소규모 |
| 2. Context | ⭐⭐ | ⭐⭐ | ❌ | ✅ | 중소규모 |
| 3. Provider | ⭐⭐⭐ | ⭐⭐⭐ | ✅ | ✅ | 중대규모 |
| 4. Remote | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ✅ | ✅ | 대규모, A/B |

---

## 🎯 Approach 1: Simple (최소)

**장점**:
- 5분이면 구현
- 의존성 없음
- Type-safe

**단점**:
- 확장성 제한
- 런타임 변경 불가

**사용 시나리오**:
- 빠른 프로토타입
- 소규모 팀 (< 5명)
- Flag 5개 이하

---

## 🎯 Approach 2: Context (권장 시작점)

**장점**:
- React 표준 패턴
- 테스트 쉬움
- Override 가능

**단점**:
- Boilerplate 약간 증가
- 여전히 코드 내 관리

**사용 시나리오**:
- 중소규모 팀 (5-15명)
- Flag 10-20개
- 환경별 설정 필요

---

## 🎯 Approach 3: Provider (확장 가능)

**장점**:
- Remote config 지원
- User targeting
- 점진적 롤아웃

**단점**:
- 구현 복잡
- 초기 셋업 시간

**사용 시나리오**:
- 중대규모 팀 (15-50명)
- Flag 20개+
- A/B 테스트 필요

---

## 🎯 Approach 4: Remote (Enterprise)

**장점**:
- 실시간 변경
- Analytics 연동
- Multi-tenant

**단점**:
- 외부 의존성
- 비용 발생 가능
- 오버엔지니어링 위험

**사용 시나리오**:
- 대규모 팀 (50명+)
- Flag 50개+
- 실시간 제어 필수

---

## 🚀 Quick Start

```bash
cd approach-2-context  # 권장 시작점
npm install
npm run dev
```

---

## 📖 자세한 가이드

- **[📊 COMPARISON.md](./COMPARISON.md)** - **⭐ 시작은 여기서!** 상세 비교 및 선택 가이드

각 접근법의 상세 문서:
- [Approach 1: Simple](./approach-1-simple/README.md) - 가장 간단, 5분 구현
- [Approach 2: Context](./approach-2-context/README.md) - **⭐ Kidsnote 추천!**
- [Approach 3: Remote](./approach-3-remote/README.md) - Remote config, A/B 테스트

---

## 🎯 권장 시작점

**중소규모 팀 (5-15명)**:
→ **Approach 2: Context** 추천

**이유**:
1. 빠른 구현 (1-2시간)
2. 확장 가능 (나중에 Provider로 업그레이드)
3. 팀 크기에 적합
4. Over-engineering 방지

**확장 시점**:
- Flag 20개 넘으면 → Approach 3
- A/B 테스트 필요 → Approach 3
- 실시간 제어 필요 → Approach 3+

---

## 📝 License

MIT License - See [LICENSE](./LICENSE) file for details

## 👤 Author

**Yun Jeongsik** ([@jeong-sik](https://github.com/jeong-sik))

---

**⭐ Star this repo if it helps you!**
