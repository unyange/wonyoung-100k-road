import { SAFETY_RULE_VERSION } from '../data/science';
import { getNextDayKey } from '../data/program';
import type {
  DayLog,
  DayPlan,
  PreCheckLog,
  ProgressionRecommendation,
  SafetyEvaluation,
  SwapGuardrailResult,
  UserProfile,
  WeekPlan,
} from '../types/training';

export function evaluatePreCheckSafety(
  preCheck: PreCheckLog,
  profile: UserProfile,
  dayLog?: DayLog
): SafetyEvaluation {
  const reasons: string[] = [];

  // Check if nothing was explicitly confirmed yet (null vs 0 discipline)
  const isUnchecked =
    preCheck.morningFunction === null &&
    preCheck.painScore === null &&
    preCheck.condition === null &&
    preCheck.redFlagSwellingLocking === null &&
    preCheck.redFlagFeverOrSharp === null;

  // In-session escalation check (if already recorded today)
  const inSessionEscalated =
    dayLog?.run.inSessionPainChange === 'plus_two_or_function' ||
    dayLog?.strength.inSessionPainChange === 'plus_two_or_function';

  const inSessionMild =
    dayLog?.run.inSessionPainChange === 'plus_one' ||
    dayLog?.strength.inSessionPainChange === 'plus_one';

  if (isUnchecked && !inSessionEscalated && !inSessionMild) {
    return {
      status: 'unknown',
      label: '확인 전',
      headline: '오늘 운동 전 3초 컨디션 확인이 필요합니다',
      guidance:
        '아직 상태를 입력하지 않아 기본값(통증 0)으로 자동 처리하지 않습니다. "오늘 상태 정상" 1탭으로 확인하거나 현재 상태를 선택해 주세요.',
      recommendLightMode: false,
      progressionAllowed: false,
      reasons: ['오늘 아침 기능·통증 미확인 (확인 전까지 중량 증량 추천 보류)'],
      ruleVersion: SAFETY_RULE_VERSION,
    };
  }

  // RED FLAGS: function breakdown, swelling/locking, fever/sharp pain, pain >= 5
  const isRed =
    preCheck.morningFunction === 'limp_swelling' ||
    preCheck.redFlagSwellingLocking === true ||
    preCheck.redFlagFeverOrSharp === true ||
    (preCheck.painScore !== null && preCheck.painScore >= 5) ||
    inSessionEscalated;

  if (isRed) {
    if (preCheck.morningFunction === 'limp_swelling') {
      reasons.push('절뚝임·붓기 또는 계단 보행 이상이 보고되었습니다.');
    }
    if (preCheck.redFlagSwellingLocking) {
      reasons.push('무릎 붓기·잠김·꺾임 증상이 보고되었습니다.');
    }
    if (preCheck.redFlagFeverOrSharp) {
      reasons.push('날카로운 통증·점점 악화 또는 발열·전신 증상이 보고되었습니다.');
    }
    if (preCheck.painScore !== null && preCheck.painScore >= 5) {
      reasons.push(`현재 통증 수치가 ${preCheck.painScore}/10으로 하체 부하 중단 기준(5 이상)입니다.`);
    }
    if (inSessionEscalated) {
      reasons.push('운동 중 통증이 +2점 이상 올라가거나 보행·자세 변화가 발생했습니다.');
    }

    return {
      status: 'red',
      label: '중단 · 평가 권고',
      headline: '오늘은 러닝과 하체 부하를 멈추고 회복·평가를 우선하세요',
      guidance:
        '통증 숫자보다 기능 저하와 악화가 우선입니다. 열감·발열 동반 붓기나 체중 부하가 어렵다면 기다리지 말고 스포츠의학·물리치료 평가를 받으세요.',
      recommendLightMode: true,
      progressionAllowed: false,
      reasons,
      ruleVersion: SAFETY_RULE_VERSION,
    };
  }

  // YELLOW FLAGS: pain 3-4 (unless evaluated stable tendinopathy), morning stiffness, worse than yesterday, fatigue
  const isEvaluatedStableTendinopathy =
    profile.kneeStatus === 'evaluated_tendinopathy' &&
    preCheck.painScore !== null &&
    preCheck.painScore <= 3 &&
    preCheck.morningFunction === 'normal' &&
    preCheck.worseThanYesterday !== true &&
    !inSessionMild;

  const isYellow =
    preCheck.morningFunction === 'stiff_mild' ||
    preCheck.worseThanYesterday === true ||
    (preCheck.painScore !== null && preCheck.painScore >= 3 && !isEvaluatedStableTendinopathy) ||
    (preCheck.sleepUnder6hConsecutive === true && preCheck.condition === 'tired') ||
    preCheck.condition === 'tired' ||
    inSessionMild;

  if (isYellow) {
    if (preCheck.morningFunction === 'stiff_mild') {
      reasons.push('아침 계단·보행 시 뻣뻣함이나 경미한 불편감이 있습니다.');
    }
    if (preCheck.worseThanYesterday === true) {
      reasons.push('전날보다 오늘 아침 증상·피로가 악화되었습니다 (24시간 규칙).');
    }
    if (preCheck.painScore !== null && preCheck.painScore >= 3) {
      reasons.push(`새 통증 또는 ${preCheck.painScore}/10 통증은 자동 허용하지 않고 경량 조정합니다.`);
    }
    if (preCheck.sleepUnder6hConsecutive && preCheck.condition === 'tired') {
      reasons.push('수면 부족(6시간 미만 연속)과 전신 피로가 겹쳐 회복 우선 모드입니다.');
    } else if (preCheck.condition === 'tired') {
      reasons.push('전신 컨디션이 피곤함으로 표시되어 강도를 낮추는 것을 권고합니다.');
    }
    if (inSessionMild) {
      reasons.push('운동 중 통증이 +1점 상승해 추가 증량을 보류합니다.');
    }

    return {
      status: 'yellow',
      label: '주의 · 경량 대체 권고',
      headline: '인터벌·다운힐·점프를 빼고 경량 모드로 안전하게 소화하세요',
      guidance:
        '평지 이지 시간은 30~50% 줄이거나 저충격 유산소(자전거·걷기 20~40분)로 전환하고, 근력은 세트 절반·RIR 4~5로 가볍게 유지하세요. 48~72시간 지속 시 전문 평가를 권고합니다.',
      recommendLightMode: true,
      progressionAllowed: false,
      reasons,
      ruleVersion: SAFETY_RULE_VERSION,
    };
  }

  // CONDITIONAL GREEN: only for evaluated stable tendinopathy <=3/10 with normal function & baseline recovery
  if (isEvaluatedStableTendinopathy && preCheck.painScore !== null && preCheck.painScore >= 1) {
    return {
      status: 'conditional_green',
      label: '조건부 진행 (유지)',
      headline: '담당 임상가와 정한 범위 내에서 유지하고 오늘 증량은 보류하세요',
      guidance:
        '운동 중 통증이 +2점 이상 오르거나 자세가 바뀌면 즉시 중단하세요. 다음 아침 평소 기준선으로 돌아오는지 24시간 확인이 필요합니다.',
      recommendLightMode: false,
      progressionAllowed: false,
      reasons: ['평가된 안정적 건병증 범위(≤3/10, 보행 정상, 전날 대비 악화 없음)'],
      ruleVersion: SAFETY_RULE_VERSION,
    };
  }

  // GREEN: pain 0-2, normal function, no worsening
  return {
    status: 'green',
    label: '정상 진행',
    headline: '계획된 오늘의 훈련을 편안하게 진행해도 좋습니다',
    guidance:
      '운동 중 통증이 +2점 이상 오르거나 보행·자세가 흔들리면 즉시 경량 모드로 전환하세요. 이 안내 문구는 의료 진단이 아닌 운동 조정 권고입니다.',
    recommendLightMode: false,
    progressionAllowed: preCheck.worseThanYesterday !== true && (preCheck.painScore ?? 0) <= 2,
    reasons: ['아침 보행·계단 정상, 통증 0~2/10, 전날 대비 악화 없음'],
    ruleVersion: SAFETY_RULE_VERSION,
  };
}

/**
 * Evaluates whether swapping two days in a week violates coaching recovery guardrails.
 */
export function evaluateSwapGuardrail(
  orderedDays: DayPlan[],
  indexA: number,
  indexB: number
): SwapGuardrailResult {
  const simulated = [...orderedDays];
  const temp = simulated[indexA];
  simulated[indexA] = simulated[indexB];
  simulated[indexB] = temp;

  const reasons: string[] = [];
  let severity: 'ok' | 'warning' | 'danger' = 'ok';

  const hasTag = (d: DayPlan, tag: DayPlan['tags'][number]) => d.tags.includes(tag);
  const isHeavyLower = (d: DayPlan) =>
    hasTag(d, 'heavy_knee') || hasTag(d, 'eccentric_new') || hasTag(d, 'plyo');

  // Check if rest day exists
  const restDays = simulated.filter((d) => hasTag(d, 'rest')).length;
  if (restDays === 0) {
    severity = 'danger';
    reasons.push('주 7일 내 완전 휴식일이 사라집니다. 매주 최소 1일의 완전 휴식을 유지하세요.');
  }

  for (let i = 0; i < simulated.length; i++) {
    const curr = simulated[i];
    const next1 = simulated[i + 1];
    const next2 = simulated[i + 2];

    // 1. Consecutive quality_run
    if (next1 && hasTag(curr, 'quality_run') && hasTag(next1, 'quality_run')) {
      severity = 'danger';
      reasons.push(`${i + 1}일차와 ${i + 2}일차에 고강도 품질 러닝이 연속 배치됩니다.`);
    }

    // 2. Heavy knee / eccentric / plyo within 48h (1-2 days) before mountain downhill long run
    if (isHeavyLower(curr)) {
      if (next1 && (hasTag(next1, 'downhill_new') || hasTag(next1, 'long_run'))) {
        severity = 'danger';
        reasons.push(
          `${curr.shortTitle} 종료 후 24시간 만에 ${next1.shortTitle} 세션이 이어집니다 (최소 48시간 간격 권고).`
        );
      } else if (next2 && hasTag(next2, 'downhill_new') && curr.strengthType === 'A') {
        if (severity !== 'danger') severity = 'warning';
        reasons.push(
          `${curr.shortTitle}과 산악 내리막 롱런 간격이 48시간 이내로 좁아집니다. 산악 전 근력 세트를 줄이는 것을 권고합니다.`
        );
      }
    }

    // 3. Mountain downhill followed within 48h by quality / heavy_knee / plyo / b2b
    if (hasTag(curr, 'downhill_new')) {
      if (next1 && (hasTag(next1, 'quality_run') || isHeavyLower(next1) || hasTag(next1, 'b2b'))) {
        severity = 'danger';
        reasons.push(
          `산악 내리막 다음 날(${next1.shortTitle})은 근육통이 커지는 24~72시간 구간입니다. 회복 걷기·휴식을 우선하세요.`
        );
      } else if (next2 && (hasTag(next2, 'quality_run') || hasTag(next2, 'plyo'))) {
        if (severity !== 'danger') severity = 'warning';
        reasons.push(
          `산악 내리막 후 48시간 이내에 품질 러닝이 옵니다. 아침 계단 반응이 무거우면 이지로 전환하세요.`
        );
      }
    }

    // 4. Strength A and Strength B back-to-back (<48h)
    if (next1 && curr.strengthType && next1.strengthType) {
      if (severity !== 'danger') severity = 'warning';
      reasons.push(
        `스트렝스 ${curr.strengthType}와 스트렝스 ${next1.strengthType}가 연속 배치됩니다 (하체 근력 간 기본 48시간 간격 권고).`
      );
    }

    // 5. Long run followed immediately by quality_run or heavy_knee
    if (hasTag(curr, 'long_run') && next1 && (hasTag(next1, 'quality_run') || isHeavyLower(next1))) {
      severity = 'danger';
      reasons.push(`롱런 바로 다음 날에 ${next1.shortTitle} 세션이 배치되어 회복 여유가 부족합니다.`);
    }
  }

  if (severity === 'ok') {
    return {
      severity: 'ok',
      headline: '안전하게 바꿀 수 있는 일정입니다',
      reasons: ['핵심 세션 간 회복 간격(48시간 기준)과 주간 휴식일 조건을 충족합니다.'],
      suggestion: '바꾼 일정대로 편하게 진행하세요.',
    };
  }

  if (severity === 'warning') {
    return {
      severity: 'warning',
      headline: '일정 간격이 다소 촘촘해집니다',
      reasons,
      suggestion: '바꿀 수는 있지만, 겹치는 근력 세션의 하체 세트를 절반으로 줄이거나 경량 모드를 함께 켜두세요.',
    };
  }

  return {
    severity: 'danger',
    headline: '무릎·회복 과부하 위험이 높은 조합입니다',
    reasons,
    suggestion: '가능하면 다른 요일과 교환하거나, 불가피하게 바꾼 경우 겹치는 날에 반드시 경량 대체 모드를 적용하세요.',
  };
}

/**
 * Per-exercise weight progression check.
 * Never copies session RIR to all exercises. Requires 2 consecutive qualifying sessions + morning check + no load spike week.
 */
export function evaluateExerciseProgression(
  exerciseId: string,
  repsUpper: number,
  progressionEligible: boolean,
  currentWeekPlan: WeekPlan,
  currentSafety: SafetyEvaluation,
  allLogs: Record<string, DayLog>,
  blockLength: number
): ProgressionRecommendation {
  // Collect chronological history of this exercise
  const matchingEntries: Array<{
    dayKey: string;
    weekNumber: number;
    dayIndex: number;
    log: DayLog;
    weightKg: number;
    allSetsAtUpper: boolean;
    effortMet: boolean;
    goodForm: boolean;
    painClean: boolean;
    nextMorningClean: boolean;
  }> = [];

  const sortedLogs = Object.values(allLogs).sort((a, b) =>
    a.weekNumber !== b.weekNumber ? a.weekNumber - b.weekNumber : a.dayIndex - b.dayIndex
  );

  for (const log of sortedLogs) {
    const exLog = log.strength.exercises[exerciseId];
    if (!exLog || exLog.sets.length === 0) continue;

    const completedSets = exLog.sets.filter((s) => s.completed);
    if (completedSets.length === 0) continue;

    const weights = completedSets
      .map((s) => s.weightKg)
      .filter((w): w is number => w !== null && w > 0);
    if (weights.length === 0) continue;

    const workingWeight = Math.max(...weights);
    const allSetsAtUpper =
      completedSets.length === exLog.sets.length &&
      completedSets.every((s) => s.reps !== null && s.reps >= repsUpper);

    const effortMet =
      exLog.lastSetEffort === 'target_rir_met' &&
      log.strength.sessionEffort !== 'near_failure';
    const goodForm = exLog.goodForm === true;
    const painClean =
      log.strength.inSessionPainChange === 'none_or_better' &&
      log.preCheck.evaluatedStatus !== 'yellow' &&
      log.preCheck.evaluatedStatus !== 'red';

    const nextKey = getNextDayKey(log.weekNumber, log.dayIndex, blockLength);
    const nextLog = nextKey ? allLogs[nextKey] : undefined;
    const nextMorningClean =
      nextLog !== undefined &&
      nextLog.preCheck.morningFunction === 'normal' &&
      nextLog.preCheck.worseThanYesterday === false;

    matchingEntries.push({
      dayKey: log.dayKey,
      weekNumber: log.weekNumber,
      dayIndex: log.dayIndex,
      log,
      weightKg: workingWeight,
      allSetsAtUpper,
      effortMet,
      goodForm,
      painClean,
      nextMorningClean,
    });
  }

  const latest = matchingEntries[matchingEntries.length - 1];
  const lastWeightKg = latest ? latest.weightKg : null;

  if (!progressionEligible) {
    return {
      exerciseId,
      eligible: false,
      suggestedWeightKg: null,
      lastWeightKg,
      reason: '중량 증량보다 정렬 제어·지구력 유지가 목적인 종목입니다.',
    };
  }

  if (currentWeekPlan.isDeload) {
    return {
      exerciseId,
      eligible: false,
      suggestedWeightKg: null,
      lastWeightKg,
      reason: '회복주(Deload)이므로 중량 증량을 보류하고 가볍게 유지합니다.',
    };
  }

  if (currentWeekPlan.isLoadIncreaseWeek && currentWeekPlan.isTrailWeek) {
    return {
      exerciseId,
      eligible: false,
      suggestedWeightKg: null,
      lastWeightKg,
      reason: '산악 하강량이 오르는 주간에는 근력 중량을 그대로 유지합니다.',
    };
  }

  if (!currentSafety.progressionAllowed) {
    return {
      exerciseId,
      eligible: false,
      suggestedWeightKg: null,
      lastWeightKg,
      reason: '오늘 컨디션 확인 미완료 또는 주의 상태로 중량 증량이 보류되었습니다.',
    };
  }

  if (matchingEntries.length < 2) {
    return {
      exerciseId,
      eligible: false,
      suggestedWeightKg: null,
      lastWeightKg,
      reason: '같은 종목을 2회 이상 완결 기록한 뒤 증량 자격을 판단합니다.',
    };
  }

  const prev = matchingEntries[matchingEntries.length - 2];
  const lastTwo = [prev, latest];

  if (!lastTwo.every((e) => e.allSetsAtUpper)) {
    return {
      exerciseId,
      eligible: false,
      suggestedWeightKg: null,
      lastWeightKg,
      reason: `최근 2회 연속 목표 반복 상단(${repsUpper}회) 완주 시 최소 단위 증량을 제안합니다.`,
    };
  }

  if (!lastTwo.every((e) => e.effortMet && e.goodForm)) {
    return {
      exerciseId,
      eligible: false,
      suggestedWeightKg: null,
      lastWeightKg,
      reason: '마지막 세트 목표 RIR 충족과 좋은 자세가 2회 연속 확인되면 증량을 제안합니다.',
    };
  }

  if (!lastTwo.every((e) => e.painClean && e.nextMorningClean)) {
    return {
      exerciseId,
      eligible: false,
      suggestedWeightKg: null,
      lastWeightKg,
      reason: '운동 중 통증 없음과 다음 아침 정상 회복(24시간 체크)이 확인될 때까지 중량을 유지합니다.',
    };
  }

  // Minimal safe increment (~2.5% to 5%, rounded to 1kg or 2.5kg)
  const rawStep = Math.max(1, latest.weightKg * 0.035);
  const step = latest.weightKg >= 40 ? Math.max(2.5, Math.round(rawStep / 2.5) * 2.5) : Math.max(1, Math.round(rawStep));
  const suggestedWeightKg = Math.round((latest.weightKg + step) * 2) / 2;

  return {
    exerciseId,
    eligible: true,
    suggestedWeightKg,
    lastWeightKg,
    reason: `최근 2회 연속 ${repsUpper}회·목표 RIR·좋은 자세·24시간 정상 회복 확인! 최소 단위(+${step}kg) 증량 자격 충족`,
  };
}
