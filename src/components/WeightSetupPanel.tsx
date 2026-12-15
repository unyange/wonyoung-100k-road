import { TrendingUp } from 'lucide-react';
import { getProjectedWeightCurve, WEIGHT_EXERCISE_META } from '../engine/progression';
import type { StartingWeights, WeightExerciseKey, WeightIncrements } from '../types/training';

interface WeightSetupPanelProps {
  startingWeights: StartingWeights;
  weightIncrements: WeightIncrements;
  onChangeWeight: (key: WeightExerciseKey, value: number | null) => void;
  onChangeIncrement: (key: WeightExerciseKey, step: number) => void;
  compact?: boolean;
}

export function WeightSetupPanel({
  startingWeights,
  weightIncrements,
  onChangeWeight,
  onChangeIncrement,
  compact = false,
}: WeightSetupPanelProps) {
  const previewTargets: WeightExerciseKey[] = ['ex_a_squat', 'ex_b_rdl', 'ex_b_bss'];
  const activePreviews = previewTargets
    .map((key) => {
      const meta = WEIGHT_EXERCISE_META.find((m) => m.key === key)!;
      const base = startingWeights[key];
      const inc = weightIncrements[key];
      const curve = getProjectedWeightCurve(key, base, inc);
      return { key, label: meta.label, inc, curve };
    })
    .filter((item) => item.curve.length > 0);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-[var(--accent-sage)]">
          <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="type-sm font-semibold">이중 점진적 과부하 자동 계산</span>
        </div>
        <h2 className="type-heading text-[var(--text-primary)]">
          종목별 시작 무게 · 증량 단위 세팅
        </h2>
        <p className="type-sm text-[var(--text-secondary)]">
          처음 무게만 넣어두면 20주 전체 목표 무게가 자동 세팅됩니다. 목표 상단 반복을 채우면 설정한 단위(바벨 기본 +5kg)만큼 자동 증량되고 반복수가 하단으로 리셋됩니다.
        </p>
      </div>

      <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
        {WEIGHT_EXERCISE_META.map((item) => {
          const val = startingWeights[item.key];
          const inc = weightIncrements[item.key];
          return (
            <div key={item.key} className={`${compact ? 'py-3' : 'py-3.5'} space-y-2`}>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="type-body font-bold text-[var(--text-primary)]">{item.label}</p>
                  <p className="type-sm text-[var(--text-secondary)]">{item.hint}</p>
                </div>
                <div className="relative w-28 shrink-0">
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={300}
                    placeholder="미설정"
                    value={val ?? ''}
                    onChange={(e) =>
                      onChangeWeight(
                        item.key,
                        e.target.value === '' ? null : Math.max(0, Number(e.target.value))
                      )
                    }
                    aria-label={`${item.label} 시작 무게 kg`}
                    className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 pr-8 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 type-sm text-[var(--text-secondary)]">
                    kg
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="type-sm text-[var(--text-secondary)]">증량 단위</span>
                <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1">
                  {item.incrementOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChangeIncrement(item.key, opt)}
                      className={`ui-transition rounded-lg px-2.5 py-1 type-sm font-semibold tabular-nums ${
                        inc === opt
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      +{opt}kg
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live 20-week projected curve preview */}
      {activePreviews.length > 0 && (
        <div className="rounded-xl bg-[var(--bg-sage-soft)] p-4 space-y-2.5">
          <p className="type-sm font-bold text-[var(--accent-sage)]">
            20주 예상 점진적 과부하 미리보기 (회복주 자동 -15% 감량)
          </p>
          <div className="space-y-2">
            {activePreviews.map((p) => (
              <div key={p.key} className="space-y-0.5">
                <p className="type-sm font-semibold text-[var(--text-primary)]">
                  {p.label} (+{p.inc}kg 단위)
                </p>
                <p className="tabular-nums type-sm text-[var(--text-secondary)]">
                  {p.curve
                    .map((step) => `${step.label} ${step.weightKg}kg`)
                    .join(' → ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
