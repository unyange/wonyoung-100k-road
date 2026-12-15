export type VolumeTier = 'conservative' | 'standard' | 'advanced';
export type BlockLength = 16 | 18 | 20;
export type KneeStatus = 'asymptomatic' | 'mild_discomfort' | 'evaluated_tendinopathy';
export type TrailExposure = 'none' | 'limited' | 'regular';
export type PolePlan = 'none' | 'introduce_phase3' | 'using_now';

export type SessionTag =
  | 'quality_run'
  | 'heavy_knee'
  | 'eccentric_new'
  | 'plyo'
  | 'long_run'
  | 'downhill_new'
  | 'b2b'
  | 'easy'
  | 'recovery'
  | 'rest';

export type SafetyStatus = 'unknown' | 'green' | 'conditional_green' | 'yellow' | 'red';
export type MorningFunction = 'normal' | 'stiff_mild' | 'limp_swelling';
export type GeneralCondition = 'good' | 'normal' | 'tired';
export type InSessionPainChange = 'none_or_better' | 'plus_one' | 'plus_two_or_function';
export type LastSetEffort = 'target_rir_met' | 'hard' | 'near_failure';

export interface StartingWeights {
  ex_a_squat: number | null;
  ex_b_bss: number | null;
  ex_b_rdl: number | null;
  ex_a_shoulder: number | null;
  ex_b_row: number | null;
  ex_b_triceps: number | null;
}

export interface WeightIncrements {
  ex_a_squat: number;
  ex_b_bss: number;
  ex_b_rdl: number;
  ex_a_shoulder: number;
  ex_b_row: number;
  ex_b_triceps: number;
}

export type WeightExerciseKey = keyof StartingWeights;

export interface UserProfile {
  athleteName: string;
  tier: VolumeTier;
  recentWeeklyHours: number;
  recentLongestMinutes: number;
  recentTrailExposure: TrailExposure;
  blockLength: BlockLength;
  kneeStatus: KneeStatus;
  polePlan: PolePlan;
  startDate: string; // YYYY-MM-DD (Asia/Seoul)
  targetRaceMonth: string; // e.g. '2027-10'
  onboardingCompleted: boolean;
  startingWeights: StartingWeights;
  weightIncrements: WeightIncrements;
}

export interface ScienceCitation {
  id: string;
  label: string;
  evidenceType: '연구' | '코칭 경험';
  year: number;
  population: string;
  url: string;
  limitation: string;
  reviewedAt: string;
}

export interface SessionScienceTip {
  id: string;
  headline: string;
  why: string;
  limitation: string;
  cues: string[];
  citationIds: string[];
}

export interface ExercisePrescription {
  id: string;
  name: string;
  category: 'knee_primary' | 'knee_control' | 'posterior' | 'calf' | 'hip_core' | 'upper_pole' | 'plyo';
  sets: number;
  repsLabel: string;
  repsLower: number;
  repsUpper: number; // for progression check
  tempo: string; // e.g. "3-0-1-0"
  targetRir: string; // e.g. "RIR 3"
  restSeconds: number;
  alternative: string;
  cues: string[];
  lightSets: number;
  lightNote: string;
  progressionEligible: boolean;
  isBodyweight?: boolean;
}

export interface RunPrescription {
  title: string;
  mode: 'road' | 'treadmill' | 'road_treadmill' | 'trail' | 'recovery' | 'rest';
  targetMinutesMin: number;
  targetMinutesMax: number;
  zoneLabel: string;
  rpeRange: string;
  outdoorGainMinM: number | null;
  outdoorGainMaxM: number | null;
  outdoorLossExpected: boolean;
  downhillJogMinutes: string | null;
  treadmillMinutes: number | null;
  treadmillInclineLabel: string | null;
  treadmillInclinePctDefault: number | null;
  fuelTargetGramsPerHour: string | null;
  poleNote: string | null;
  footRoutineIncluded: boolean;
  details: string[];
  lightReplacementTitle: string;
  lightReplacementSummary: string;
  lightTargetMinutes: number;
}

export interface DayPlan {
  dayIndex: number; // 0=월 ... 6=일
  dayLabel: string;
  shortTitle: string;
  isHardDay: boolean;
  tags: SessionTag[];
  run: RunPrescription;
  strengthType: 'A' | 'B' | null;
  strengthTitle: string | null;
  strengthSeparationNote: string | null;
  exercises: ExercisePrescription[];
  scienceTipId: string;
}

export interface WeekPlan {
  weekNumber: number;
  phaseNumber: number;
  phaseName: string;
  phaseFocus: string;
  isDeload: boolean;
  isTrailWeek: boolean;
  isLoadIncreaseWeek: boolean;
  totalHoursMin: number;
  totalHoursMax: number;
  outdoorGainMinM: number;
  outdoorGainMaxM: number;
  treadmillClimbMinMin: number;
  treadmillClimbMinMax: number;
  fuelGuide: string;
  weeklyCoachNote: string;
  days: DayPlan[];
}

export interface PreCheckLog {
  checkedAt: string | null; // ISO string
  morningFunction: MorningFunction | null;
  painScore: number | null; // null = unchecked, 0..10 explicit
  condition: GeneralCondition | null;
  painLocation: string;
  redFlagSwellingLocking: boolean | null;
  redFlagFeverOrSharp: boolean | null;
  sleepUnder6hConsecutive: boolean | null;
  worseThanYesterday: boolean | null;
  linkedPrevDayKey: string | null;
  evaluatedStatus: SafetyStatus;
  ruleVersion: string;
}

export interface RunLog {
  completed: boolean;
  usedLightMode: boolean;
  actualMinutes: number | null;
  rpe: number | null;
  distanceKm: number | null;
  outdoorGainM: number | null;
  outdoorLossM: number | null;
  outdoorLossUnknown: boolean;
  treadmillClimbMinutes: number | null;
  treadmillInclinePct: number | null;
  inSessionPainChange: InSessionPainChange | null;
  inSessionPeakPain: number | null;
  fuelGramsPerHour: number | null;
  fluidMlPerHour: number | null;
  giSymptomScore: number | null; // 0..10
  memo: string;
}

export interface SetLog {
  completed: boolean;
  weightKg: number | null;
  reps: number | null;
}

export interface ExerciseLog {
  exerciseId: string;
  sets: SetLog[];
  lastSetEffort: LastSetEffort | null;
  goodForm: boolean | null;
}

export interface StrengthLog {
  completed: boolean;
  usedLightMode: boolean;
  exercises: Record<string, ExerciseLog>;
  sessionEffort: LastSetEffort | null;
  inSessionPainChange: InSessionPainChange | null;
  inSessionPeakPain: number | null;
  memo: string;
}

export interface DayLog {
  dayKey: string; // e.g. "W01-D0" (weekNumber + canonical weekday slot)
  weekNumber: number;
  dayIndex: number;
  updatedAt: string | null;
  preCheck: PreCheckLog;
  run: RunLog;
  strength: StrengthLog;
  footRoutineDone: boolean;
  mobilityDone: boolean;
}

export interface SwapGuardrailResult {
  severity: 'ok' | 'warning' | 'danger';
  headline: string;
  reasons: string[];
  suggestion: string;
}

export interface SafetyEvaluation {
  status: SafetyStatus;
  label: string;
  headline: string;
  guidance: string;
  recommendLightMode: boolean;
  progressionAllowed: boolean;
  reasons: string[];
  ruleVersion: string;
}

export type AutoLoadMode =
  | 'unset'
  | 'baseline'
  | 'reps_build'
  | 'step_up'
  | 'deload'
  | 'hold_trail'
  | 'hold_safety'
  | 'light';

export interface AutoLoadTarget {
  exerciseId: string;
  targetWeightKg: number | null;
  targetReps: number;
  incrementKg: number;
  mode: AutoLoadMode;
  headline: string;
  reason: string;
  isFromHistory: boolean;
}

export interface ProgressionRecommendation {
  exerciseId: string;
  eligible: boolean;
  suggestedWeightKg: number | null;
  lastWeightKg: number | null;
  reason: string;
}

export interface AppState {
  schemaVersion: number;
  profile: UserProfile;
  selectedWeek: number;
  selectedDayIndex: number;
  /** Per-week day permutation: weekSwaps[weekNumber] = [origDayIdxForMon, ..., origDayIdxForSun] */
  weekSwaps: Record<number, number[]>;
  logs: Record<string, DayLog>;
  /** Last recorded working weight per exerciseId */
  lastWeights: Record<string, number>;
}
