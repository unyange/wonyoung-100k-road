import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mountain,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { evaluateSwapGuardrail } from '../engine/safety';
import { getDayKey } from '../data/program';
import type { DayLog, DayPlan, WeekPlan } from '../types/training';

interface WeekViewProps {
  weekPlan: WeekPlan;
  blockLength: number;
  orderedDays: DayPlan[];
  isSwapped: boolean;
  allLogs: Record<string, DayLog>;
  onChangeWeek: (delta: number) => void;
  onJumpToDay: (dayIndex: number) => void;
  onSwapDays: (indexA: number, indexB: number) => void;
  onResetWeekSwap: () => void;
}

export function WeekView({
  weekPlan,
  blockLength,
  orderedDays,
  isSwapped,
  allLogs,
  onChangeWeek,
  onJumpToDay,
  onSwapDays,
  onResetWeekSwap,
}: WeekViewProps) {
  const [swapMode, setSwapMode] = useState(false);
  const [firstPick, setFirstPick] = useState<number | null>(null);
  const [secondPick, setSecondPick] = useState<number | null>(null);

  const guardrail = useMemo(() => {
    if (firstPick === null || secondPick === null || firstPick === secondPick) return null;
    return evaluateSwapGuardrail(orderedDays, firstPick, secondPick);
  }, [orderedDays, firstPick, secondPick]);

  // Weekly actual totals
  const summary = useMemo(() => {
    let totalMin = 0;
    let totalOutdoorGain = 0;
    let totalOutdoorLoss = 0;
    let totalTmMin = 0;
    let completedDays = 0;

    orderedDays.forEach((d, idx) => {
      const log = allLogs[getDayKey(weekPlan.weekNumber, idx)];
      if (!log) return;
      if (log.run.actualMinutes !== null) totalMin += log.run.actualMinutes;
      if (log.run.outdoorGainM !== null) totalOutdoorGain += log.run.outdoorGainM;
      if (log.run.outdoorLossM !== null) totalOutdoorLoss += log.run.outdoorLossM;
      if (log.run.treadmillClimbMinutes !== null) totalTmMin += log.run.treadmillClimbMinutes;

      const isDone =
        d.run.mode === 'rest'
          ? log.preCheck.checkedAt !== null
          : log.run.completed && (!d.strengthType || log.strength.completed);
      if (isDone) completedDays += 1;
    });

    return {
      totalHours: (totalMin / 60).toFixed(1),
      totalOutdoorGain,
      totalOutdoorLoss,
      totalTmMin,
      completedDays,
    };
  }, [orderedDays, allLogs, weekPlan.weekNumber]);

  const handleDayClick = (idx: number) => {
    if (!swapMode) {
      onJumpToDay(idx);
      return;
    }
    if (firstPick === null) {
      setFirstPick(idx);
      return;
    }
    if (firstPick === idx) {
      setFirstPick(null);
      setSecondPick(null);
      return;
    }
    setSecondPick(idx);
  };

  const handleConfirmSwap = () => {
    if (firstPick === null || secondPick === null) return;
    onSwapDays(firstPick, secondPick);
    setFirstPick(null);
    setSecondPick(null);
    setSwapMode(false);
  };

  const handleCancelSwap = () => {
    setFirstPick(null);
    setSecondPick(null);
    setSwapMode(false);
  };

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="type-sm font-medium text-[var(--accent-sage)] tabular-nums">
              {weekPlan.phaseName} {weekPlan.isDeload ? '· 회복주' : weekPlan.isTrailWeek ? '· 격주 산악 주간' : '· 로드+트레드밀 주간'}
            </p>
            <h1 className="type-display text-[var(--text-primary)] tabular-nums mt-0.5">
              {weekPlan.weekNumber}주차 주간 일정
            </h1>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeWeek(-1)}
              disabled={weekPlan.weekNumber <= 1}
              className="ui-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] disabled:opacity-35"
              aria-label="이전 주차"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeWeek(1)}
              disabled={weekPlan.weekNumber >= blockLength}
              className="ui-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] disabled:opacity-35"
              aria-label="다음 주차"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <p className="type-body text-[var(--text-secondary)]">{weekPlan.weeklyCoachNote}</p>
      </header>

      {/* Weekly Budget vs Actuals Summary */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="type-heading text-[var(--text-primary)]">주간 목표 및 누적 기록</h2>
          <span className="tabular-nums type-sm font-semibold text-[var(--accent-sage)]">
            완료 {summary.completedDays} / 7일
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 border-t border-[var(--border-subtle)] pt-3 tabular-nums">
          <div>
            <p className="type-sm text-[var(--text-secondary)]">총 러닝·하이킹</p>
            <p className="type-heading text-[var(--text-primary)]">{summary.totalHours}h</p>
            <p className="type-sm text-[var(--text-secondary)]">
              목표 {weekPlan.totalHoursMin}~{weekPlan.totalHoursMax}h
            </p>
          </div>
          <div>
            <p className="type-sm text-[var(--text-secondary)]">실외 D+ / D-</p>
            <p className="type-heading text-[var(--accent-terracotta)]">
              {summary.totalOutdoorGain}m
            </p>
            <p className="type-sm text-[var(--text-secondary)]">
              목표 {weekPlan.outdoorGainMinM}~{weekPlan.outdoorGainMaxM}m · D- {summary.totalOutdoorLoss}m
            </p>
          </div>
          <div>
            <p className="type-sm text-[var(--text-secondary)]">실내 TM 상승</p>
            <p className="type-heading text-[var(--accent-sage)]">{summary.totalTmMin}분</p>
            <p className="type-sm text-[var(--text-secondary)]">
              목표 {weekPlan.treadmillClimbMinMin}~{weekPlan.treadmillClimbMinMax}분
            </p>
          </div>
        </div>
      </section>

      {/* Swap Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            if (swapMode) {
              handleCancelSwap();
            } else {
              setSwapMode(true);
            }
          }}
          className={`ui-transition inline-flex items-center gap-2 rounded-xl px-4 py-2.5 type-sm font-bold ${
            swapMode
              ? 'bg-[var(--accent-terracotta)] text-white'
              : 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-sage)]'
          }`}
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          <span>{swapMode ? '요일 바꾸기 취소' : '요일 순서 바꾸기 (스왑)'}</span>
        </button>

        {isSwapped && (
          <button
            type="button"
            onClick={onResetWeekSwap}
            className="ui-transition inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 type-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>기본 순서 복원</span>
          </button>
        )}
      </div>

      {swapMode && (
        <div className="rounded-xl bg-[var(--bg-sage-soft)] px-4 py-3 text-[var(--accent-sage)] type-sm font-medium">
          {firstPick === null
            ? '바꿀 첫 번째 요일을 탭하세요. 위험한 일정 조합은 바꾸기 전에 자동으로 알려드립니다.'
            : secondPick === null
              ? `${orderedDays[firstPick].dayLabel}요일을 선택했습니다. 맞바꿀 두 번째 요일을 탭하세요.`
              : `${orderedDays[firstPick].dayLabel}요일과 ${orderedDays[secondPick].dayLabel}요일의 일정을 비교했습니다. 아래 안전 점검 결과를 확인하세요.`}
        </div>
      )}

      {/* Guardrail Evaluation Banner before confirming swap */}
      {guardrail && firstPick !== null && secondPick !== null && (
        <section
          className={`rounded-2xl p-4 space-y-2.5 ${
            guardrail.severity === 'ok'
              ? 'bg-[var(--status-green-bg)] text-[var(--status-green-text)]'
              : guardrail.severity === 'warning'
                ? 'bg-[var(--status-yellow-bg)] text-[var(--status-yellow-text)]'
                : 'bg-[var(--status-red-bg)] text-[var(--status-red-text)]'
          }`}
        >
          <div className="flex items-center gap-2 font-bold type-body">
            {guardrail.severity === 'ok' ? (
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <span>{guardrail.headline}</span>
          </div>
          <ul className="space-y-1 type-sm list-disc pl-5">
            {guardrail.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
          <p className="type-sm font-medium">{guardrail.suggestion}</p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleConfirmSwap}
              className="ui-transition rounded-xl bg-[var(--text-primary)] px-4 py-2 type-sm font-bold text-white"
            >
              {guardrail.severity === 'danger' ? '경고 확인 후 그래도 바꾸기' : '이 일정으로 바꾸기'}
            </button>
            <button
              type="button"
              onClick={() => {
                setFirstPick(null);
                setSecondPick(null);
              }}
              className="ui-transition rounded-xl bg-white/70 px-3.5 py-2 type-sm font-semibold text-[var(--text-primary)]"
            >
              다시 고르기
            </button>
          </div>
        </section>
      )}

      {/* 7-Day Schedule List */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
        {orderedDays.map((d, idx) => {
          const log = allLogs[getDayKey(weekPlan.weekNumber, idx)];
          const isDone =
            d.run.mode === 'rest'
              ? Boolean(log?.preCheck.checkedAt)
              : Boolean(log?.run.completed) && (!d.strengthType || Boolean(log?.strength.completed));
          const isPicked = idx === firstPick || idx === secondPick;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleDayClick(idx)}
              className={`ui-transition flex w-full items-start justify-between gap-3 px-5 py-4 text-left ${
                isPicked ? 'bg-[var(--bg-sage-soft)]' : 'hover:bg-[var(--bg-page)]'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl type-body font-bold ${
                    isPicked
                      ? 'bg-[var(--accent-sage)] text-white'
                      : d.tags.includes('downhill_new')
                        ? 'bg-[var(--bg-terracotta-soft)] text-[var(--accent-terracotta)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {d.dayLabel}
                </div>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    {d.run.mode === 'trail' && (
                      <Mountain className="h-4 w-4 text-[var(--accent-terracotta)] shrink-0" aria-hidden="true" />
                    )}
                    <p className="type-body font-bold text-[var(--text-primary)] truncate">{d.shortTitle}</p>
                  </div>
                  <p className="type-sm text-[var(--text-secondary)] tabular-nums">
                    {d.run.mode === 'rest'
                      ? '완전 휴식 · 아침 1탭 컨디션 확인'
                      : `${d.run.targetMinutesMin}~${d.run.targetMinutesMax}분${
                          d.run.outdoorGainMaxM ? ` · D+ ${d.run.outdoorGainMinM}~${d.run.outdoorGainMaxM}m` : ''
                        }${d.strengthType ? ` · 스트렝스 ${d.strengthType}` : ''}`}
                  </p>
                  {log?.run.actualMinutes !== null && log?.run.actualMinutes !== undefined && (
                    <p className="type-sm font-medium text-[var(--accent-sage)] tabular-nums">
                      실제 {log.run.actualMinutes}분{log.run.rpe ? ` · RPE ${log.run.rpe}` : ''}
                      {log.run.usedLightMode ? ' (경량 수행)' : ''}
                    </p>
                  )}
                </div>
              </div>

              <div className="shrink-0 pt-1">
                {isDone ? (
                  <CheckCircle2 className="h-5 w-5 text-[var(--accent-sage)]" aria-label="완료됨" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-[var(--border-strong)]" aria-hidden="true" />
                )}
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
