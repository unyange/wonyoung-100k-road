import { useState } from 'react';
import { Mountain, ShieldCheck } from 'lucide-react';
import { WeightSetupPanel } from './WeightSetupPanel';
import type {
  BlockLength,
  KneeStatus,
  PolePlan,
  TrailExposure,
  UserProfile,
  VolumeTier,
} from '../types/training';

interface OnboardingModalProps {
  profile: UserProfile;
  onComplete: (updated: UserProfile) => void;
}

export function OnboardingModal({ profile, onComplete }: OnboardingModalProps) {
  const [draft, setDraft] = useState<UserProfile>({ ...profile });

  const handleTierChange = (tier: VolumeTier) => {
    const defaultHours = tier === 'conservative' ? 2.8 : tier === 'standard' ? 4.5 : 6.5;
    const defaultLong = tier === 'conservative' ? 85 : tier === 'standard' ? 100 : 120;
    setDraft((prev) => ({
      ...prev,
      tier,
      recentWeeklyHours: defaultHours,
      recentLongestMinutes: defaultLong,
    }));
  };

  return (
    <div className="min-h-dvh bg-[var(--bg-page)] px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-lg space-y-6">
        <header className="space-y-2">
          <div className="flex items-center gap-2 text-[var(--accent-sage)]">
            <Mountain className="h-5 w-5" aria-hidden="true" />
            <span className="type-sm font-semibold">원영 100K 로드</span>
          </div>
          <h1 className="type-display text-[var(--text-primary)]">
            박원영님의 현재 몸 상태에 맞춰 20주 출발선을 조율합니다
          </h1>
          <p className="type-body text-[var(--text-secondary)]">
            알려주신 최근 훈련량(주 약 2.8시간, 최장 14km/85분, 무증상, 100K 대비 폴 단계 입문)이 이미 반영되어 있습니다. 필요한 항목만 확인하고 바로 시작하세요.
          </p>
        </header>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
          {/* 1. 최근 주간 러닝 시간 */}
          <div className="p-5 space-y-3">
            <h2 className="type-heading text-[var(--text-primary)]">최근 4주 주간 러닝·하이킹 기반</h2>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1" role="radiogroup" aria-label="주간 기반 유형">
              {(
                [
                  { id: 'conservative', label: '보수형 (2.5~3.5h)' },
                  { id: 'standard', label: '표준형 (4~5h)' },
                  { id: 'advanced', label: '상급형 (6h+)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={draft.tier === opt.id}
                  onClick={() => handleTierChange(opt.id)}
                  className={`ui-transition rounded-lg px-2 py-2.5 type-sm font-semibold ${
                    draft.tier === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="space-y-1">
                <span className="type-sm font-medium text-[var(--text-secondary)]">최근 주간 평균 (시간)</span>
                <input
                  type="number"
                  step="0.1"
                  min="1.5"
                  max="12"
                  value={draft.recentWeeklyHours}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, recentWeeklyHours: Math.max(1.5, Number(e.target.value) || 2.5) }))
                  }
                  className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="type-sm font-medium text-[var(--text-secondary)]">최근 무리 없던 최장 (분)</span>
                <input
                  type="number"
                  step="5"
                  min="30"
                  max="240"
                  value={draft.recentLongestMinutes}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, recentLongestMinutes: Math.max(30, Number(e.target.value) || 85) }))
                  }
                  className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* 2. 최근 산악/다운힐 경험 */}
          <div className="p-5 space-y-3">
            <h2 className="type-heading text-[var(--text-primary)]">최근 4주 산악·내리막 경험</h2>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1" role="radiogroup" aria-label="최근 산악 경험">
              {(
                [
                  { id: 'none', label: '없음 (평지 위주)' },
                  { id: 'limited', label: '가끔 (월 1~2회)' },
                  { id: 'regular', label: '꾸준함 (격주+)' },
                ] as Array<{ id: TrailExposure; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={draft.recentTrailExposure === opt.id}
                  onClick={() => setDraft((p) => ({ ...p, recentTrailExposure: opt.id }))}
                  className={`ui-transition rounded-lg px-2 py-2.5 type-sm font-semibold ${
                    draft.recentTrailExposure === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Block 1 길이 & 시작일 */}
          <div className="p-5 space-y-3">
            <h2 className="type-heading text-[var(--text-primary)]">Block 1 기간 및 시작일</h2>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1" role="radiogroup" aria-label="Block 1 기간">
              {([16, 18, 20] as BlockLength[]).map((len) => (
                <button
                  key={len}
                  type="button"
                  role="radio"
                  aria-checked={draft.blockLength === len}
                  onClick={() => setDraft((p) => ({ ...p, blockLength: len }))}
                  className={`ui-transition rounded-lg px-2 py-2.5 type-sm font-semibold tabular-nums ${
                    draft.blockLength === len
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {len}주 {len === 20 ? '(추천)' : ''}
                </button>
              ))}
            </div>
            <label className="block space-y-1 pt-1">
              <span className="type-sm font-medium text-[var(--text-secondary)]">1주차 월요일 시작일</span>
              <input
                type="date"
                value={draft.startDate}
                onChange={(e) => setDraft((p) => ({ ...p, startDate: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 type-body font-medium text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </label>
          </div>

          {/* 4. 무릎 상태 & 트레킹 폴 */}
          <div className="p-5 space-y-4">
            <div className="space-y-2">
              <h2 className="type-heading text-[var(--text-primary)]">현재 무릎 상태</h2>
              <div className="grid grid-cols-2 rounded-xl bg-[var(--bg-subtle)] p-1" role="radiogroup" aria-label="현재 무릎 상태">
                {(
                  [
                    { id: 'asymptomatic', label: '불편감 없음 (예방)' },
                    { id: 'mild_discomfort', label: '최근 불편감 있음' },
                  ] as Array<{ id: KneeStatus; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={draft.kneeStatus === opt.id}
                    onClick={() => setDraft((p) => ({ ...p, kneeStatus: opt.id }))}
                    className={`ui-transition rounded-lg px-2 py-2.5 type-sm font-semibold ${
                      draft.kneeStatus === opt.id
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="type-heading text-[var(--text-primary)]">100K 트레킹 폴 계획</h2>
              <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1" role="radiogroup" aria-label="트레킹 폴 계획">
                {(
                  [
                    { id: 'introduce_phase3', label: '9주부터 입문' },
                    { id: 'using_now', label: '이미 사용 중' },
                    { id: 'none', label: '사용 안 함' },
                  ] as Array<{ id: PolePlan; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={draft.polePlan === opt.id}
                    onClick={() => setDraft((p) => ({ ...p, polePlan: opt.id }))}
                    className={`ui-transition rounded-lg px-2 py-2.5 type-sm font-semibold ${
                      draft.polePlan === opt.id
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. 시작 무게 & 점진적 과부하 설정 (선택 입력, 나중에 설정 탭에서도 변경 가능) */}
          <div className="p-5">
            <WeightSetupPanel
              compact
              startingWeights={draft.startingWeights}
              weightIncrements={draft.weightIncrements}
              onChangeWeight={(key, value) =>
                setDraft((p) => ({
                  ...p,
                  startingWeights: { ...p.startingWeights, [key]: value },
                }))
              }
              onChangeIncrement={(key, step) =>
                setDraft((p) => ({
                  ...p,
                  weightIncrements: { ...p.weightIncrements, [key]: step },
                }))
              }
            />
          </div>
        </section>

        <div className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-sage-soft)] px-4 py-3 text-[var(--accent-sage)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="type-sm">
            시간·고도·경사·백투백은 일괄 배수로 늘리지 않고, 매일 기록하는 아침 계단 반응과 통증 신호에 따라 안전하게 조율됩니다. 언제든 설정 탭에서 바꿀 수 있습니다.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onComplete({ ...draft, onboardingCompleted: true })}
          className="ui-transition w-full rounded-2xl bg-[var(--accent-sage)] px-5 py-4 type-body font-bold text-white hover:bg-[var(--accent-sage-hover)] active:scale-[0.99]"
        >
          이 맞춤 플랜으로 훈련 시작하기
        </button>
      </div>
    </div>
  );
}
