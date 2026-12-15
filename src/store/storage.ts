import {
  DEFAULT_PROFILE,
  DEFAULT_STARTING_WEIGHTS,
  DEFAULT_WEIGHT_INCREMENTS,
  getDayKey,
  getPrevDayKey,
} from '../data/program';
import { SAFETY_RULE_VERSION } from '../data/science';
import type { AppState, DayLog, DayPlan, ExerciseLog, WeekPlan } from '../types/training';

export const STORAGE_KEY = 'wonyoung_100k_state_v1';
export const CURRENT_SCHEMA_VERSION = 1;

export function getTodaySeoulDateString(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

/**
 * Returns { weekNumber, dayIndex } (0=Mon..6=Sun) relative to profile.startDate in Asia/Seoul.
 */
export function computeCurrentSlotFromStartDate(
  startDate: string,
  maxWeeks: number
): { weekNumber: number; dayIndex: number; daysFromStart: number } {
  const todayStr = getTodaySeoulDateString();
  const startMs = Date.parse(`${startDate}T00:00:00+09:00`);
  const todayMs = Date.parse(`${todayStr}T00:00:00+09:00`);

  if (Number.isNaN(startMs) || Number.isNaN(todayMs)) {
    return { weekNumber: 1, dayIndex: 0, daysFromStart: 0 };
  }

  const diffDays = Math.floor((todayMs - startMs) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { weekNumber: 1, dayIndex: 0, daysFromStart: diffDays };
  }

  const weekNumber = Math.min(maxWeeks, Math.floor(diffDays / 7) + 1);
  const dayIndex = diffDays % 7;
  return { weekNumber, dayIndex, daysFromStart: diffDays };
}

export function createEmptyDayLog(weekNumber: number, dayIndex: number): DayLog {
  const dayKey = getDayKey(weekNumber, dayIndex);
  return {
    dayKey,
    weekNumber,
    dayIndex,
    updatedAt: null,
    preCheck: {
      checkedAt: null,
      morningFunction: null,
      painScore: null,
      condition: null,
      painLocation: '',
      redFlagSwellingLocking: null,
      redFlagFeverOrSharp: null,
      sleepUnder6hConsecutive: null,
      worseThanYesterday: null,
      linkedPrevDayKey: getPrevDayKey(weekNumber, dayIndex),
      evaluatedStatus: 'unknown',
      ruleVersion: SAFETY_RULE_VERSION,
    },
    run: {
      completed: false,
      usedLightMode: false,
      actualMinutes: null,
      rpe: null,
      distanceKm: null,
      outdoorGainM: null,
      outdoorLossM: null,
      outdoorLossUnknown: false,
      treadmillClimbMinutes: null,
      treadmillInclinePct: null,
      inSessionPainChange: null,
      inSessionPeakPain: null,
      fuelGramsPerHour: null,
      fluidMlPerHour: null,
      giSymptomScore: null,
      memo: '',
    },
    strength: {
      completed: false,
      usedLightMode: false,
      exercises: {},
      sessionEffort: null,
      inSessionPainChange: null,
      inSessionPeakPain: null,
      memo: '',
    },
    footRoutineDone: false,
    mobilityDone: false,
  };
}

export function ensureExerciseLog(
  dayLog: DayLog,
  exerciseId: string,
  setCount: number,
  defaultWeight: number | null
): ExerciseLog {
  const existing = dayLog.strength.exercises[exerciseId];
  if (existing && existing.sets.length === setCount) {
    return existing;
  }
  const sets = Array.from({ length: setCount }, (_, i) => {
    const prev = existing?.sets[i];
    if (prev) return prev;
    return {
      completed: false,
      weightKg: defaultWeight,
      reps: null,
    };
  });
  return {
    exerciseId,
    sets,
    lastSetEffort: existing?.lastSetEffort ?? null,
    goodForm: existing?.goodForm ?? null,
  };
}

export function getEffectiveWeekDays(weekPlan: WeekPlan, weekSwaps: Record<number, number[]>): DayPlan[] {
  const order = weekSwaps[weekPlan.weekNumber];
  if (!order || order.length !== 7) {
    return weekPlan.days;
  }
  const dayLabels = ['월', '화', '수', '목', '금', '토', '일'];
  return order.map((origIdx, slotIdx) => {
    const source = weekPlan.days[origIdx] ?? weekPlan.days[slotIdx];
    return {
      ...source,
      dayIndex: slotIdx,
      dayLabel: dayLabels[slotIdx],
    };
  });
}

export function createInitialState(): AppState {
  const slot = computeCurrentSlotFromStartDate(DEFAULT_PROFILE.startDate, DEFAULT_PROFILE.blockLength);
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile: { ...DEFAULT_PROFILE },
    selectedWeek: slot.weekNumber,
    selectedDayIndex: slot.dayIndex,
    weekSwaps: {},
    logs: {},
    lastWeights: {},
  };
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      return createInitialState();
    }
    const mergedProfile = {
      ...DEFAULT_PROFILE,
      ...parsed.profile,
      startingWeights: {
        ...DEFAULT_STARTING_WEIGHTS,
        ...(parsed.profile.startingWeights ?? {}),
      },
      weightIncrements: {
        ...DEFAULT_WEIGHT_INCREMENTS,
        ...(parsed.profile.weightIncrements ?? {}),
      },
    };
    const maxWeeks = mergedProfile.blockLength || 20;
    const selectedWeek = Math.min(maxWeeks, Math.max(1, parsed.selectedWeek ?? 1));
    const selectedDayIndex = Math.min(6, Math.max(0, parsed.selectedDayIndex ?? 0));
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      profile: mergedProfile,
      selectedWeek,
      selectedDayIndex,
      weekSwaps: parsed.weekSwaps ?? {},
      logs: parsed.logs ?? {},
      lastWeights: parsed.lastWeights ?? {},
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private mode fallback
  }
}

export function exportBackupJson(state: AppState): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    timezone: 'Asia/Seoul',
    app: 'wonyoung-100k-road',
    state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wonyoung-100k-backup-${getTodaySeoulDateString()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseAndValidateBackup(jsonText: string): { ok: true; state: AppState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText) as { state?: Partial<AppState> } & Partial<AppState>;
    const candidate = parsed.state && parsed.state.profile ? parsed.state : parsed;
    if (!candidate || !candidate.profile || typeof candidate.profile.athleteName !== 'string') {
      return { ok: false, error: '올바른 원영 100K 백업 파일 형식이 아닙니다.' };
    }
    const mergedProfile = {
      ...DEFAULT_PROFILE,
      ...candidate.profile,
      startingWeights: {
        ...DEFAULT_STARTING_WEIGHTS,
        ...(candidate.profile.startingWeights ?? {}),
      },
      weightIncrements: {
        ...DEFAULT_WEIGHT_INCREMENTS,
        ...(candidate.profile.weightIncrements ?? {}),
      },
    };
    const maxWeeks = mergedProfile.blockLength || 20;
    return {
      ok: true,
      state: {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        profile: mergedProfile,
        selectedWeek: Math.min(maxWeeks, Math.max(1, candidate.selectedWeek ?? 1)),
        selectedDayIndex: Math.min(6, Math.max(0, candidate.selectedDayIndex ?? 0)),
        weekSwaps: candidate.weekSwaps ?? {},
        logs: candidate.logs ?? {},
        lastWeights: candidate.lastWeights ?? {},
      },
    };
  } catch {
    return { ok: false, error: 'JSON 파일을 읽을 수 없습니다. 파일이 손상되었는지 확인해 주세요.' };
  }
}
