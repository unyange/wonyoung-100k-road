import { DEFAULT_WEIGHT_INCREMENTS } from '../data/program';
import type {
  AutoLoadTarget,
  DayLog,
  ExercisePrescription,
  SafetyEvaluation,
  UserProfile,
  WeekPlan,
  WeightExerciseKey,
} from '../types/training';

export const WEIGHT_EXERCISE_META: Array<{
  key: WeightExerciseKey;
  label: string;
  hint: string;
  incrementOptions: number[];
  isLowerMain: boolean;
}> = [
  {
    key: 'ex_a_squat',
    label: '스쿼트 (바벨/고블릿)',
    hint: '예: 30kg',
    incrementOptions: [2.5, 5],
    isLowerMain: true,
  },
  {
    key: 'ex_b_rdl',
    label: '루마니안 데드리프트 (RDL)',
    hint: '예: 35kg (화요일 보조는 ~80% 자동 연동)',
    incrementOptions: [2.5, 5],
    isLowerMain: true,
  },
  {
    key: 'ex_b_bss',
    label: '불가리안 스플릿 스쿼트',
    hint: '예: 10kg (덤벨 합계 또는 한 손 기준 통일)',
    incrementOptions: [2, 4, 5],
    isLowerMain: true,
  },
  {
    key: 'ex_a_shoulder',
    label: '어깨 운동 (덤벨)',
    hint: '예: 6kg',
    incrementOptions: [1, 2],
    isLowerMain: false,
  },
  {
    key: 'ex_b_row',
    label: '로우 (케이블/덤벨)',
    hint: '예: 20kg',
    incrementOptions: [2.5, 5],
    isLowerMain: false,
  },
  {
    key: 'ex_b_triceps',
    label: '삼두 운동 (케이블)',
    hint: '예: 12.5kg',
    incrementOptions: [2.5, 5],
    isLowerMain: false,
  },
];

export function isWeightExerciseKey(id: string): id is WeightExerciseKey {
  return (
    id === 'ex_a_squat' ||
    id === 'ex_b_bss' ||
    id === 'ex_b_rdl' ||
    id === 'ex_a_shoulder' ||
    id === 'ex_b_row' ||
    id === 'ex_b_triceps'
  );
}

function roundToStep(value: number, step: number): number {
  if (step <= 0) return Math.round(value * 2) / 2;
  const rounded = Math.round(value / step) * step;
  return Math.max(step, Math.round(rounded * 10) / 10);
}

function computeDeloadWeight(workingWeight: number, step: number): number {
  // Drop ~15%, snapped down to equipment increment, at least 1 step lower if possible
  const raw = workingWeight * 0.85;
  const snapped = Math.floor(raw / step) * step;
  const dropped = Math.min(workingWeight - step, snapped);
  return Math.max(step, Math.round(dropped * 10) / 10);
}

function getProjectedPhaseSteps(phaseNumber: number, isLowerMain: boolean): number {
  if (isLowerMain) {
    // Phase 1: +0, Phase 2: +1, Phase 3: +2, Phase 4: +3, Phase 5: +3 (hold)
    if (phaseNumber <= 1) return 0;
    if (phaseNumber === 2) return 1;
    if (phaseNumber === 3) return 2;
    return 3;
  }
  // Upper body progresses slightly more gradually: 0 -> +1 -> +1 -> +2 -> +2
  if (phaseNumber <= 1) return 0;
  if (phaseNumber <= 3) return 1;
  return 2;
}

export function getProjectedWeightCurve(
  key: WeightExerciseKey,
  baseWeight: number | null,
  increment: number
): Array<{ label: string; weightKg: number; isDeload?: boolean }> {
  if (baseWeight === null || baseWeight <= 0) return [];
  const meta = WEIGHT_EXERCISE_META.find((m) => m.key === key);
  const isLower = meta?.isLowerMain ?? true;

  const p1 = baseWeight;
  const p2 = baseWeight + getProjectedPhaseSteps(2, isLower) * increment;
  const p3 = baseWeight + getProjectedPhaseSteps(3, isLower) * increment;
  const p4 = baseWeight + getProjectedPhaseSteps(4, isLower) * increment;
  const d4 = computeDeloadWeight(p1, increment);

  return [
    { label: '1~3주', weightKg: p1 },
    { label: '4주 회복', weightKg: d4, isDeload: true },
    { label: '5~7주', weightKg: p2 },
    { label: '9~11주', weightKg: p3 },
    { label: '13~15주', weightKg: p4 },
  ];
}

/**
 * Computes hybrid Double Progression target load & reps for a given exercise on a specific week/day.
 * - Uses prior completed non-deload logs when available (real-time reactive double progression).
 * - Falls back to initial starting weight + periodized phase projection for future/unlogged weeks.
 * - Automatically applies deload (-15% snapped to equipment step), trail-week hold, and safety/light guards.
 */
export function computeAutoLoadTarget(
  ex: ExercisePrescription,
  weekPlan: WeekPlan,
  dayIndex: number,
  strengthType: 'A' | 'B' | null,
  profile: UserProfile,
  safety: SafetyEvaluation,
  allLogs: Record<string, DayLog>,
  isLightMode: boolean
): AutoLoadTarget {
  if (ex.isBodyweight) {
    return {
      exerciseId: ex.id,
      targetWeightKg: null,
      targetReps: ex.repsUpper,
      incrementKg: 0,
      mode: 'baseline',
      headline: `맨몸 목표 · ${ex.repsLabel}`,
      reason: '맨몸으로 자세와 가동범위를 먼저 완성하고, Phase 3부터 한 발 맨몸으로 난이도를 높입니다.',
      isFromHistory: false,
    };
  }

  // Tuesday light RDL links automatically to ~80% of main RDL target
  const isLightRdl = ex.id === 'ex_a_rdl_light';
  const lookupKey: WeightExerciseKey | null = isLightRdl
    ? 'ex_b_rdl'
    : isWeightExerciseKey(ex.id)
      ? ex.id
      : null;

  const step = lookupKey
    ? profile.weightIncrements?.[lookupKey] ?? DEFAULT_WEIGHT_INCREMENTS[lookupKey]
    : 2.5;
  const baseWeight = lookupKey ? profile.startingWeights?.[lookupKey] ?? null : null;
  const meta = lookupKey ? WEIGHT_EXERCISE_META.find((m) => m.key === lookupKey) : undefined;
  const isLowerMain = meta?.isLowerMain ?? true;

  // Gather prior chronological completed sessions strictly BEFORE (weekPlan.weekNumber, dayIndex)
  const historyKey = isLightRdl ? 'ex_b_rdl' : ex.id;
  const priorLogs = Object.values(allLogs)
    .filter((log) => {
      if (log.weekNumber > weekPlan.weekNumber) return false;
      if (log.weekNumber === weekPlan.weekNumber && log.dayIndex >= dayIndex) return false;
      const exLog = log.strength.exercises[historyKey];
      if (!exLog) return false;
      return exLog.sets.some((s) => s.completed && s.weightKg !== null && s.weightKg > 0);
    })
    .sort((a, b) =>
      a.weekNumber !== b.weekNumber ? a.weekNumber - b.weekNumber : a.dayIndex - b.dayIndex
    );

  // Find latest non-deload session so deload weeks don't reset working weight downward
  const isDeloadWeekNum = (w: number) => w === 4 || w === 8 || w === 12 || w === 16 || w === 19 || w === 20;
  const priorNonDeloadLogs = priorLogs.filter((l) => !isDeloadWeekNum(l.weekNumber));
  const latestWorkingLog = priorNonDeloadLogs[priorNonDeloadLogs.length - 1] ?? priorLogs[priorLogs.length - 1];

  let workingWeight: number | null = null;
  let isFromHistory = false;
  let lastAllSetsAtUpper = false;
  let lastEffortGood = false;
  let lastPainClean = true;
  let lastMinReps: number | null = null;

  if (latestWorkingLog) {
    const exLog = latestWorkingLog.strength.exercises[historyKey];
    const completedSets = exLog.sets.filter((s) => s.completed && s.weightKg !== null && s.weightKg > 0);
    const weights = completedSets.map((s) => s.weightKg as number);
    workingWeight = Math.max(...weights);
    isFromHistory = true;

    const repsList = completedSets
      .map((s) => s.reps)
      .filter((r): r is number => r !== null && r > 0);
    lastMinReps = repsList.length > 0 ? Math.min(...repsList) : null;

    // Compare against exercise upper rep bound (for same-phase continuity)
    lastAllSetsAtUpper =
      completedSets.length >= exLog.sets.length &&
      repsList.length >= completedSets.length &&
      repsList.every((r) => r >= ex.repsUpper);

    // If user didn't touch effort/form checkboxes, treat only explicit near_failure/bad form as blocker
    lastEffortGood =
      exLog.lastSetEffort !== 'near_failure' &&
      exLog.lastSetEffort !== 'hard' &&
      exLog.goodForm !== false;

    lastPainClean =
      latestWorkingLog.strength.inSessionPainChange !== 'plus_one' &&
      latestWorkingLog.strength.inSessionPainChange !== 'plus_two_or_function' &&
      latestWorkingLog.preCheck.evaluatedStatus !== 'yellow' &&
      latestWorkingLog.preCheck.evaluatedStatus !== 'red';
  }

  // Case 1: Neither starting weight nor prior history exists
  if (workingWeight === null && (baseWeight === null || baseWeight <= 0)) {
    return {
      exerciseId: ex.id,
      targetWeightKg: null,
      targetReps: ex.repsLower,
      incrementKg: step,
      mode: 'unset',
      headline: `기준 무게 미설정 (증량 단위 +${step}kg)`,
      reason: '설정 탭에서 시작 무게를 넣거나 아래 1세트에 오늘 무게를 입력하면 다음부터 자동 점진 계산됩니다.',
      isFromHistory: false,
    };
  }

  // Helper to apply Tuesday light RDL scaling (~80% of main RDL, snapped to step, at least 1 step lighter)
  const formatLightRdl = (mainWeight: number): number => {
    const scaled = roundToStep(mainWeight * 0.8, step);
    return Math.max(step, Math.min(mainWeight - step, scaled));
  };

  // Case 2: No prior history yet -> use initial starting weight + periodized phase projection
  if (!isFromHistory && baseWeight !== null) {
    const phaseSteps = getProjectedPhaseSteps(weekPlan.phaseNumber, isLowerMain);
    const projectedMain = Math.round((baseWeight + phaseSteps * step) * 10) / 10;
    const baseForToday = isLightRdl ? formatLightRdl(projectedMain) : projectedMain;

    if (weekPlan.isDeload) {
      const deloadKg = computeDeloadWeight(baseForToday, step);
      return {
        exerciseId: ex.id,
        targetWeightKg: deloadKg,
        targetReps: ex.repsLower,
        incrementKg: step,
        mode: 'deload',
        headline: `회복주 자동 감량 · ${deloadKg}kg × ${ex.repsLower}회`,
        reason: `회복주(Deload)이므로 기준 무게(${baseForToday}kg)에서 약 15%(-${Math.round((baseForToday - deloadKg) * 10) / 10}kg) 낮춰 피로를 해소합니다.`,
        isFromHistory: false,
      };
    }

    if (isLightMode || safety.status === 'yellow' || safety.status === 'red') {
      const safeKg = computeDeloadWeight(baseForToday, step);
      return {
        exerciseId: ex.id,
        targetWeightKg: safeKg,
        targetReps: ex.repsLower,
        incrementKg: step,
        mode: isLightMode ? 'light' : 'hold_safety',
        headline: `경량 보호 · ${safeKg}kg × ${ex.repsLower}회`,
        reason: '컨디션 주의 또는 경량 모드이므로 평소보다 1단계 가볍게 유지합니다.',
        isFromHistory: false,
      };
    }

    if (isLightRdl) {
      return {
        exerciseId: ex.id,
        targetWeightKg: baseForToday,
        targetReps: ex.repsLower,
        incrementKg: step,
        mode: 'baseline',
        headline: `보조 자동 목표 · ${baseForToday}kg × ${ex.repsLower}~${ex.repsUpper}회`,
        reason: `목요일 메인 RDL(${projectedMain}kg)의 약 80%로 자동 연동된 화요일 균형 세트입니다.`,
        isFromHistory: false,
      };
    }

    return {
      exerciseId: ex.id,
      targetWeightKg: baseForToday,
      targetReps: ex.repsLower,
      incrementKg: step,
      mode: phaseSteps > 0 ? 'step_up' : 'baseline',
      headline:
        phaseSteps > 0
          ? `예상 자동 목표 · ${baseForToday}kg × ${ex.repsLower}회 시작 (+${phaseSteps * step}kg)`
          : `초기 시작 목표 · ${baseForToday}kg × ${ex.repsLower}회 시작`,
      reason:
        phaseSteps > 0
          ? `시작 무게(${baseWeight}kg) 기준 Phase ${weekPlan.phaseNumber} 반복 구간에 맞춰 자동 배정되었습니다. 이전 기록이 쌓이면 실제 수행에 맞춰 실시간 재계산됩니다.`
          : `초기 세팅 무게(${baseWeight}kg)에서 하단(${ex.repsLower}회)→상단(${ex.repsUpper}회)을 채우면 다음 +${step}kg 자동 증량됩니다.`,
      isFromHistory: false,
    };
  }

  // Case 3: Reactive Hybrid Double Progression based on actual prior completed weight
  const prevMainWeight = workingWeight as number;
  const effectiveBase = isLightRdl ? formatLightRdl(prevMainWeight) : prevMainWeight;

  // Guard 1: Deload week
  if (weekPlan.isDeload) {
    const deloadKg = computeDeloadWeight(effectiveBase, step);
    return {
      exerciseId: ex.id,
      targetWeightKg: deloadKg,
      targetReps: ex.repsLower,
      incrementKg: step,
      mode: 'deload',
      headline: `회복주 자동 감량 · ${deloadKg}kg × ${ex.repsLower}회`,
      reason: `직전 수행 무게(${effectiveBase}kg)에서 회복주 감량(-${Math.round((effectiveBase - deloadKg) * 10) / 10}kg)이 자동 적용되었습니다.`,
      isFromHistory: true,
    };
  }

  // Guard 2: Light mode or Yellow/Red safety status
  if (isLightMode || safety.status === 'yellow' || safety.status === 'red') {
    const safeKg = isLightMode ? computeDeloadWeight(effectiveBase, step) : effectiveBase;
    return {
      exerciseId: ex.id,
      targetWeightKg: safeKg,
      targetReps: ex.repsLower,
      incrementKg: step,
      mode: isLightMode ? 'light' : 'hold_safety',
      headline: isLightMode
        ? `경량 보호 · ${safeKg}kg × ${ex.repsLower}회`
        : `안전 유지 · ${safeKg}kg (증량 보류)`,
      reason: '무릎/컨디션 주의 상태이므로 증량을 멈추고 안전 무게로 유지합니다.',
      isFromHistory: true,
    };
  }

  // Guard 3: Tuesday light RDL follows main RDL (~80%)
  if (isLightRdl) {
    return {
      exerciseId: ex.id,
      targetWeightKg: effectiveBase,
      targetReps: ex.repsLower,
      incrementKg: step,
      mode: 'baseline',
      headline: `보조 자동 목표 · ${effectiveBase}kg × ${ex.repsLower}~${ex.repsUpper}회`,
      reason: `직전 메인 RDL(${prevMainWeight}kg)의 약 80%로 자동 설정되었습니다.`,
      isFromHistory: true,
    };
  }

  // Guard 4: Mountain trail week Thursday lower-body hold
  if (weekPlan.isTrailWeek && strengthType === 'B' && isLowerMain) {
    return {
      exerciseId: ex.id,
      targetWeightKg: effectiveBase,
      targetReps: ex.repsLower,
      incrementKg: step,
      mode: 'hold_trail',
      headline: `산악 주간 유지 · ${effectiveBase}kg × ${ex.repsLower}회`,
      reason: '토요일 산악 롱런이 예정된 주간이므로 중량 증량을 보류하고 직전 무게를 가볍게 유지합니다.',
      isFromHistory: true,
    };
  }

  // Double Progression Step-Up Check:
  // If user completed all sets at >= repsUpper with good form/RIR and clean pain, step up +step & reset reps to repsLower!
  const canStepUp =
    lastAllSetsAtUpper &&
    lastEffortGood &&
    lastPainClean &&
    safety.status !== 'conditional_green' &&
    weekPlan.weekNumber <= 17;

  if (canStepUp) {
    const nextWeight = Math.round((effectiveBase + step) * 10) / 10;
    return {
      exerciseId: ex.id,
      targetWeightKg: nextWeight,
      targetReps: ex.repsLower,
      incrementKg: step,
      mode: 'step_up',
      headline: `자동 증량 +${step}kg · ${nextWeight}kg × ${ex.repsLower}회 시작`,
      reason: `직전 ${effectiveBase}kg에서 목표 상단(${ex.repsUpper}회)과 좋은 컨디션을 달성해 +${step}kg 증량하고 반복수를 하단(${ex.repsLower}회)으로 리셋합니다.`,
      isFromHistory: true,
    };
  }

  // Otherwise: Rep progression at same weight (Double Progression step 1)
  const nextReps =
    lastMinReps !== null
      ? Math.min(ex.repsUpper, Math.max(ex.repsLower, lastMinReps + 1))
      : ex.repsLower;

  const holdNote = !lastPainClean
    ? '직전 세션에 통증 변화가 있어 무게를 유지합니다.'
    : !lastEffortGood
      ? '직전 세션이 버거웠거나 자세 체크가 부족해 같은 무게에서 여유를 먼저 다집니다.'
      : `이번 세션에서 모든 세트 ${ex.repsUpper}회를 달성하면 다음 세션에 +${step}kg 자동 증량됩니다.`;

  return {
    exerciseId: ex.id,
    targetWeightKg: effectiveBase,
    targetReps: nextReps,
    incrementKg: step,
    mode: 'reps_build',
    headline: `반복수 점진 · ${effectiveBase}kg × ${nextReps}회 목표`,
    reason: holdNote,
    isFromHistory: true,
  };
}
