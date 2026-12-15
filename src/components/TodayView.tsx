import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Dumbbell,
  ExternalLink,
  Footprints,
  HeartPulse,
  Info,
  Mountain,
  ShieldAlert,
  Timer,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import {
  FOOT_INTRINSIC_ROUTINE,
  SAFETY_RULE_VERSION,
  SCIENCE_CITATIONS,
  SESSION_SCIENCE_TIPS,
} from '../data/science';
import { computeAutoLoadTarget } from '../engine/progression';
import { evaluatePreCheckSafety } from '../engine/safety';
import { ensureExerciseLog } from '../store/storage';
import type {
  DayLog,
  DayPlan,
  ExercisePrescription,
  GeneralCondition,
  InSessionPainChange,
  LastSetEffort,
  MorningFunction,
  SafetyStatus,
  UserProfile,
  WeekPlan,
} from '../types/training';

interface TodayViewProps {
  profile: UserProfile;
  weekPlan: WeekPlan;
  orderedDays: DayPlan[];
  selectedDayIndex: number;
  dayLog: DayLog;
  allLogs: Record<string, DayLog>;
  lastWeights: Record<string, number>;
  onSelectDay: (dayIndex: number) => void;
  onChangeWeek: (delta: number) => void;
  onUpdateDayLog: (updater: (prev: DayLog) => DayLog, updatedWeight?: { exerciseId: string; weightKg: number }) => void;
  onStartTimer: (label: string, seconds: number) => void;
}

function getStatusStyles(status: SafetyStatus) {
  switch (status) {
    case 'green':
      return { bg: 'bg-[var(--status-green-bg)]', text: 'text-[var(--status-green-text)]' };
    case 'conditional_green':
      return { bg: 'bg-[var(--status-cond-bg)]', text: 'text-[var(--status-cond-text)]' };
    case 'yellow':
      return { bg: 'bg-[var(--status-yellow-bg)]', text: 'text-[var(--status-yellow-text)]' };
    case 'red':
      return { bg: 'bg-[var(--status-red-bg)]', text: 'text-[var(--status-red-text)]' };
    default:
      return { bg: 'bg-[var(--status-unknown-bg)]', text: 'text-[var(--status-unknown-text)]' };
  }
}

export function TodayView({
  profile,
  weekPlan,
  orderedDays,
  selectedDayIndex,
  dayLog,
  allLogs,
  lastWeights,
  onSelectDay,
  onChangeWeek,
  onUpdateDayLog,
  onStartTimer,
}: TodayViewProps) {
  const dayPlan = orderedDays[selectedDayIndex] ?? orderedDays[0];
  const [showDetailedCheck, setShowDetailedCheck] = useState(false);
  const [showOptionalRunFields, setShowOptionalRunFields] = useState(false);
  const [showFuelManual, setShowFuelManual] = useState(false);
  const [showScience, setShowScience] = useState(false);
  const [openExerciseCue, setOpenExerciseCue] = useState<string | null>(null);

  const safety = useMemo(
    () => evaluatePreCheckSafety(dayLog.preCheck, profile, dayLog),
    [dayLog, profile]
  );

  const scienceTip = SESSION_SCIENCE_TIPS[dayPlan.scienceTipId] ?? SESSION_SCIENCE_TIPS.rest;
  const isLightMode = dayLog.run.usedLightMode || dayLog.strength.usedLightMode;
  const isRestDay = dayPlan.run.mode === 'rest';
  const showFuelCard =
    dayPlan.run.targetMinutesMax >= 90 ||
    (dayLog.run.actualMinutes !== null && dayLog.run.actualMinutes >= 90) ||
    showFuelManual;

  const isTrailMode = dayPlan.run.mode === 'trail';
  const hasTreadmill = dayPlan.run.mode === 'treadmill' || dayPlan.run.mode === 'road_treadmill';
  const hasOutdoorGain = dayPlan.run.mode === 'trail' || dayPlan.run.mode === 'road_treadmill';

  const statusStyle = getStatusStyles(safety.status);

  // Handlers for 3-second Pre-Check
  const updatePreCheck = (patch: Partial<DayLog['preCheck']>) => {
    onUpdateDayLog((prev) => {
      const nextPre = {
        ...prev.preCheck,
        ...patch,
        checkedAt: new Date().toISOString(),
        ruleVersion: SAFETY_RULE_VERSION,
      };
      const evalResult = evaluatePreCheckSafety(nextPre, profile, { ...prev, preCheck: nextPre });
      nextPre.evaluatedStatus = evalResult.status;

      // Auto-suggest light mode when yellow/red detected
      const shouldEnableLight = evalResult.recommendLightMode;
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        preCheck: nextPre,
        run: shouldEnableLight ? { ...prev.run, usedLightMode: true } : prev.run,
        strength: shouldEnableLight ? { ...prev.strength, usedLightMode: true } : prev.strength,
      };
    });
  };

  const handleOneTapNormal = () => {
    updatePreCheck({
      morningFunction: 'normal',
      painScore: 0,
      condition: 'normal',
      redFlagSwellingLocking: false,
      redFlagFeverOrSharp: false,
      sleepUnder6hConsecutive: false,
      worseThanYesterday: false,
    });
    setShowDetailedCheck(false);
  };

  const handleToggleLightMode = () => {
    const nextVal = !isLightMode;
    onUpdateDayLog((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      run: { ...prev.run, usedLightMode: nextVal },
      strength: { ...prev.strength, usedLightMode: nextVal },
    }));
  };

  const updateRun = (patch: Partial<DayLog['run']>) => {
    onUpdateDayLog((prev) => {
      const nextRun = { ...prev.run, ...patch };
      const nextLog = { ...prev, updatedAt: new Date().toISOString(), run: nextRun };
      const evalResult = evaluatePreCheckSafety(nextLog.preCheck, profile, nextLog);
      return {
        ...nextLog,
        preCheck: { ...nextLog.preCheck, evaluatedStatus: evalResult.status },
      };
    });
  };

  const updateStrength = (patch: Partial<DayLog['strength']>) => {
    onUpdateDayLog((prev) => {
      const nextStr = { ...prev.strength, ...patch };
      const nextLog = { ...prev, updatedAt: new Date().toISOString(), strength: nextStr };
      const evalResult = evaluatePreCheckSafety(nextLog.preCheck, profile, nextLog);
      return {
        ...nextLog,
        preCheck: { ...nextLog.preCheck, evaluatedStatus: evalResult.status },
      };
    });
  };

  const handleSetChange = (
    ex: ExercisePrescription,
    effectiveSetCount: number,
    setIdx: number,
    defaultAutoWeight: number | null,
    patch: { completed?: boolean; weightKg?: number | null; reps?: number | null }
  ) => {
    const defaultWeight = defaultAutoWeight ?? lastWeights[ex.id] ?? null;
    const effectiveWeightForSave =
      patch.weightKg !== undefined
        ? patch.weightKg
        : patch.completed === true
          ? defaultWeight
          : null;
    const updatedWeight =
      effectiveWeightForSave !== null && effectiveWeightForSave > 0
        ? { exerciseId: ex.id, weightKg: effectiveWeightForSave }
        : undefined;

    onUpdateDayLog((prev) => {
      const exLog = ensureExerciseLog(prev, ex.id, effectiveSetCount, defaultWeight);
      const nextSets = exLog.sets.map((s, idx) => (idx === setIdx ? { ...s, ...patch } : s));
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        strength: {
          ...prev.strength,
          exercises: {
            ...prev.strength.exercises,
            [ex.id]: {
              ...exLog,
              sets: nextSets,
            },
          },
        },
      };
    }, updatedWeight);

    if (patch.completed === true && ex.restSeconds > 0) {
      onStartTimer(`${ex.name} 휴식`, ex.restSeconds);
    }
  };

  const handleExerciseMeta = (
    ex: ExercisePrescription,
    effectiveSetCount: number,
    defaultAutoWeight: number | null,
    patch: { lastSetEffort?: LastSetEffort | null; goodForm?: boolean | null }
  ) => {
    const defaultWeight = defaultAutoWeight ?? lastWeights[ex.id] ?? null;
    onUpdateDayLog((prev) => {
      const exLog = ensureExerciseLog(prev, ex.id, effectiveSetCount, defaultWeight);
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        strength: {
          ...prev.strength,
          exercises: {
            ...prev.strength.exercises,
            [ex.id]: {
              ...exLog,
              ...patch,
            },
          },
        },
      };
    });
  };

  const painChangeOptions: Array<{ id: InSessionPainChange; label: string }> = [
    { id: 'none_or_better', label: '없음 · 감소' },
    { id: 'plus_one', label: '+1 증가' },
    { id: 'plus_two_or_function', label: '+2 이상 · 자세 변화' },
  ];

  const needDetailedVisible =
    showDetailedCheck ||
    (dayLog.preCheck.painScore !== null && dayLog.preCheck.painScore >= 3) ||
    dayLog.preCheck.morningFunction === 'stiff_mild' ||
    dayLog.preCheck.morningFunction === 'limp_swelling' ||
    dayLog.preCheck.condition === 'tired' ||
    dayLog.preCheck.worseThanYesterday === true ||
    dayLog.preCheck.redFlagSwellingLocking === true ||
    dayLog.preCheck.redFlagFeverOrSharp === true;

  return (
    <div className="space-y-5">
      {/* Top Header & Day Switcher */}
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="type-sm font-medium text-[var(--accent-sage)] tabular-nums">
              {profile.athleteName} · {weekPlan.weekNumber}주차 / {profile.blockLength}주 · {weekPlan.phaseName}
            </p>
            <h1 className="type-display text-[var(--text-primary)] mt-0.5">
              {dayPlan.dayLabel}요일 · {dayPlan.shortTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeWeek(-1)}
              disabled={weekPlan.weekNumber <= 1}
              className="ui-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] disabled:opacity-35 hover:border-[var(--accent-sage)]"
              aria-label="이전 주차"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeWeek(1)}
              disabled={weekPlan.weekNumber >= profile.blockLength}
              className="ui-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] disabled:opacity-35 hover:border-[var(--accent-sage)]"
              aria-label="다음 주차"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 7-day strip */}
        <div className="grid grid-cols-7 gap-1.5" role="tablist" aria-label="요일 선택">
          {orderedDays.map((d, idx) => {
            const key = `W${String(weekPlan.weekNumber).padStart(2, '0')}-D${idx}`;
            const log = allLogs[key];
            const done =
              d.run.mode === 'rest'
                ? log?.preCheck.checkedAt !== null && log?.preCheck.checkedAt !== undefined
                : Boolean(log?.run.completed) && (!d.strengthType || Boolean(log?.strength.completed));
            const isSelected = idx === selectedDayIndex;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectDay(idx)}
                className={`ui-transition flex flex-col items-center justify-center rounded-xl py-2.5 type-sm font-semibold ${
                  isSelected
                    ? 'bg-[var(--accent-sage)] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span>{d.dayLabel}</span>
                <span
                  className={`mt-1 h-1.5 w-1.5 rounded-full ${
                    done
                      ? isSelected
                        ? 'bg-[#D5EBD9]'
                        : 'bg-[var(--accent-sage)]'
                      : d.tags.includes('downhill_new')
                        ? isSelected
                          ? 'bg-[#F5C7AC]'
                          : 'bg-[var(--accent-terracotta)]'
                        : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </header>

      {/* Section 1: 3-Second Morning Check & Traffic Light */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className={`px-5 py-3.5 ${statusStyle.bg} ${statusStyle.text}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold type-body">
              <HeartPulse className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>오늘 상태 · {safety.label}</span>
            </div>
            {!isRestDay && (
              <label className="inline-flex cursor-pointer items-center gap-2 type-sm font-semibold">
                <span>경량 대체</span>
                <input
                  type="checkbox"
                  checked={isLightMode}
                  onChange={handleToggleLightMode}
                  className="h-4 w-4 accent-[var(--accent-sage)]"
                />
              </label>
            )}
          </div>
          <p className="type-sm mt-1 font-medium">{safety.headline}</p>
        </div>

        <div className="p-5 space-y-4">
          {/* Quick 1-tap Normal + Detailed toggle + Acute Red Flag quick button */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOneTapNormal}
              className={`ui-transition flex-1 min-w-[140px] rounded-xl px-4 py-2.5 type-body font-bold ${
                safety.status === 'green' && dayLog.preCheck.painScore === 0
                  ? 'bg-[var(--accent-sage)] text-white'
                  : 'bg-[var(--bg-sage-soft)] text-[var(--accent-sage)] hover:bg-[#dce8dd]'
              }`}
            >
              오늘 상태 정상 (통증 0)
            </button>
            <button
              type="button"
              onClick={() => setShowDetailedCheck((v) => !v)}
              className="ui-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 type-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              {needDetailedVisible ? '상세 접기' : '불편·피로 입력'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowDetailedCheck(true);
                updatePreCheck({ redFlagSwellingLocking: !dayLog.preCheck.redFlagSwellingLocking });
              }}
              className={`ui-transition rounded-xl px-3 py-2.5 type-sm font-semibold ${
                dayLog.preCheck.redFlagSwellingLocking
                  ? 'bg-[var(--status-red-text)] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--status-red-text)]'
              }`}
            >
              붓기·잠김
            </button>
          </div>

          {/* 24-hour Morning comparison (shown even on Rest Day!) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
            <span className="type-sm font-medium text-[var(--text-secondary)]">
              어제 운동 후 24시간 아침 반응 (계단·보행)
            </span>
            <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1" role="radiogroup" aria-label="전날 대비 아침 반응">
              <button
                type="button"
                role="radio"
                aria-checked={dayLog.preCheck.worseThanYesterday === false}
                onClick={() => updatePreCheck({ worseThanYesterday: false })}
                className={`ui-transition rounded-lg px-3 py-1.5 type-sm font-semibold ${
                  dayLog.preCheck.worseThanYesterday === false
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                평소와 같음
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={dayLog.preCheck.worseThanYesterday === true}
                onClick={() => {
                  setShowDetailedCheck(true);
                  updatePreCheck({ worseThanYesterday: true });
                }}
                className={`ui-transition rounded-lg px-3 py-1.5 type-sm font-semibold ${
                  dayLog.preCheck.worseThanYesterday === true
                    ? 'bg-[var(--status-yellow-bg)] text-[var(--status-yellow-text)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                어제보다 악화
              </button>
            </div>
          </div>

          {/* Progressive Disclosure: Detailed Pre-check */}
          {needDetailedVisible && (
            <div className="space-y-4 border-t border-[var(--border-subtle)] pt-4">
              <div className="space-y-2">
                <span className="type-sm font-semibold text-[var(--text-primary)]">아침 계단 · 보행 기능</span>
                <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1">
                  {(
                    [
                      { id: 'normal', label: '정상' },
                      { id: 'stiff_mild', label: '뻣뻣·불편' },
                      { id: 'limp_swelling', label: '절뚝임·붓기' },
                    ] as Array<{ id: MorningFunction; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePreCheck({ morningFunction: opt.id })}
                      className={`ui-transition rounded-lg px-2 py-2 type-sm font-semibold ${
                        dayLog.preCheck.morningFunction === opt.id
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="type-sm font-semibold text-[var(--text-primary)]">
                    현재 무릎·하지 통증 (0~10)
                  </span>
                  <span className="tabular-nums type-body font-bold text-[var(--accent-terracotta)]">
                    {dayLog.preCheck.painScore === null ? '미입력' : `${dayLog.preCheck.painScore} / 10`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={dayLog.preCheck.painScore ?? 0}
                  onChange={(e) => updatePreCheck({ painScore: Number(e.target.value) })}
                  className="w-full accent-[var(--accent-sage)]"
                />
                <div className="flex justify-between type-sm text-[var(--text-secondary)] tabular-nums">
                  <span>0 없음</span>
                  <span>3~4 주의</span>
                  <span>5+ 중단</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="type-sm font-semibold text-[var(--text-primary)]">전신 컨디션</span>
                <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1">
                  {(
                    [
                      { id: 'good', label: '가벼움' },
                      { id: 'normal', label: '보통' },
                      { id: 'tired', label: '피곤함' },
                    ] as Array<{ id: GeneralCondition; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePreCheck({ condition: opt.id })}
                      className={`ui-transition rounded-lg px-2 py-2 type-sm font-semibold ${
                        dayLog.preCheck.condition === opt.id
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-page)] px-3.5 py-2.5 type-sm text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={Boolean(dayLog.preCheck.redFlagFeverOrSharp)}
                    onChange={(e) => updatePreCheck({ redFlagFeverOrSharp: e.target.checked })}
                    className="h-4 w-4 accent-[var(--status-red-text)]"
                  />
                  <span>날카로운 통증 · 발열 · 감기 몸살</span>
                </label>
                <label className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-page)] px-3.5 py-2.5 type-sm text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={Boolean(dayLog.preCheck.sleepUnder6hConsecutive)}
                    onChange={(e) => updatePreCheck({ sleepUnder6hConsecutive: e.target.checked })}
                    className="h-4 w-4 accent-[var(--accent-terracotta)]"
                  />
                  <span>수면 6시간 미만 2일 연속</span>
                </label>
              </div>

              {(dayLog.preCheck.painScore ?? 0) > 0 && (
                <label className="block space-y-1">
                  <span className="type-sm font-medium text-[var(--text-secondary)]">불편한 위치 (예: 왼쪽 앞무릎, 오른쪽 바깥무릎)</span>
                  <input
                    type="text"
                    value={dayLog.preCheck.painLocation}
                    onChange={(e) => updatePreCheck({ painLocation: e.target.value })}
                    placeholder="위치와 좌우를 간단히 적어두세요"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 type-body text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </label>
              )}
            </div>
          )}

          <p className="type-sm text-[var(--text-secondary)]">{safety.guidance}</p>
        </div>
      </section>

      {/* Section 2: Today's Running / Trail / Rest Card */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[var(--accent-sage)] type-sm font-semibold">
              {isTrailMode ? (
                <Mountain className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Footprints className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isLightMode && !isRestDay ? '경량 · 회복 대체 모드' : dayPlan.run.zoneLabel}</span>
            </div>
            <h2 className="type-heading text-[var(--text-primary)]">
              {isLightMode && !isRestDay ? dayPlan.run.lightReplacementTitle : dayPlan.run.title}
            </h2>
          </div>

          {!isRestDay && (
            <button
              type="button"
              onClick={() => updateRun({ completed: !dayLog.run.completed })}
              className={`ui-transition inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-3.5 py-2 type-sm font-bold ${
                dayLog.run.completed
                  ? 'bg-[var(--accent-sage)] text-white'
                  : 'border border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--accent-sage)]'
              }`}
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{dayLog.run.completed ? '완료됨' : '완료 체크'}</span>
            </button>
          )}
        </div>

        {/* Prescription summary */}
        {isLightMode && !isRestDay ? (
          <div className="rounded-xl bg-[var(--status-yellow-bg)] px-4 py-3 text-[var(--status-yellow-text)] space-y-1">
            <p className="type-body font-semibold">권장 시간 약 {dayPlan.run.lightTargetMinutes}분 · 통증 없는 범위 유지</p>
            <p className="type-sm">{dayPlan.run.lightReplacementSummary}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {!isRestDay && (
              <div className="flex flex-wrap gap-x-5 gap-y-1 border-y border-[var(--border-subtle)] py-2.5 tabular-nums type-body">
                <span>
                  목표 <strong className="text-[var(--text-primary)]">{dayPlan.run.targetMinutesMin}~{dayPlan.run.targetMinutesMax}분</strong>
                </span>
                <span>
                  강도 <strong className="text-[var(--text-primary)]">{dayPlan.run.rpeRange}</strong>
                </span>
                {dayPlan.run.outdoorGainMaxM !== null && dayPlan.run.outdoorGainMaxM > 0 && (
                  <span>
                    실외 D+ <strong className="text-[var(--accent-terracotta)]">{dayPlan.run.outdoorGainMinM}~{dayPlan.run.outdoorGainMaxM}m</strong>
                  </span>
                )}
                {dayPlan.run.treadmillInclineLabel && (
                  <span>
                    트레드밀 <strong className="text-[var(--accent-sage)]">{dayPlan.run.treadmillInclineLabel} ({dayPlan.run.treadmillMinutes}분)</strong>
                  </span>
                )}
              </div>
            )}

            <ul className="space-y-1.5 text-[var(--text-secondary)] type-body list-disc pl-5">
              {dayPlan.run.details.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Foot intrinsic 5-min routine on easy days */}
        {dayPlan.run.footRoutineIncluded && (
          <div className="rounded-xl bg-[var(--bg-subtle)] px-4 py-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="type-body font-semibold text-[var(--text-primary)]">쉬운 날 5분 발 내재근 루틴</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateDayLog((prev) => ({
                    ...prev,
                    updatedAt: new Date().toISOString(),
                    footRoutineDone: !prev.footRoutineDone,
                  }))
                }
                className={`ui-transition rounded-lg px-3 py-1 type-sm font-semibold ${
                  dayLog.footRoutineDone
                    ? 'bg-[var(--accent-sage)] text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                }`}
              >
                {dayLog.footRoutineDone ? '완료' : '체크'}
              </button>
            </div>
            <ul className="space-y-1 type-sm text-[var(--text-secondary)] list-disc pl-4">
              {FOOT_INTRINSIC_ROUTINE.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Rest Day mobility check */}
        {isRestDay && (
          <div className="flex items-center justify-between rounded-xl bg-[var(--bg-subtle)] px-4 py-3">
            <span className="type-body font-medium text-[var(--text-primary)]">선택 · 편안한 모빌리티 5~10분</span>
            <button
              type="button"
              onClick={() =>
                onUpdateDayLog((prev) => ({
                  ...prev,
                  updatedAt: new Date().toISOString(),
                  mobilityDone: !prev.mobilityDone,
                }))
              }
              className={`ui-transition rounded-lg px-3.5 py-1.5 type-sm font-semibold ${
                dayLog.mobilityDone
                  ? 'bg-[var(--accent-sage)] text-white'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
              }`}
            >
              {dayLog.mobilityDone ? '완료됨' : '체크'}
            </button>
          </div>
        )}

        {/* Quick 15-second Running Log Form */}
        {!isRestDay && (
          <div className="space-y-4 border-t border-[var(--border-subtle)] pt-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="type-sm font-medium text-[var(--text-secondary)]">실제 시간 (분)</span>
                <input
                  type="number"
                  min={0}
                  max={600}
                  placeholder={String(isLightMode ? dayPlan.run.lightTargetMinutes : dayPlan.run.targetMinutesMin)}
                  value={dayLog.run.actualMinutes ?? ''}
                  onChange={(e) =>
                    updateRun({ actualMinutes: e.target.value === '' ? null : Math.max(0, Number(e.target.value)) })
                  }
                  className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </label>

              <label className="space-y-1">
                <span className="type-sm font-medium text-[var(--text-secondary)]">체감 강도 RPE (1~10)</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  placeholder="예: 3"
                  value={dayLog.run.rpe ?? ''}
                  onChange={(e) =>
                    updateRun({ rpe: e.target.value === '' ? null : Math.min(10, Math.max(1, Number(e.target.value))) })
                  }
                  className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </label>
            </div>

            {/* Outdoor D+ & D- (separate fields, never auto-infer D- = D+) */}
            {hasOutdoorGain && (
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="type-sm font-medium text-[var(--text-secondary)]">실외 상승 D+ (m)</span>
                  <input
                    type="number"
                    min={0}
                    placeholder={dayPlan.run.outdoorGainMinM !== null ? `${dayPlan.run.outdoorGainMinM}` : '0'}
                    value={dayLog.run.outdoorGainM ?? ''}
                    onChange={(e) =>
                      updateRun({ outdoorGainM: e.target.value === '' ? null : Math.max(0, Number(e.target.value)) })
                    }
                    className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </label>

                {isTrailMode && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="type-sm font-medium text-[var(--text-secondary)]">실외 하강 D- (m)</span>
                      <label className="inline-flex items-center gap-1 type-sm text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={dayLog.run.outdoorLossUnknown}
                          onChange={(e) =>
                            updateRun({
                              outdoorLossUnknown: e.target.checked,
                              outdoorLossM: e.target.checked ? null : dayLog.run.outdoorLossM,
                            })
                          }
                          className="h-3.5 w-3.5 accent-[var(--accent-sage)]"
                        />
                        <span>모름</span>
                      </label>
                    </div>
                    <input
                      type="number"
                      min={0}
                      disabled={dayLog.run.outdoorLossUnknown}
                      placeholder={dayLog.run.outdoorLossUnknown ? '미확인 (증량 보류)' : '실제 하강량'}
                      value={dayLog.run.outdoorLossM ?? ''}
                      onChange={(e) =>
                        updateRun({ outdoorLossM: e.target.value === '' ? null : Math.max(0, Number(e.target.value)) })
                      }
                      className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 type-body font-semibold text-[var(--text-primary)] disabled:opacity-50 focus:border-[var(--accent-sage)] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Treadmill climb minutes + incline % (separate from outdoor D+) */}
            {hasTreadmill && !isLightMode && (
              <div className="space-y-2 rounded-xl bg-[var(--bg-page)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="type-sm font-semibold text-[var(--text-primary)]">
                    트레드밀 실내 상승 (실외 다운힐과 분리 저장)
                  </span>
                  {dayPlan.run.treadmillMinutes && dayPlan.run.treadmillInclinePctDefault && (
                    <button
                      type="button"
                      onClick={() =>
                        updateRun({
                          treadmillClimbMinutes: dayPlan.run.treadmillMinutes,
                          treadmillInclinePct: dayPlan.run.treadmillInclinePctDefault,
                        })
                      }
                      className="ui-transition rounded-lg bg-[var(--bg-sage-soft)] px-2.5 py-1 type-sm font-semibold text-[var(--accent-sage)]"
                    >
                      계획값 적용
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="type-sm text-[var(--text-secondary)]">상승 시간 (분)</span>
                    <input
                      type="number"
                      min={0}
                      placeholder={String(dayPlan.run.treadmillMinutes ?? 15)}
                      value={dayLog.run.treadmillClimbMinutes ?? ''}
                      onChange={(e) =>
                        updateRun({
                          treadmillClimbMinutes: e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="type-sm text-[var(--text-secondary)]">경사율 (%)</span>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={20}
                      placeholder={String(dayPlan.run.treadmillInclinePctDefault ?? 5)}
                      value={dayLog.run.treadmillInclinePct ?? ''}
                      onChange={(e) =>
                        updateRun({
                          treadmillInclinePct: e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Required 1-tap In-Session Pain Change for Running */}
            <div className="space-y-2">
              <span className="type-sm font-semibold text-[var(--text-primary)]">
                러닝 중 통증 변화 (필수 1탭)
              </span>
              <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1" role="radiogroup" aria-label="러닝 중 통증 변화">
                {painChangeOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={dayLog.run.inSessionPainChange === opt.id}
                    onClick={() => updateRun({ inSessionPainChange: opt.id })}
                    className={`ui-transition rounded-lg px-2 py-2 type-sm font-semibold ${
                      dayLog.run.inSessionPainChange === opt.id
                        ? opt.id === 'plus_two_or_function'
                          ? 'bg-[var(--status-red-text)] text-white'
                          : opt.id === 'plus_one'
                            ? 'bg-[var(--status-yellow-bg)] text-[var(--status-yellow-text)]'
                            : 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {dayLog.run.inSessionPainChange === 'plus_two_or_function' && (
                <div className="flex items-start gap-2 rounded-xl bg-[var(--status-red-bg)] px-3.5 py-2.5 text-[var(--status-red-text)]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p className="type-sm font-medium">
                    운동 중 통증이 +2점 이상 올라가거나 보행이 변하면 즉시 러닝을 중단하고 내일 아침 재평가하세요.
                  </p>
                </div>
              )}
            </div>

            {/* Fuel / Gut Training Card (Auto-shown for 90+ min runs) */}
            {showFuelCard && (
              <div className="space-y-3 rounded-xl bg-[var(--bg-terracotta-soft)] p-4">
                <div className="flex items-center gap-2 text-[var(--accent-terracotta)]">
                  <Utensils className="h-4 w-4" aria-hidden="true" />
                  <span className="type-body font-bold">90분+ 보급 · 위장(Gut) 훈련 기록</span>
                </div>
                <p className="type-sm text-[var(--text-secondary)]">
                  {weekPlan.fuelGuide} (갈증·기온 반영 수분 0.4~0.8L/h 참고, 과음 금지)
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  <label className="space-y-1">
                    <span className="type-sm text-[var(--text-secondary)]">탄수화물 g/h</span>
                    <input
                      type="number"
                      min={0}
                      max={150}
                      placeholder="예: 45"
                      value={dayLog.run.fuelGramsPerHour ?? ''}
                      onChange={(e) =>
                        updateRun({
                          fuelGramsPerHour: e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 type-body font-semibold text-[var(--text-primary)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="type-sm text-[var(--text-secondary)]">수분 ml/h</span>
                    <input
                      type="number"
                      step="50"
                      min={0}
                      max={2000}
                      placeholder="예: 500"
                      value={dayLog.run.fluidMlPerHour ?? ''}
                      onChange={(e) =>
                        updateRun({
                          fluidMlPerHour: e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 type-body font-semibold text-[var(--text-primary)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="type-sm text-[var(--text-secondary)]">위장 불편 0~10</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      placeholder="0"
                      value={dayLog.run.giSymptomScore ?? ''}
                      onChange={(e) =>
                        updateRun({
                          giSymptomScore:
                            e.target.value === '' ? null : Math.min(10, Math.max(0, Number(e.target.value))),
                        })
                      }
                      className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 type-body font-semibold text-[var(--text-primary)]"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Optional Distance & Memo disclosure */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowOptionalRunFields((v) => !v)}
                className="type-sm font-semibold text-[var(--accent-sage)] inline-flex items-center gap-1"
              >
                {showOptionalRunFields ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                <span>거리(km) · 메모 {dayLog.run.memo || dayLog.run.distanceKm ? '(입력됨)' : '추가'}</span>
              </button>
              {!showFuelCard && (
                <button
                  type="button"
                  onClick={() => setShowFuelManual(true)}
                  className="type-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-terracotta)]"
                >
                  + 보급·위장 기록 열기
                </button>
              )}
            </div>

            {showOptionalRunFields && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="type-sm text-[var(--text-secondary)]">실외 거리 (km · 선택)</span>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    placeholder="예: 8.5"
                    value={dayLog.run.distanceKm ?? ''}
                    onChange={(e) =>
                      updateRun({ distanceKm: e.target.value === '' ? null : Math.max(0, Number(e.target.value)) })
                    }
                    className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 type-body text-[var(--text-primary)]"
                  />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="type-sm text-[var(--text-secondary)]">한 줄 메모 (장비·양말·물집·날씨 등)</span>
                  <input
                    type="text"
                    value={dayLog.run.memo}
                    onChange={(e) => updateRun({ memo: e.target.value })}
                    placeholder="오늘 느낌이나 체크할 점을 가볍게 기록하세요"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 type-body text-[var(--text-primary)]"
                  />
                </label>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section 3: Strength Training A or B */}
      {dayPlan.strengthType && dayPlan.exercises.length > 0 && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="p-5 space-y-2 border-b border-[var(--border-subtle)]">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[var(--accent-sage)] type-sm font-semibold">
                  <Dumbbell className="h-4 w-4" aria-hidden="true" />
                  <span>스트렝스 {dayPlan.strengthType} · 세트 체크 시 휴식 타이머 자동 시작</span>
                </div>
                <h2 className="type-heading text-[var(--text-primary)]">{dayPlan.strengthTitle}</h2>
              </div>

              <button
                type="button"
                onClick={() => updateStrength({ completed: !dayLog.strength.completed })}
                className={`ui-transition inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 type-sm font-bold shrink-0 ${
                  dayLog.strength.completed
                    ? 'bg-[var(--accent-sage)] text-white'
                    : 'border border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--accent-sage)]'
                }`}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{dayLog.strength.completed ? '완료됨' : '완료 체크'}</span>
              </button>
            </div>
            {dayPlan.strengthSeparationNote && (
              <p className="type-sm text-[var(--text-secondary)]">{dayPlan.strengthSeparationNote}</p>
            )}
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {dayPlan.exercises.map((ex) => {
              const effectiveSets = isLightMode ? ex.lightSets : ex.sets;
              if (effectiveSets === 0) {
                return (
                  <div key={ex.id} className="px-5 py-3.5 bg-[var(--bg-page)] text-[var(--text-secondary)] type-sm">
                    {ex.name} · {ex.lightNote}
                  </div>
                );
              }

              const autoLoad = computeAutoLoadTarget(
                ex,
                weekPlan,
                selectedDayIndex,
                dayPlan.strengthType,
                profile,
                safety,
                allLogs,
                isLightMode
              );
              const defaultWeight = ex.isBodyweight
                ? null
                : (autoLoad.targetWeightKg ?? lastWeights[ex.id] ?? null);
              const exLog = ensureExerciseLog(dayLog, ex.id, effectiveSets, defaultWeight);
              const isCueOpen = openExerciseCue === ex.id;

              const autoBannerClass =
                autoLoad.mode === 'step_up'
                  ? 'bg-[var(--bg-sage-soft)] text-[var(--accent-sage)]'
                  : autoLoad.mode === 'deload' ||
                      autoLoad.mode === 'light' ||
                      autoLoad.mode === 'hold_safety' ||
                      autoLoad.mode === 'hold_trail'
                    ? 'bg-[var(--status-yellow-bg)] text-[var(--status-yellow-text)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]';

              return (
                <div key={ex.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <h3 className="type-body font-bold text-[var(--text-primary)]">{ex.name}</h3>
                      <p className="type-sm text-[var(--text-secondary)] tabular-nums">
                        {effectiveSets}세트 · {ex.repsLabel} · 템포 {ex.tempo} · {ex.targetRir} · 휴식 {ex.restSeconds}초
                      </p>
                      {isLightMode && (
                        <p className="type-sm font-medium text-[var(--status-yellow-text)]">{ex.lightNote}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onStartTimer(`${ex.name} 휴식`, ex.restSeconds)}
                        className="ui-transition rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] p-2 text-[var(--accent-sage)] hover:border-[var(--accent-sage)]"
                        aria-label={`${ex.name} 휴식 타이머 시작`}
                      >
                        <Timer className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenExerciseCue(isCueOpen ? null : ex.id)}
                        className="ui-transition rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1.5 type-sm font-medium text-[var(--text-secondary)]"
                      >
                        {isCueOpen ? '닫기' : '자세·대체'}
                      </button>
                    </div>
                  </div>

                  {/* Hybrid Double Progression Auto-Target Banner */}
                  {!ex.isBodyweight && (
                    <div className={`rounded-xl px-3.5 py-2.5 space-y-0.5 ${autoBannerClass}`}>
                      <div className="flex items-center gap-1.5 type-sm font-bold tabular-nums">
                        <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{autoLoad.headline}</span>
                      </div>
                      <p className="type-sm opacity-90">{autoLoad.reason}</p>
                    </div>
                  )}

                  {isCueOpen && (
                    <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5 space-y-2 type-sm">
                      <ul className="space-y-1 text-[var(--text-primary)] list-disc pl-4">
                        {ex.cues.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                      <p className="text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">
                        <strong>안전 대체 동작:</strong> {ex.alternative}
                      </p>
                    </div>
                  )}

                  {/* Set Rows */}
                  <div className="space-y-2">
                    {exLog.sets.map((s, setIdx) => (
                      <div key={setIdx} className="grid grid-cols-[2.25rem_1fr_1fr_2.75rem] items-center gap-2">
                        <span className="tabular-nums type-sm font-semibold text-[var(--text-secondary)]">
                          {setIdx + 1}세트
                        </span>
                        <div className="relative">
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            placeholder={ex.isBodyweight ? '맨몸' : defaultWeight !== null ? String(defaultWeight) : '무게'}
                            value={s.weightKg ?? ''}
                            onChange={(e) =>
                              handleSetChange(ex, effectiveSets, setIdx, autoLoad.targetWeightKg, {
                                weightKg: e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                              })
                            }
                            aria-label={`${ex.name} ${setIdx + 1}세트 무게 kg`}
                            className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 pr-8 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                          />
                          {!ex.isBodyweight || s.weightKg !== null ? (
                            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 type-sm text-[var(--text-secondary)]">
                              kg
                            </span>
                          ) : null}
                        </div>
                        <div className="relative">
                          <input
                            type="number"
                            min={0}
                            placeholder={String(autoLoad.targetReps)}
                            value={s.reps ?? ''}
                            onChange={(e) =>
                              handleSetChange(ex, effectiveSets, setIdx, autoLoad.targetWeightKg, {
                                reps: e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                              })
                            }
                            aria-label={`${ex.name} ${setIdx + 1}세트 횟수`}
                            className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 pr-8 type-body font-semibold text-[var(--text-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                          />
                          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 type-sm text-[var(--text-secondary)]">
                            회
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleSetChange(ex, effectiveSets, setIdx, autoLoad.targetWeightKg, {
                              completed: !s.completed,
                              reps: !s.completed && s.reps === null ? autoLoad.targetReps : s.reps,
                            })
                          }
                          aria-label={`${ex.name} ${setIdx + 1}세트 완료`}
                          className={`ui-transition flex h-10 w-10 items-center justify-center rounded-xl ${
                            s.completed
                              ? 'bg-[var(--accent-sage)] text-white'
                              : 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                          }`}
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Per-exercise Last-Set Effort (for safe weight progression eligibility) */}
                  {ex.progressionEligible && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1">
                        {(
                          [
                            { id: 'target_rir_met', label: '목표 여유(RIR)' },
                            { id: 'hard', label: '약간 버거움' },
                            { id: 'near_failure', label: '실패 근접' },
                          ] as Array<{ id: LastSetEffort; label: string }>
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              handleExerciseMeta(ex, effectiveSets, autoLoad.targetWeightKg, {
                                lastSetEffort: opt.id,
                              })
                            }
                            className={`ui-transition rounded-lg px-2.5 py-1 type-sm font-semibold ${
                              exLog.lastSetEffort === opt.id
                                ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                                : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      <label className="inline-flex items-center gap-1.5 type-sm font-medium text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={exLog.goodForm === true}
                          onChange={(e) =>
                            handleExerciseMeta(ex, effectiveSets, autoLoad.targetWeightKg, {
                              goodForm: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-[var(--accent-sage)]"
                        />
                        <span>좋은 자세 유지</span>
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Strength Session Pain Change & Effort Summary */}
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)] p-5 space-y-3">
            <div className="space-y-2">
              <span className="type-sm font-semibold text-[var(--text-primary)]">
                근력 운동 중 통증 변화 (필수 1탭)
              </span>
              <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1">
                {painChangeOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateStrength({ inSessionPainChange: opt.id })}
                    className={`ui-transition rounded-lg px-2 py-2 type-sm font-semibold ${
                      dayLog.strength.inSessionPainChange === opt.id
                        ? opt.id === 'plus_two_or_function'
                          ? 'bg-[var(--status-red-text)] text-white'
                          : opt.id === 'plus_one'
                            ? 'bg-[var(--status-yellow-bg)] text-[var(--status-yellow-text)]'
                            : 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            {dayLog.strength.inSessionPainChange === 'plus_two_or_function' && (
              <div className="flex items-start gap-2 rounded-xl bg-[var(--status-red-bg)] px-3.5 py-2.5 text-[var(--status-red-text)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="type-sm font-medium">
                  운동 중 통증이 +2점 이상 상승했습니다. 남은 하체 세트는 멈추고 내일 아침 계단 반응을 먼저 확인하세요.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section 4: Science Rationale & Form Cues Accordion */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowScience((v) => !v)}
          className="ui-transition flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[var(--bg-page)]"
          aria-expanded={showScience}
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[var(--accent-sage)] shrink-0" aria-hidden="true" />
            <div>
              <h2 className="type-body font-bold text-[var(--text-primary)]">
                왜 이 훈련을 할까요? · 자세 큐잉 & 과학 근거
              </h2>
              <p className="type-sm text-[var(--text-secondary)]">{scienceTip.headline}</p>
            </div>
          </div>
          {showScience ? (
            <ChevronUp className="h-5 w-5 text-[var(--text-secondary)] shrink-0" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[var(--text-secondary)] shrink-0" />
          )}
        </button>

        {showScience && (
          <div className="border-t border-[var(--border-subtle)] p-5 space-y-4">
            <p className="type-body text-[var(--text-primary)]">{scienceTip.why}</p>

            <div className="space-y-1.5">
              <h3 className="type-sm font-bold text-[var(--accent-sage)]">무릎 보호 · 내리막 핵심 큐잉</h3>
              <ul className="space-y-1.5 type-body text-[var(--text-secondary)] list-disc pl-5">
                {scienceTip.cues.map((cue, idx) => (
                  <li key={idx}>{cue}</li>
                ))}
              </ul>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-[var(--bg-subtle)] px-3.5 py-3 text-[var(--text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="type-sm">
                <strong>근거 해석 시 참고:</strong> {scienceTip.limitation}
              </p>
            </div>

            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <h3 className="type-sm font-bold text-[var(--text-primary)]">참고 출처 (검토일 2026-12-15)</h3>
              <ul className="space-y-2">
                {scienceTip.citationIds.map((cid) => {
                  const cite = SCIENCE_CITATIONS[cid];
                  if (!cite) return null;
                  return (
                    <li key={cid} className="type-sm text-[var(--text-secondary)]">
                      <a
                        href={cite.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--accent-sage)] underline-offset-2 hover:underline"
                      >
                        <span>
                          [{cite.evidenceType} · {cite.year}] {cite.label}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                      <p className="mt-0.5">{cite.limitation}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
