import type {
  DayPlan,
  ExercisePrescription,
  RunPrescription,
  SessionTag,
  UserProfile,
  WeekPlan,
} from '../types/training';

export const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'] as const;

export const DEFAULT_STARTING_WEIGHTS = {
  ex_a_squat: null,
  ex_b_bss: null,
  ex_b_rdl: null,
  ex_a_shoulder: null,
  ex_b_row: null,
  ex_b_triceps: null,
};

export const DEFAULT_WEIGHT_INCREMENTS = {
  ex_a_squat: 5,
  ex_b_bss: 2,
  ex_b_rdl: 5,
  ex_a_shoulder: 2,
  ex_b_row: 2.5,
  ex_b_triceps: 2.5,
};

export const DEFAULT_PROFILE: UserProfile = {
  athleteName: '박원영',
  tier: 'conservative',
  recentWeeklyHours: 2.8,
  recentLongestMinutes: 85,
  recentTrailExposure: 'limited',
  blockLength: 20,
  kneeStatus: 'asymptomatic',
  polePlan: 'introduce_phase3',
  startDate: '2026-12-21',
  targetRaceMonth: '2027-10',
  onboardingCompleted: false,
  startingWeights: { ...DEFAULT_STARTING_WEIGHTS },
  weightIncrements: { ...DEFAULT_WEIGHT_INCREMENTS },
};

interface RawWeekTemplate {
  week: number;
  phase: number;
  phaseName: string;
  phaseFocus: string;
  isDeload: boolean;
  isTrailWeek: boolean;
  isLoadIncreaseWeek: boolean;
  stdHoursMin: number;
  stdHoursMax: number;
  stdOutdoorGainMin: number;
  stdOutdoorGainMax: number;
  stdLongMinMin: number;
  stdLongMinMax: number;
  stdTmMin: number;
  stdTmMax: number;
  fuelGuide: string;
  coachNote: string;
}

const RAW_20_WEEKS: RawWeekTemplate[] = [
  { week: 1, phase: 1, phaseName: 'Phase 1 · 힘줄·기초 적응', phaseFocus: '슬개건·무릎 기초 지지력 구축, 대화 가능한 Zone 2 유산소 안정화', isDeload: false, isTrailWeek: false, isLoadIncreaseWeek: false, stdHoursMin: 4.0, stdHoursMax: 4.5, stdOutdoorGainMin: 0, stdOutdoorGainMax: 150, stdLongMinMin: 75, stdLongMinMax: 90, stdTmMin: 10, stdTmMax: 15, fuelGuide: '90분 이상 시 30~40g/h 탄수화물 연습 시작', coachNote: '첫 주는 최근 체력 범위 안에서 여유롭게 출발합니다. 다음 아침 무릎·계단 반응을 기록하는 습관을 잡으세요.' },
  { week: 2, phase: 1, phaseName: 'Phase 1 · 힘줄·기초 적응', phaseFocus: '첫 격주 산악 트레일 노출(쉬운 코스 · 걷기 위주 · 소량 조깅 하강)', isDeload: false, isTrailWeek: true, isLoadIncreaseWeek: true, stdHoursMin: 4.5, stdHoursMax: 5.0, stdOutdoorGainMin: 200, stdOutdoorGainMax: 400, stdLongMinMin: 90, stdLongMinMax: 105, stdTmMin: 10, stdTmMax: 15, fuelGuide: '90분 이상 시 30~40g/h · 15~20분 간격 소량 섭취', coachNote: '산악 첫 주입니다. 내리막은 속도 경쟁 대신 완만한 구간 4~6분만 부드럽게 조깅하고 나머지는 걷기로 소화합니다.' },
  { week: 3, phase: 1, phaseName: 'Phase 1 · 힘줄·기초 적응', phaseFocus: '트레드밀 저강도 경사(3~6%) 적응 & 근력 A/B 자세 안정화', isDeload: false, isTrailWeek: false, isLoadIncreaseWeek: true, stdHoursMin: 4.5, stdHoursMax: 5.5, stdOutdoorGainMin: 0, stdOutdoorGainMax: 200, stdLongMinMin: 90, stdLongMinMax: 105, stdTmMin: 15, stdTmMax: 20, fuelGuide: '90분 이상 시 30~40g/h · 수분·GI 증상 함께 기록', coachNote: '상태가 좋으면 화요일에 평지 가벼운 스트라이드 4회만 추가합니다. 종아리·아킬레스 뻐근함도 함께 관찰하세요.' },
  { week: 4, phase: 1, phaseName: 'Phase 1 · 힘줄·기초 적응', phaseFocus: 'Phase 1 회복주(Deload) · 피로 해소 및 다음 단계 반응 점검', isDeload: true, isTrailWeek: true, isLoadIncreaseWeek: false, stdHoursMin: 3.0, stdHoursMax: 3.5, stdOutdoorGainMin: 100, stdOutdoorGainMax: 200, stdLongMinMin: 45, stdLongMinMax: 60, stdTmMin: 5, stdTmMax: 10, fuelGuide: '회복주 · 평소 식사·수면·탄수화물 충분히 보충', coachNote: '총시간 25~40%, 근력 세트 40~50%를 줄이는 회복주입니다. 쉬는 것도 훈련의 핵심입니다.' },

  { week: 5, phase: 2, phaseName: 'Phase 2 · 유산소 상단 & 업힐', phaseFocus: '주 1회 경사 인터벌(4~6%) 입문 & 중둔근·발목 안정화', isDeload: false, isTrailWeek: false, isLoadIncreaseWeek: true, stdHoursMin: 5.0, stdHoursMax: 5.5, stdOutdoorGainMin: 0, stdOutdoorGainMax: 200, stdLongMinMin: 105, stdLongMinMax: 120, stdTmMin: 20, stdTmMax: 25, fuelGuide: '90분+ 40~50g/h · 젤·음료 조합 테스트', coachNote: '화요일 경사 인터벌이 시작됩니다. 걷기만으로도 목표 호흡(RPE 6~7)에 닿으면 억지로 뛰지 않아도 충분합니다.' },
  { week: 6, phase: 2, phaseName: 'Phase 2 · 유산소 상단 & 업힐', phaseFocus: '격주 산악 롱런 확장 · 내리막 조깅 6~10분 분산 노출', isDeload: false, isTrailWeek: true, isLoadIncreaseWeek: true, stdHoursMin: 5.5, stdHoursMax: 6.0, stdOutdoorGainMin: 400, stdOutdoorGainMax: 600, stdLongMinMin: 120, stdLongMinMax: 135, stdTmMin: 15, stdTmMax: 20, fuelGuide: '40~50g/h · 산악 보급 타이밍(15~20분) 리듬 익히기', coachNote: '산악 롱런 주간이므로 목요일 근력 B의 하체는 1~2세트 유지 수준으로 가볍게 소화해 토요일 다리를 아낍니다.' },
  { week: 7, phase: 2, phaseName: 'Phase 2 · 유산소 상단 & 업힐', phaseFocus: '트레드밀 경사 하이킹(5~8%) 확장 & 롱런 보급 일관성', isDeload: false, isTrailWeek: false, isLoadIncreaseWeek: true, stdHoursMin: 5.5, stdHoursMax: 6.5, stdOutdoorGainMin: 0, stdOutdoorGainMax: 250, stdLongMinMin: 120, stdLongMinMax: 135, stdTmMin: 25, stdTmMax: 30, fuelGuide: '40~50g/h · 위장 불편 없으면 5g/h 단위 소폭 테스트', coachNote: '시간과 경사를 동시에 무리하게 올리지 마세요. 이번 주는 롱런 지속 시간에 집중합니다.' },
  { week: 8, phase: 2, phaseName: 'Phase 2 · 유산소 상단 & 업힐', phaseFocus: 'Phase 2 회복주(Deload) · 무릎·종아리 피로 완전 해소', isDeload: true, isTrailWeek: true, isLoadIncreaseWeek: false, stdHoursMin: 3.5, stdHoursMax: 4.5, stdOutdoorGainMin: 200, stdOutdoorGainMax: 300, stdLongMinMin: 60, stdLongMinMax: 75, stdTmMin: 10, stdTmMax: 15, fuelGuide: '회복주 · 수면과 에너지 섭취 점검(REDs 예방)', coachNote: '두 번째 사이클을 완주했습니다! 가벼운 산책형 트레일이나 평지 회복으로 몸을 리셋하세요.' },

  { week: 9, phase: 3, phaseName: 'Phase 3 · 힘·역치 & 폴 입문', phaseFocus: '로드 역치 템포(2×8분) & 근력 6~8회 구간(3-0-1-0) 강화', isDeload: false, isTrailWeek: false, isLoadIncreaseWeek: true, stdHoursMin: 6.0, stdHoursMax: 6.5, stdOutdoorGainMin: 0, stdOutdoorGainMax: 300, stdLongMinMin: 135, stdLongMinMax: 150, stdTmMin: 30, stdTmMax: 35, fuelGuide: '50~60g/h · 60g/h 근접 시 포도당+과당 혼합 고려', coachNote: '근력 주동작이 3×6~8회 구간으로 넘어갑니다. 중량 증량은 최근 2회 안정과 다음 아침 정상 확인 후에만 진행합니다.' },
  { week: 10, phase: 3, phaseName: 'Phase 3 · 힘·역치 & 폴 입문', phaseFocus: '격주 산악 롱런 + 트레킹 폴 걷기 리듬 입문 + 내리막 10~15분', isDeload: false, isTrailWeek: true, isLoadIncreaseWeek: true, stdHoursMin: 6.5, stdHoursMax: 7.0, stdOutdoorGainMin: 600, stdOutdoorGainMax: 900, stdLongMinMin: 150, stdLongMinMax: 165, stdTmMin: 20, stdTmMax: 25, fuelGuide: '50~60g/h · 음료·젤·실제 음식 조합 시작', coachNote: '100K 대비 트레킹 폴을 처음 꺼내보는 주입니다. 오르막에서 10~15분만 가볍게 리듬을 익히고 나머지는 수납 연습을 해보세요.' },
  { week: 11, phase: 3, phaseName: 'Phase 3 · 힘·역치 & 폴 입문', phaseFocus: '로드 템포(2×10분) + 트레드밀 경사(6~10%) 지구력', isDeload: false, isTrailWeek: false, isLoadIncreaseWeek: true, stdHoursMin: 6.5, stdHoursMax: 7.5, stdOutdoorGainMin: 0, stdOutdoorGainMax: 300, stdLongMinMin: 150, stdLongMinMax: 165, stdTmMin: 35, stdTmMax: 40, fuelGuide: '50~60g/h · 15~20분 간격 보급 습관 고정', coachNote: '지형 난도와 하강 시간 중 한 번에 하나만 올리는 원칙을 지킵니다. 이번 주는 평지·트레드밀 지구력에 집중하세요.' },
  { week: 12, phase: 3, phaseName: 'Phase 3 · 힘·역치 & 폴 입문', phaseFocus: 'Phase 3 회복주(Deload) · 하체·힘줄 리프레시', isDeload: true, isTrailWeek: true, isLoadIncreaseWeek: false, stdHoursMin: 4.5, stdHoursMax: 5.0, stdOutdoorGainMin: 300, stdOutdoorGainMax: 450, stdLongMinMin: 75, stdLongMinMax: 90, stdTmMin: 10, stdTmMax: 15, fuelGuide: '회복주 · 수분·전해질·충분한 탄수화물 유지', coachNote: '벌써 절반을 넘었습니다! 다음 Phase 4 진입 전 무릎과 발목이 완전히 상쾌한지 확인하는 주간입니다.' },

  { week: 13, phase: 4, phaseName: 'Phase 4 · 100K 내구성 확장', phaseFocus: '업힐 4×3분 또는 통제 템포 + 조건부 짧은 백투백(선택)', isDeload: false, isTrailWeek: false, isLoadIncreaseWeek: true, stdHoursMin: 7.0, stdHoursMax: 8.0, stdOutdoorGainMin: 0, stdOutdoorGainMax: 350, stdLongMinMin: 165, stdLongMinMax: 180, stdTmMin: 35, stdTmMax: 45, fuelGuide: '60~75g/h(내약성 범위 내) · 포도당+과당 혼합', coachNote: '최근 3주가 안정적이고 토요일 로드 롱런 뒤 아침 계단이 완벽할 때만 일요일 짧은 백투백을 선택해 볼 수 있습니다.' },
  { week: 14, phase: 4, phaseName: 'Phase 4 · 100K 내구성 확장', phaseFocus: '핵심 산악 롱런(D+ 확장 · 폴 30~45분 · 내리막 15~25분)', isDeload: false, isTrailWeek: true, isLoadIncreaseWeek: true, stdHoursMin: 7.5, stdHoursMax: 8.5, stdOutdoorGainMin: 800, stdOutdoorGainMax: 1200, stdLongMinMin: 180, stdLongMinMax: 210, stdTmMin: 20, stdTmMax: 30, fuelGuide: '60~75g/h · 갈증·기온 반영 수분 0.4~0.8L/h 참고', coachNote: '산악 다음 날(일요일)은 백투백이 아니라 회복 걷기·휴식 우선입니다. 신발·양말 물집 여부도 메모해 두세요.' },
  { week: 15, phase: 4, phaseName: 'Phase 4 · 100K 내구성 확장', phaseFocus: '트레드밀 경사(8~12%) 근지구력 & 조건부 백투백 선택', isDeload: false, isTrailWeek: false, isLoadIncreaseWeek: true, stdHoursMin: 8.0, stdHoursMax: 9.0, stdOutdoorGainMin: 0, stdOutdoorGainMax: 400, stdLongMinMin: 180, stdLongMinMax: 195, stdTmMin: 40, stdTmMax: 50, fuelGuide: '60~75g/h · 위장 불편 시 직전 내약량(50~60g/h) 유지', coachNote: '12~15% 급경사는 종아리·아킬레스가 완벽히 안정적일 때만 3~5분 소량으로 시험합니다.' },
  { week: 16, phase: 4, phaseName: 'Phase 4 · 100K 내구성 확장', phaseFocus: 'Phase 4 회복주(Deload) · Block 1 마무리 점검 준비', isDeload: true, isTrailWeek: true, isLoadIncreaseWeek: false, stdHoursMin: 5.0, stdHoursMax: 6.0, stdOutdoorGainMin: 400, stdOutdoorGainMax: 600, stdLongMinMin: 90, stdLongMinMax: 120, stdTmMin: 15, stdTmMax: 20, fuelGuide: '회복주 · 16주 프로그램 선택 시 Block 2 전환 평가 주간', coachNote: '피로를 확실히 덜어내는 회복주입니다. 16주 코스라면 이번 주 반응으로 Block 2 진입 준비를 점검합니다.' },

  { week: 17, phase: 5, phaseName: 'Phase 5 · 통합 점검 & 전환', phaseFocus: '마지막 안정적 유지 주간 · 근력 유지 용량 전환', isDeload: false, isTrailWeek: false, isLoadIncreaseWeek: false, stdHoursMin: 8.0, stdHoursMax: 9.0, stdOutdoorGainMin: 0, stdOutdoorGainMax: 400, stdLongMinMin: 180, stdLongMinMax: 210, stdTmMin: 40, stdTmMax: 50, fuelGuide: '60~75g/h · 18주 점검 롱런용 보급 품목 최종 확정', coachNote: '다음 주 산악·장비·보급 점검을 위해 새로운 자극이나 중량 증량은 피하고 리듬을 유지합니다.' },
  { week: 18, phase: 5, phaseName: 'Phase 5 · 통합 점검 & 전환', phaseFocus: 'Block 1 종합 산악·폴·보급 점검 롱런 (40~50K 의무 아님)', isDeload: false, isTrailWeek: true, isLoadIncreaseWeek: false, stdHoursMin: 8.5, stdHoursMax: 9.5, stdOutdoorGainMin: 1000, stdOutdoorGainMax: 1500, stdLongMinMin: 210, stdLongMinMax: 240, stdTmMin: 20, stdTmMax: 30, fuelGuide: '실전 보급 리허설(60~75g/h 내약 범위) · 물집·배낭·폴 점검', coachNote: '거리 기록보다 보급·장비·내리막 자세·다음 날 회복 반응을 검증하는 날입니다. 근력은 1~2세트 가볍게 유지합니다.' },
  { week: 19, phase: 5, phaseName: 'Phase 5 · 통합 점검 & 전환', phaseFocus: '흡수 주간 · 편안한 유산소 회복 및 피로 정리', isDeload: true, isTrailWeek: false, isLoadIncreaseWeek: false, stdHoursMin: 6.0, stdHoursMax: 7.0, stdOutdoorGainMin: 0, stdOutdoorGainMax: 250, stdLongMinMin: 120, stdLongMinMax: 150, stdTmMin: 20, stdTmMax: 25, fuelGuide: '충분한 식사와 수면으로 18주 피로 흡수', coachNote: '18주 점검의 피로를 온전히 흡수하는 주입니다. 고강도와 백투백은 쉬고 편안하게 움직입니다.' },
  { week: 20, phase: 5, phaseName: 'Phase 5 · 통합 점검 & 전환', phaseFocus: 'Block 1 완주 & Block 2(100K 특화) 진입 평가', isDeload: true, isTrailWeek: true, isLoadIncreaseWeek: false, stdHoursMin: 4.0, stdHoursMax: 5.0, stdOutdoorGainMin: 0, stdOutdoorGainMax: 300, stdLongMinMin: 60, stdLongMinMax: 90, stdTmMin: 10, stdTmMax: 15, fuelGuide: 'Block 2 진입 체크리스트 점검 후 대회일 역산 플랜 시작', coachNote: '20주 Block 1 완주를 축하합니다! 로드맵 탭의 Block 2 진입 기준을 확인하고 다음 여정을 준비하세요.' },
];

function roundHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

function round5(n: number): number {
  return Math.max(5, Math.round(n / 5) * 5);
}

function round50(n: number): number {
  return Math.max(0, Math.round(n / 50) * 50);
}

function scaleWeekTargets(raw: RawWeekTemplate, profile: UserProfile) {
  const w = Math.max(2.0, Math.min(10.0, profile.recentWeeklyHours || 2.8));

  // Time scaling by tier + conservative start rule (never jump above recent W in weeks 1-2)
  let factorMin = 1.0;
  let factorMax = 1.0;
  let blockHourCap = 9.5;
  let longMinuteCap = 240;

  if (profile.tier === 'conservative') {
    factorMin = 0.68;
    factorMax = 0.72;
    blockHourCap = 7.0;
    longMinuteCap = 210;
  } else if (profile.tier === 'advanced') {
    factorMin = raw.week <= 2 ? 1.0 : 1.05;
    factorMax = raw.week <= 2 ? 1.05 : 1.12;
    blockHourCap = 10.0;
    longMinuteCap = 240;
  }

  let totalHoursMin = roundHalf(raw.stdHoursMin * factorMin);
  let totalHoursMax = roundHalf(raw.stdHoursMax * factorMax);

  // Weeks 1-2 guard: stay within recent sustainable W
  if (raw.week === 1) {
    totalHoursMax = Math.min(totalHoursMax, roundHalf(w * 1.05));
    totalHoursMin = Math.min(totalHoursMin, Math.max(2.0, roundHalf(w * 0.85)));
  } else if (raw.week === 2) {
    totalHoursMax = Math.min(totalHoursMax, roundHalf(w * 1.15));
    totalHoursMin = Math.min(totalHoursMin, Math.max(2.0, roundHalf(w * 0.95)));
  }

  if (profile.kneeStatus !== 'asymptomatic' && raw.week <= 2) {
    totalHoursMin = Math.max(2.0, roundHalf(totalHoursMin * 0.8));
    totalHoursMax = Math.max(2.5, roundHalf(totalHoursMax * 0.8));
  }

  totalHoursMin = Math.min(blockHourCap - 0.5, Math.max(2.0, totalHoursMin));
  totalHoursMax = Math.min(blockHourCap, Math.max(totalHoursMin + 0.5, totalHoursMax));

  // Long run minutes: respect recentLongestMinutes in Weeks 1-2 and 40-45% weekly cap
  const maxWeeklyShareMin = Math.round(totalHoursMax * 60 * 0.45);
  let longMin = round5(raw.stdLongMinMin * factorMin);
  let longMax = round5(raw.stdLongMinMax * factorMax);

  if (raw.week <= 2) {
    const recentLong = Math.max(45, profile.recentLongestMinutes || 85);
    longMax = Math.min(longMax, round5(recentLong));
    longMin = Math.min(longMin, Math.max(40, longMax - 15));
  }

  longMax = Math.min(longMinuteCap, maxWeeklyShareMin, Math.max(45, longMax));
  longMin = Math.min(longMax - 10, Math.max(35, longMin));
  if (longMin < 35) longMin = 35;
  if (longMax <= longMin) longMax = longMin + 15;

  // Outdoor D+ scaling: never auto-multiply by +15% for advanced, cap early if trail exposure is none/limited
  let gainFactor = profile.tier === 'conservative' ? 0.72 : 1.0;
  let outdoorGainMinM = round50(raw.stdOutdoorGainMin * gainFactor);
  let outdoorGainMaxM = round50(raw.stdOutdoorGainMax * gainFactor);

  if (raw.isTrailWeek && raw.week <= 4 && profile.recentTrailExposure === 'none') {
    outdoorGainMinM = Math.min(outdoorGainMinM, 100);
    outdoorGainMaxM = Math.min(outdoorGainMaxM, 200);
  }
  if (raw.isTrailWeek && raw.week === 2 && profile.recentTrailExposure === 'limited') {
    outdoorGainMinM = Math.min(outdoorGainMinM, 150);
    outdoorGainMaxM = Math.min(outdoorGainMaxM, 250);
  }

  // Treadmill climb minutes: conservative starts gentler
  const tmFactor = profile.tier === 'conservative' ? 0.75 : 1.0;
  const treadmillClimbMinMin = round5(raw.stdTmMin * tmFactor);
  const treadmillClimbMinMax = Math.max(treadmillClimbMinMin + 5, round5(raw.stdTmMax * tmFactor));

  return {
    totalHoursMin,
    totalHoursMax,
    longMin,
    longMax,
    outdoorGainMinM,
    outdoorGainMaxM,
    treadmillClimbMinMin,
    treadmillClimbMinMax,
  };
}

function getStrengthSetsConfig(week: number, phase: number, isDeload: boolean, isTrailWeek: boolean, isKneeSensitive: boolean) {
  if (isDeload) {
    return { primarySets: 2, primaryReps: '8회', repsLower: 8, repsUpper: 8, primaryRir: 'RIR 4', primaryTempo: '3-0-1-0', auxSets: 1 };
  }
  if (week >= 18) {
    return { primarySets: 2, primaryReps: '6회', repsLower: 6, repsUpper: 6, primaryRir: 'RIR 3~4', primaryTempo: '2-0-1-0', auxSets: 1 };
  }
  if (phase === 1) {
    return {
      primarySets: 2,
      primaryReps: '10~12회',
      repsLower: 10,
      repsUpper: 12,
      primaryRir: 'RIR 3~4',
      primaryTempo: '3-0-1-0',
      auxSets: isKneeSensitive ? 1 : 2,
    };
  }
  if (phase === 2) {
    return { primarySets: 3, primaryReps: '8~10회', repsLower: 8, repsUpper: 10, primaryRir: 'RIR 3', primaryTempo: '3-0-1-0', auxSets: 2 };
  }
  if (phase === 3) {
    return { primarySets: 3, primaryReps: '6~8회', repsLower: 6, repsUpper: 8, primaryRir: 'RIR 2~3', primaryTempo: '3-0-1-0', auxSets: 2 };
  }
  if (phase === 4) {
    return {
      primarySets: isTrailWeek ? 2 : 3,
      primaryReps: '5~6회',
      repsLower: 5,
      repsUpper: 6,
      primaryRir: 'RIR 2~3',
      primaryTempo: '2-0-1-0',
      auxSets: isTrailWeek ? 1 : 2,
    };
  }
  // Week 17
  return { primarySets: 2, primaryReps: '5~6회', repsLower: 5, repsUpper: 6, primaryRir: 'RIR 3', primaryTempo: '2-0-1-0', auxSets: 2 };
}

function buildStrengthA(
  week: number,
  phase: number,
  isDeload: boolean,
  isTrailWeek: boolean,
  profile: UserProfile
): ExercisePrescription[] {
  const isKneeSensitive = profile.kneeStatus !== 'asymptomatic';
  const cfg = getStrengthSetsConfig(week, phase, isDeload, isTrailWeek, isKneeSensitive);

  return [
    {
      id: 'ex_a_squat',
      name: '스쿼트 (고블릿 또는 바벨)',
      category: 'knee_primary',
      sets: cfg.primarySets,
      repsLabel: cfg.primaryReps,
      repsLower: cfg.repsLower,
      repsUpper: cfg.repsUpper,
      tempo: cfg.primaryTempo,
      targetRir: cfg.primaryRir,
      restSeconds: 150,
      alternative: '앞무릎 불편 시 박스 스쿼트, 가동범위 축소, 또는 편안한 각도 레그익스텐션 등척성 홀드(3×30~45초)',
      cues: [
        '3초 동안 통제하며 내려가고(3-0-1-0) 무릎이 안쪽으로 모이지 않게 발끝 방향과 자연스럽게 맞춥니다.',
        '불가리안 스플릿 스쿼트는 목요일로 분산했으므로 오늘은 스쿼트 한 종목의 자세 완성도에 집중합니다.',
      ],
      lightSets: Math.max(1, Math.ceil(cfg.primarySets / 2)),
      lightNote: '세트 절반 · RIR 4~5 · 통증 없는 가동범위만 수행',
      progressionEligible: true,
    },
    {
      id: 'ex_a_rdl_light',
      name: '루마니안 데드리프트 (RDL · 보조)',
      category: 'posterior',
      sets: isDeload ? 1 : 2,
      repsLabel: phase >= 3 ? '8~10회' : '10~12회',
      repsLower: phase >= 3 ? 8 : 10,
      repsUpper: phase >= 3 ? 10 : 12,
      tempo: '3-0-1-0',
      targetRir: 'RIR 3~4',
      restSeconds: 120,
      alternative: '허리 피로 시 가벼운 덤벨 RDL 또는 글루트 브릿지로 교체',
      cues: [
        '화요일 RDL은 메인 목요일을 앞두고 후면사슬 균형을 잡는 가벼운 보조 세트입니다.',
        '무릎을 살짝만 굽힌 채 엉덩이를 뒤로 접어 햄스트링·둔근에 긴장을 실어줍니다.',
      ],
      lightSets: 1,
      lightNote: '가벼운 무게 1세트 · RIR 4',
      progressionEligible: true,
    },
    {
      id: 'ex_a_bw_calf',
      name: phase >= 3 ? '맨몸 카프레이즈 (직립 · 한 발 또는 양발)' : '맨몸 카프레이즈 (직립 · 양발)',
      category: 'calf',
      sets: isDeload ? 1 : Math.min(3, cfg.auxSets + (phase >= 2 ? 1 : 0)),
      repsLabel: phase >= 3 ? '좌우 12~15회 (또는 양발 20회)' : '15~20회',
      repsLower: phase >= 3 ? 12 : 15,
      repsUpper: phase >= 3 ? 15 : 20,
      tempo: '2-1-2-1',
      targetRir: 'RIR 2~3',
      restSeconds: 60,
      alternative: '아킬레스 뻐근 시 계단 대신 평지 바닥에서 양발로만 수행',
      cues: [
        '무릎을 편 상태에서 끝까지 밀어 올리고 상단에서 1초 멈춘 뒤 2초간 천천히 내려옵니다.',
        '맨몸으로 충분히 자극이 오면 한 발 맨몸 카프레이즈(벽 가볍게 지지)로 점진 난이도를 높입니다.',
      ],
      lightSets: 1,
      lightNote: '평지 양발 맨몸 1세트 · 통증 없는 범위만',
      progressionEligible: false,
      isBodyweight: true,
    },
    {
      id: 'ex_a_shoulder',
      name: '어깨 운동 (덤벨 숄더프레스 또는 래터럴 레이즈)',
      category: 'upper_pole',
      sets: isDeload ? 1 : 2,
      repsLabel: '10~15회',
      repsLower: 10,
      repsUpper: 15,
      tempo: '2-0-1-1',
      targetRir: 'RIR 3',
      restSeconds: 75,
      alternative: '어깨 찝힘 시 가벼운 덤벨 래터럴 레이즈 또는 밴드 페이스풀로 교체',
      cues: [
        '허리가 과하게 젖혀지지 않게 복부에 가볍게 힘을 주고, 목이 으쓱하지 않게 수행합니다.',
        '100K 장시간 트레일 배낭 착용과 후반부 팔 흔들기·폴 사용 시 어깨 피로를 줄여줍니다.',
      ],
      lightSets: 1,
      lightNote: '가벼운 무게 1세트',
      progressionEligible: true,
    },
  ];
}

function buildStrengthB(
  week: number,
  phase: number,
  isDeload: boolean,
  isTrailWeek: boolean,
  profile: UserProfile
): ExercisePrescription[] {
  const isKneeSensitive = profile.kneeStatus !== 'asymptomatic';
  const cfg = getStrengthSetsConfig(week, phase, isDeload, isTrailWeek, isKneeSensitive);
  // Trail week protection: lower body trimmed to 1-2 maintenance sets so Saturday mountain legs stay fresh
  const lowerPrimarySets = isTrailWeek ? Math.min(2, cfg.primarySets) : cfg.primarySets;
  const bssTempo = phase >= 3 && !isDeload && !isKneeSensitive ? '3-1-1-0 (천천히 3~4초 하강)' : '3-0-1-0';

  const list: ExercisePrescription[] = [
    {
      id: 'ex_b_bss',
      name: '불가리안 스플릿 스쿼트',
      category: 'knee_primary',
      sets: lowerPrimarySets,
      repsLabel: `좌우 ${cfg.primaryReps}`,
      repsLower: cfg.repsLower,
      repsUpper: cfg.repsUpper,
      tempo: bssTempo,
      targetRir: cfg.primaryRir,
      restSeconds: 120,
      alternative: '앞무릎 부담 시 평지 스플릿 스쿼트, 낮은 뒷발 지지, 손 지지 또는 가동범위 축소',
      cues: [
        '상체를 살짝 앞으로 기울여 둔근과 대퇴사두에 부하를 고르게 나누고, 앞무릎이 안쪽으로 무너지지 않게 유지합니다.',
        '내리막에서 한 발로 체중을 받아내는 편측 안정성과 편심성 버팀력을 키우는 핵심 종목입니다.',
        '토요일 산악 롱런이 있는 주에는 1~2세트 유지 용량으로 가볍게 끝냅니다.',
      ],
      lightSets: 1,
      lightNote: '맨몸 평지 스플릿 스쿼트 1세트 · RIR 4~5 (통증 시 생략)',
      progressionEligible: true,
    },
    {
      id: 'ex_b_rdl',
      name: phase >= 2 ? '루마니안 데드리프트 (RDL · 양측 또는 지지 단측)' : '루마니안 데드리프트 (RDL · 메인)',
      category: 'posterior',
      sets: lowerPrimarySets,
      repsLabel: cfg.primaryReps,
      repsLower: cfg.repsLower,
      repsUpper: cfg.repsUpper,
      tempo: cfg.primaryTempo,
      targetRir: cfg.primaryRir,
      restSeconds: 150,
      alternative: '허리·균형 부담 시 양측 덤벨 RDL 유지 또는 힙 쓰러스트로 교체',
      cues: [
        '정강이를 거의 수직으로 두고 엉덩이를 뒤로 밀어내며 햄스트링과 둔근으로 당겨 올라옵니다.',
        '산악 롱런이 있는 주에는 중량 증량을 보류하고 1~2세트 깔끔하게 유지합니다.',
      ],
      lightSets: 1,
      lightNote: '가벼운 무게 1세트 · RIR 4~5',
      progressionEligible: true,
    },
    {
      id: 'ex_b_bw_calf_bent',
      name: '맨몸 카프레이즈 (무릎 살짝 굽힘 · 가자미근)',
      category: 'calf',
      sets: isDeload || isTrailWeek ? 1 : 2,
      repsLabel: '15~20회',
      repsLower: 15,
      repsUpper: 20,
      tempo: '2-1-2-1',
      targetRir: 'RIR 2~3',
      restSeconds: 60,
      alternative: '벽에 손 짚고 무릎 20~30도 굽힌 상태 유지하며 양발 수행',
      cues: [
        '무릎을 살짝 굽힌 각도를 유지한 채 뒤꿈치를 들어 올려 장거리 러닝 핵심 근육인 가자미근을 자극합니다.',
      ],
      lightSets: 1,
      lightNote: '평지 양발 1세트',
      progressionEligible: false,
      isBodyweight: true,
    },
    {
      id: 'ex_b_row',
      name: '로우 (케이블 로우 또는 덤벨 로우)',
      category: 'upper_pole',
      sets: isDeload ? 1 : 2,
      repsLabel: '10~15회',
      repsLower: 10,
      repsUpper: 15,
      tempo: '2-1-2-0',
      targetRir: 'RIR 3',
      restSeconds: 75,
      alternative: '원암 덤벨 로우 또는 밴드 로우',
      cues: [
        '날개뼈를 부드럽게 모으며 당겨 100K 장시간 배낭 착용과 업힐 상체 자세를 지탱합니다.',
      ],
      lightSets: 1,
      lightNote: '가벼운 무게 1세트',
      progressionEligible: true,
    },
  ];

  // Pole triceps accessory: include if polePlan !== 'none' (when none, omit without adding lower-body sets)
  if (profile.polePlan !== 'none') {
    list.push({
      id: 'ex_b_triceps',
      name: '삼두 운동 (케이블 삼두 누르기 또는 밴드 푸시다운)',
      category: 'upper_pole',
      sets: isDeload ? 1 : 2,
      repsLabel: '12~20회',
      repsLower: 12,
      repsUpper: 20,
      tempo: '2-0-1-1',
      targetRir: 'RIR 3',
      restSeconds: 60,
      alternative: '덤벨 오버헤드 익스텐션 또는 밴드 푸시다운 (팔꿈치 불편 시 감량)',
      cues: [
        '팔꿈치를 몸통 옆에 고정하고 폴을 뒤로 밀어내듯 부드럽게 끝까지 폅니다.',
        '웨이트는 보조일 뿐이며 실제 폴 기술은 산악 오르막에서 직접 익힙니다.',
      ],
      lightSets: 1,
      lightNote: '가벼운 무게 1세트',
      progressionEligible: true,
    });
  }

  return list;
}

function buildTuesdayRun(
  raw: RawWeekTemplate,
  profile: UserProfile,
  scaledHoursMax: number
): { run: RunPrescription; isQuality: boolean } {
  const isConservativeEarly = profile.tier === 'conservative' && raw.week <= 4;
  const isKneeSensitive = profile.kneeStatus !== 'asymptomatic';
  const baseEasyMin = Math.min(45, Math.max(25, round5(scaledHoursMax * 60 * 0.14)));

  if (raw.isDeload || raw.week >= 19 || isConservativeEarly || (isKneeSensitive && raw.week <= 2)) {
    const hasStrides = raw.week === 3 && !isKneeSensitive;
    return {
      isQuality: false,
      run: {
        title: hasStrides ? '평지 이지 런 + 가벼운 스트라이드' : '평지 대화 가능 이지 런 (Zone 2)',
        mode: 'road',
        targetMinutesMin: Math.max(25, baseEasyMin - 5),
        targetMinutesMax: baseEasyMin + 5,
        zoneLabel: 'Zone 2 · 대화 가능',
        rpeRange: 'RPE 3~4',
        outdoorGainMinM: null,
        outdoorGainMaxM: null,
        outdoorLossExpected: false,
        downhillJogMinutes: null,
        treadmillMinutes: null,
        treadmillInclineLabel: null,
        treadmillInclinePctDefault: null,
        fuelTargetGramsPerHour: null,
        poleNote: null,
        footRoutineIncluded: false,
        details: [
          `편안하게 대화 가능한 강도로 ${Math.max(25, baseEasyMin - 5)}~${baseEasyMin + 5}분 달립니다.`,
          hasStrides
            ? '몸 상태가 상쾌할 때만 마무리 후 평지 10~15초 스트라이드 4회 (사이 60~90초 완전 회복).'
            : '기초 적응 구간이므로 속도보다 일정한 리듬과 다음 아침 무릎 반응에 집중합니다.',
        ],
        lightReplacementTitle: '평지 저충격 회복 20~25분',
        lightReplacementSummary: '스트라이드 없이 20~25분 아주 천천히 조깅하거나 실내 자전거·빠른 걷기로 대체합니다.',
        lightTargetMinutes: 20,
      },
    };
  }

  if (raw.phase === 1) {
    return {
      isQuality: false,
      run: {
        title: raw.week === 3 ? '이지 런 + 평지 스트라이드 4회' : '평지 이지 런 (Zone 2)',
        mode: 'road',
        targetMinutesMin: 30,
        targetMinutesMax: 40,
        zoneLabel: 'Zone 2',
        rpeRange: 'RPE 3~4',
        outdoorGainMinM: null,
        outdoorGainMaxM: null,
        outdoorLossExpected: false,
        downhillJogMinutes: null,
        treadmillMinutes: null,
        treadmillInclineLabel: null,
        treadmillInclinePctDefault: null,
        fuelTargetGramsPerHour: null,
        poleNote: null,
        footRoutineIncluded: false,
        details: [
          '워밍업 포함 30~40분 편안한 유산소 달리기.',
          raw.week === 3 ? '상태가 좋을 때만 평지 10~15초 가벼운 스트라이드 4회 (완전 회복).' : '고강도는 Phase 2부터 도입합니다.',
        ],
        lightReplacementTitle: '저충격 회복 20~25분',
        lightReplacementSummary: '평지 이지 20분 또는 실내 자전거 25분으로 전환합니다.',
        lightTargetMinutes: 20,
      },
    };
  }

  if (raw.phase === 2) {
    const reps = raw.week === 5 ? '4×2분' : raw.week === 6 ? '5×2분' : '6×2분';
    const inclineLabel = profile.tier === 'conservative' ? '4~5%' : '4~6%';
    const inclineDefault = profile.tier === 'conservative' ? 4.5 : 5;
    const workMins = raw.week === 5 ? 8 : raw.week === 6 ? 10 : 12;
    return {
      isQuality: true,
      run: {
        title: `트레드밀 업힐 인터벌 (${reps})`,
        mode: 'treadmill',
        targetMinutesMin: 35,
        targetMinutesMax: 45,
        zoneLabel: '유산소 상단 (RPE 6~7)',
        rpeRange: '본운동 RPE 6~7',
        outdoorGainMinM: null,
        outdoorGainMaxM: null,
        outdoorLossExpected: false,
        downhillJogMinutes: null,
        treadmillMinutes: workMins,
        treadmillInclineLabel: inclineLabel,
        treadmillInclinePctDefault: inclineDefault,
        fuelTargetGramsPerHour: null,
        poleNote: null,
        footRoutineIncluded: false,
        details: [
          '준비 10~15분(평지 이지) → 본운동 트레드밀 ' + inclineLabel + ' 경사에서 ' + reps + ' (회복 2~3분 평지 걷기/조깅) → 마무리 5~10분.',
          '빠른 걷기만으로 목표 호흡(RPE 6~7)에 도달하면 억지로 뛰지 않아도 효과가 충분합니다.',
        ],
        lightReplacementTitle: '평지 이지 런 25~30분 (인터벌 생략)',
        lightReplacementSummary: '경사와 인터벌을 모두 빼고 평지에서 대화 가능한 속도로 25~30분만 소화합니다.',
        lightTargetMinutes: 25,
      },
    };
  }

  if (raw.phase === 3) {
    const isTempo = raw.week !== 10;
    const blockLabel = raw.week === 9 ? '2×8분' : raw.week === 11 ? '2×10분' : '5×2분 (4~6% 업힐)';
    return {
      isQuality: true,
      run: {
        title: isTempo ? `로드 통제 템포 런 (${blockLabel})` : `트레드밀 업힐 인터벌 (${blockLabel})`,
        mode: isTempo ? 'road' : 'treadmill',
        targetMinutesMin: 40,
        targetMinutesMax: 50,
        zoneLabel: '역치 · 통제 강도',
        rpeRange: '본운동 RPE 6~7',
        outdoorGainMinM: null,
        outdoorGainMaxM: null,
        outdoorLossExpected: false,
        downhillJogMinutes: null,
        treadmillMinutes: isTempo ? null : 10,
        treadmillInclineLabel: isTempo ? null : '4~6%',
        treadmillInclinePctDefault: isTempo ? null : 5,
        fuelTargetGramsPerHour: null,
        poleNote: null,
        footRoutineIncluded: false,
        details: [
          isTempo
            ? `준비 10~15분 → 평지 ${blockLabel} (RPE 6~7, 짧은 문장만 가능한 강도, 회복 3분 조깅) → 마무리 5~10분.`
            : '준비 10~15분 → 트레드밀 4~6% 5×2분 (RPE 6~7, 회복 2~3분) → 마무리 5~10분.',
          '업힐 인터벌과 로드 템포는 컨디션에 따라 주 단위로 교대 가능합니다.',
        ],
        lightReplacementTitle: '평지 이지 런 25~30분',
        lightReplacementSummary: '템포·인터벌을 생략하고 편안한 평지 이지 런 또는 자전거 30분으로 대체합니다.',
        lightTargetMinutes: 25,
      },
    };
  }

  if (raw.phase === 4) {
    const isUphill = raw.week % 2 === 1;
    const inclineLabel = profile.tier === 'conservative' ? '4~7%' : '4~8%';
    return {
      isQuality: true,
      run: {
        title: isUphill ? '트레드밀 업힐 인터벌 (4×3분)' : '로드 통제 템포 (15~20분)',
        mode: isUphill ? 'treadmill' : 'road',
        targetMinutesMin: 40,
        targetMinutesMax: 55,
        zoneLabel: isUphill ? '유산소 상단 (RPE 7~8)' : '통제 템포 (RPE 6~7)',
        rpeRange: isUphill ? '본운동 RPE 7~8' : '본운동 RPE 6~7',
        outdoorGainMinM: null,
        outdoorGainMaxM: null,
        outdoorLossExpected: false,
        downhillJogMinutes: null,
        treadmillMinutes: isUphill ? 12 : null,
        treadmillInclineLabel: isUphill ? inclineLabel : null,
        treadmillInclinePctDefault: isUphill ? 6 : null,
        fuelTargetGramsPerHour: null,
        poleNote: null,
        footRoutineIncluded: false,
        details: [
          isUphill
            ? `준비 10~15분 → 트레드밀 ${inclineLabel} 경사에서 4×3분 (RPE 7~8, 회복 3분 평지 걷기/조깅) → 마무리 5~10분.`
            : '준비 10~15분 → 평지 15~20분 일정한 호흡의 통제 템포 → 마무리 5~10분.',
          '전날 피로나 종아리·무릎 불편이 남아있으면 자동으로 이지 런으로 전환하세요.',
        ],
        lightReplacementTitle: '평지 이지 런 30분',
        lightReplacementSummary: '고강도 구간 없이 평지 이지 런 30분 또는 저충격 유산소로 대체합니다.',
        lightTargetMinutes: 30,
      },
    };
  }

  // Weeks 17-18
  const isCheckWeek = raw.week === 18;
  return {
    isQuality: !isCheckWeek,
    run: {
      title: isCheckWeek ? '평지 이지 런 + 짧은 스트라이드 4회' : '로드 유지 템포 (2×8분)',
      mode: 'road',
      targetMinutesMin: 35,
      targetMinutesMax: 45,
      zoneLabel: isCheckWeek ? 'Zone 2 · 컨디션 조절' : '유지 템포 (RPE 6)',
      rpeRange: isCheckWeek ? 'RPE 3~4' : 'RPE 6',
      outdoorGainMinM: null,
      outdoorGainMaxM: null,
      outdoorLossExpected: false,
      downhillJogMinutes: null,
      treadmillMinutes: null,
      treadmillInclineLabel: null,
      treadmillInclinePctDefault: null,
      fuelTargetGramsPerHour: null,
      poleNote: null,
      footRoutineIncluded: false,
      details: [
        isCheckWeek
          ? '토요일 산악 점검 롱런을 위해 무리하지 않고 35분 이지 런 + 가벼운 스트라이드 4회만 수행합니다.'
          : '준비 10분 → 2×8분 통제 템포(회복 3분) → 마무리 10분. 새로운 강도 증가는 피합니다.',
      ],
      lightReplacementTitle: '평지 이지 25분',
      lightReplacementSummary: '스트라이드·템포 없이 가볍게 25분만 달립니다.',
      lightTargetMinutes: 25,
    },
  };
}

function buildThursdayRun(raw: RawWeekTemplate, profile: UserProfile, tmClimbMin: number): RunPrescription {
  const isConservative = profile.tier === 'conservative';
  let inclineLabel = isConservative ? '3~5%' : '3~6%';
  let inclineDefault = 4;
  let blockDetail = isConservative ? '5분 × 1~2회' : '5~10분 × 1~2회';

  if (raw.phase === 2) {
    inclineLabel = isConservative ? '5~7%' : '5~8%';
    inclineDefault = isConservative ? 6 : 6.5;
    blockDetail = '10분 × 2회';
  } else if (raw.phase === 3) {
    inclineLabel = isConservative ? '6~9%' : '6~10%';
    inclineDefault = isConservative ? 7.5 : 8;
    blockDetail = '10~15분 × 2회';
  } else if (raw.phase >= 4) {
    inclineLabel = isConservative ? '8~11%' : '8~12%';
    inclineDefault = isConservative ? 9 : 10;
    blockDetail = '12~15분 × 2회';
  }

  const totalMin = raw.isDeload
    ? 25
    : Math.min(50, Math.max(25, round5(tmClimbMin * 1.4 + 12)));

  return {
    title: raw.isDeload ? '편안한 이지 런 (또는 평지 걷기)' : `이지 런 + 트레드밀 저강도 경사 하이킹 (${inclineLabel})`,
    mode: raw.isDeload ? 'road' : 'treadmill',
    targetMinutesMin: Math.max(20, totalMin - 5),
    targetMinutesMax: totalMin + 5,
    zoneLabel: 'Zone 1~2 · 저강도',
    rpeRange: 'RPE 2~3',
    outdoorGainMinM: null,
    outdoorGainMaxM: null,
    outdoorLossExpected: false,
    downhillJogMinutes: null,
    treadmillMinutes: raw.isDeload ? 5 : Math.min(30, Math.max(10, round5(tmClimbMin * 0.6))),
    treadmillInclineLabel: raw.isDeload ? '3~4%' : inclineLabel,
    treadmillInclinePctDefault: raw.isDeload ? 3 : inclineDefault,
    fuelTargetGramsPerHour: null,
    poleNote: null,
    footRoutineIncluded: false,
    details: raw.isDeload
      ? ['회복주 목요일입니다. 20~30분 아주 편안하게 달리고 가벼운 근력 B로 마무리하세요.']
      : [
          `이지 조깅 10분 후 트레드밀 ${inclineLabel} 경사에서 빠른 걷기(${blockDetail}, RPE 2~3)를 수행합니다.`,
          '화요일과 중복 고강도를 피하기 위해 숨이 차지 않는 저강도 업힐 근지구력에 집중합니다.',
          '종아리·아킬레스 뻐근함이 24시간 남으면 경사를 1~2% 낮추고 시간만 유지하세요.',
        ],
    lightReplacementTitle: '평지 이지 20분 또는 실내 자전거 25분',
    lightReplacementSummary: '경사를 빼고 평지 이지 또는 저충격 유산소로 20~25분만 소화합니다.',
    lightTargetMinutes: 20,
  };
}

function buildSaturdayRun(
  raw: RawWeekTemplate,
  profile: UserProfile,
  scaled: ReturnType<typeof scaleWeekTargets>
): { run: RunPrescription; tags: SessionTag[] } {
  const showFuel = scaled.longMax >= 90;
  const fuelText = showFuel ? raw.fuelGuide : null;

  let poleNote: string | null = null;
  if (raw.isTrailWeek && profile.polePlan !== 'none') {
    if (profile.polePlan === 'introduce_phase3') {
      if (raw.week === 10) {
        poleNote = '트레킹 폴 첫 입문: 오르막 10~15분만 걷기 리듬을 익히고 나머지는 배낭 수납·꺼내기 연습';
      } else if (raw.week === 12) {
        poleNote = '회복주 트레일: 폴 수납·길이 세팅만 가볍게 확인';
      } else if (raw.week === 14) {
        poleNote = '폴 실전 적용: 주요 오르막 30~45분 사용하며 손목 스트랩·호흡 리듬 익히기';
      } else if (raw.week === 18) {
        poleNote = '100K 점검 리허설: 오르막 전면 폴 사용 + 내리막 빠른 수납 루틴 점검';
      }
    } else if (profile.polePlan === 'using_now' && !raw.isDeload) {
      poleNote = '오르막 구간 폴 리듬 유지 및 배낭 수납 동선 점검';
    }
  }

  if (raw.isTrailWeek) {
    let dhJog = '완만한 -3~-6% 구간 4~6분 분산 (나머지 걷기)';
    if (raw.isDeload) {
      dhJog = '회복주: 내리막 속도 금지 · 대부분 걷기';
    } else if (raw.phase === 2) {
      dhJog = '6~10분 분산 조깅 (속도 경쟁 금지 · 급경사는 걷기)';
    } else if (raw.phase === 3) {
      dhJog = '10~15분 분산 조깅 (지형·시간 중 하나만 점증)';
    } else if (raw.phase === 4) {
      dhJog = '15~25분 분산 조깅 (자세 무너지면 즉시 걷기)';
    } else if (raw.week === 18) {
      dhJog = '20~30분 분산 조깅 (전체 D-와 걷기 하강 부하까지 기록)';
    }

    const tags: SessionTag[] = raw.isDeload ? ['easy', 'recovery'] : ['long_run', 'downhill_new'];
    return {
      tags,
      run: {
        title: raw.isDeload
          ? '가벼운 산책형 트레일 (회복주)'
          : raw.week === 18
            ? 'Block 1 종합 산악·폴·보급 점검 롱런'
            : '격주 산악 트레일 롱런 (D+ & 다운힐 적응)',
        mode: 'trail',
        targetMinutesMin: scaled.longMin,
        targetMinutesMax: scaled.longMax,
        zoneLabel: 'Zone 1~2 · 지속력·기술 우선',
        rpeRange: 'RPE 3~5 (오르막 걷기 허용)',
        outdoorGainMinM: scaled.outdoorGainMinM,
        outdoorGainMaxM: scaled.outdoorGainMaxM,
        outdoorLossExpected: true,
        downhillJogMinutes: dhJog,
        treadmillMinutes: null,
        treadmillInclineLabel: null,
        treadmillInclinePctDefault: null,
        fuelTargetGramsPerHour: fuelText,
        poleNote,
        footRoutineIncluded: false,
        details: [
          `목표 시간 ${scaled.longMin}~${scaled.longMax}분 / 실외 획득고도(D+) ${scaled.outdoorGainMinM}~${scaled.outdoorGainMaxM}m 범위.`,
          `내리막 가이드: ${dhJog}. 실외 상승(D+)뿐 아니라 하강(D-)도 함께 기록합니다.`,
          showFuel
            ? `보급 훈련: ${raw.fuelGuide}. 15~20분 간격 소량 섭취와 위장 반응(0~10)을 기록하세요.`
            : '90분 미만 구간은 물과 가벼운 간식으로 편안하게 완주합니다.',
          ...(poleNote ? [poleNote] : []),
        ],
        lightReplacementTitle: '평지 또는 공원 이지 런 45~60분 (내리막 생략)',
        lightReplacementSummary: '무릎 불편·피로 시 산악 하강을 생략하고 평지 이지 런 45~60분 또는 휴식으로 전환합니다.',
        lightTargetMinutes: Math.min(60, Math.max(30, round5(scaled.longMin * 0.6))),
      },
    };
  }

  // Odd weeks: Road long run + optional Treadmill incline power hiking finish
  const tmPart = Math.min(35, Math.max(10, round5(scaled.treadmillClimbMinMax * 0.55)));
  const roadMin = Math.max(35, scaled.longMin - tmPart);
  const roadMax = Math.max(45, scaled.longMax - tmPart);
  const inclineLabel =
    raw.phase === 1
      ? '3~6%'
      : raw.phase === 2
        ? '5~8%'
        : raw.phase === 3
          ? '6~10%'
          : profile.tier === 'conservative'
            ? '8~11%'
            : '8~12%';
  const inclineDefault = raw.phase === 1 ? 5 : raw.phase === 2 ? 6.5 : raw.phase === 3 ? 8 : 9.5;

  return {
    tags: raw.isDeload ? ['easy', 'recovery'] : ['long_run'],
    run: {
      title: `로드 롱런 + 트레드밀 경사 하이킹 (${inclineLabel})`,
      mode: 'road_treadmill',
      targetMinutesMin: scaled.longMin,
      targetMinutesMax: scaled.longMax,
      zoneLabel: 'Zone 2 · 유산소 지속',
      rpeRange: 'RPE 3~4',
      outdoorGainMinM: scaled.outdoorGainMinM,
      outdoorGainMaxM: scaled.outdoorGainMaxM,
      outdoorLossExpected: false,
      downhillJogMinutes: null,
      treadmillMinutes: tmPart,
      treadmillInclineLabel: inclineLabel,
      treadmillInclinePctDefault: inclineDefault,
      fuelTargetGramsPerHour: fuelText,
      poleNote: null,
      footRoutineIncluded: false,
      details: [
        `1부 로드 이지 롱런 ${roadMin}~${roadMax}분 (Zone 2, 대화 가능 페이스).`,
        `2부 헬스장 트레드밀 ${inclineLabel} 경사 저강도 파워하이킹 ${tmPart}분 (실내 상승은 다운힐 적응과 분리해 기록).`,
        showFuel
          ? `보급 연습: ${raw.fuelGuide}. 90분 이상 롱런마다 위장 적응을 확인합니다.`
          : '물과 전해질 보충 리듬을 편안하게 익히세요.',
      ],
      lightReplacementTitle: '평지 이지 런 45~60분 (트레드밀 경사 생략)',
      lightReplacementSummary: '경사 하이킹을 빼고 평지 이지 45~60분 또는 저충격 유산소 30~40분으로 줄입니다.',
      lightTargetMinutes: Math.min(60, Math.max(30, round5(scaled.longMin * 0.6))),
    },
  };
}

function buildSundayRun(
  raw: RawWeekTemplate,
  profile: UserProfile
): { run: RunPrescription; tags: SessionTag[]; shortTitle: string } {
  // B2B strictly allowed ONLY in Phase 4 odd weeks (13, 15) when non-conservative & asymptomatic (or optional conservative note)
  const isB2BCandidate =
    (raw.week === 13 || raw.week === 15) &&
    !raw.isTrailWeek &&
    !raw.isDeload &&
    profile.kneeStatus === 'asymptomatic';

  if (isB2BCandidate && profile.tier !== 'conservative') {
    return {
      shortTitle: '선택 짧은 백투백 (또는 회복 걷기)',
      tags: ['b2b', 'easy'],
      run: {
        title: '선택적 짧은 백투백 이지 런 (조건 충족 시)',
        mode: 'recovery',
        targetMinutesMin: 40,
        targetMinutesMax: 60,
        zoneLabel: 'Zone 1~2 · 저강도',
        rpeRange: 'RPE 2~3',
        outdoorGainMinM: null,
        outdoorGainMaxM: null,
        outdoorLossExpected: false,
        downhillJogMinutes: null,
        treadmillMinutes: null,
        treadmillInclineLabel: null,
        treadmillInclinePctDefault: null,
        fuelTargetGramsPerHour: null,
        poleNote: null,
        footRoutineIncluded: false,
        details: [
          '최근 3주 안정 + 어제 낙상/무릎통증 없음 + 오늘 아침 계단·보행 정상일 때만 40~60분 평지 이지 런으로 진행합니다.',
          '조금이라도 무릎이 뻐근하거나 피로하면 주저 없이 25~35분 회복 걷기·자전거로 전환하세요.',
        ],
        lightReplacementTitle: '회복 걷기 또는 실내 자전거 25~30분',
        lightReplacementSummary: '러닝 대신 25~30분 가벼운 걷기·자전거 또는 완전 휴식으로 전환합니다.',
        lightTargetMinutes: 25,
      },
    };
  }

  const isPostTrail = raw.isTrailWeek;
  const isConservativePhase1 = profile.tier === 'conservative' && raw.phase === 1;
  const recoveryMin = raw.isDeload ? 20 : isConservativePhase1 ? 20 : 25;
  const recoveryMax = raw.isDeload ? 30 : isConservativePhase1 ? 35 : 40;

  return {
    shortTitle: isPostTrail ? '산악 다음 날 회복 활동' : '회복 걷기 · 저충격 유산소',
    tags: ['recovery'],
    run: {
      title: isPostTrail
        ? '회복 걷기 · 실내 자전거 (산악 다음 날 보호)'
        : raw.week === 13 || raw.week === 15
          ? '회복 유산소 (컨디션 최상 시 선택 35~45분 평지 이지)'
          : '회복 걷기 · 저충격 유산소 (또는 가벼운 이지)',
      mode: 'recovery',
      targetMinutesMin: recoveryMin,
      targetMinutesMax: recoveryMax,
      zoneLabel: 'Zone 1 · 회복',
      rpeRange: 'RPE 1~2',
      outdoorGainMinM: null,
      outdoorGainMaxM: null,
      outdoorLossExpected: false,
      downhillJogMinutes: null,
      treadmillMinutes: null,
      treadmillInclineLabel: null,
      treadmillInclinePctDefault: null,
      fuelTargetGramsPerHour: null,
      poleNote: null,
      footRoutineIncluded: false,
      details: isPostTrail
        ? [
            '산악 내리막 다음 날은 지연성 근육통(24~72시간)이 올라오는 구간입니다. 러닝을 강제하지 않고 걷기·자전거 20~40분으로 혈류만 순환시킵니다.',
            '회복 활동을 완료해도 이번 주 계획을 100% 지킨 것으로 인정됩니다.',
          ]
        : [
            `전날 롱런의 피로를 풀어내는 ${recoveryMin}~${recoveryMax}분 걷기·자전거·아주 가벼운 조깅 중 선택합니다.`,
            '주 6일 활동은 주 6일 러닝 의무가 아닙니다. 아침 계단이 무거우면 완전 휴식을 선택하세요.',
          ],
      lightReplacementTitle: '완전 휴식 또는 15~20분 산책',
      lightReplacementSummary: '가볍게 15분 산책하거나 휴식을 취하고 수면·수분을 채웁니다.',
      lightTargetMinutes: 15,
    },
  };
}

export function buildBlock1Plan(profile: UserProfile): WeekPlan[] {
  let selectedTemplates: RawWeekTemplate[];
  if (profile.blockLength === 16) {
    selectedTemplates = RAW_20_WEEKS.slice(0, 16);
  } else if (profile.blockLength === 18) {
    // 1..16 + 17(통합 점검으로 전환) + 18(전환 회복주)
    selectedTemplates = [
      ...RAW_20_WEEKS.slice(0, 16),
      {
        ...RAW_20_WEEKS[17], // 18주차 점검 내용 활용
        week: 17,
        phaseName: 'Phase 5 · 통합 점검 & 전환',
        phaseFocus: '18주 코스 통합 산악·폴·보급 점검 롱런',
      },
      {
        ...RAW_20_WEEKS[19], // 20주차 전환 회복 내용 활용
        week: 18,
        phaseName: 'Phase 5 · 통합 점검 & 전환',
        phaseFocus: '18주 코스 마무리 회복 & Block 2 진입 평가',
      },
    ];
  } else {
    selectedTemplates = RAW_20_WEEKS;
  }

  return selectedTemplates.map((raw) => {
    const scaled = scaleWeekTargets(raw, profile);
    const tue = buildTuesdayRun(raw, profile, scaled.totalHoursMax);
    const strengthA = buildStrengthA(raw.week, raw.phase, raw.isDeload, raw.isTrailWeek, profile);
    const strengthB = buildStrengthB(raw.week, raw.phase, raw.isDeload, raw.isTrailWeek, profile);
    const thuRun = buildThursdayRun(raw, profile, scaled.treadmillClimbMinMax);
    const sat = buildSaturdayRun(raw, profile, scaled);
    const sun = buildSundayRun(raw, profile);

    const wedMin = raw.isDeload ? 25 : profile.tier === 'conservative' ? 25 : 35;
    const wedMax = raw.isDeload ? 35 : profile.tier === 'conservative' ? 40 : 50;
    const friMin = raw.isDeload ? 20 : 25;
    const friMax = raw.isDeload ? 30 : profile.tier === 'conservative' ? 35 : 40;

    const tueTags: SessionTag[] = [
      ...(tue.isQuality ? (['quality_run'] as SessionTag[]) : (['easy'] as SessionTag[])),
      'heavy_knee',
      ...(raw.phase === 3 && !raw.isDeload ? (['eccentric_new'] as SessionTag[]) : []),
      ...(strengthA.some((e) => e.category === 'plyo') ? (['plyo'] as SessionTag[]) : []),
    ];

    const days: DayPlan[] = [
      {
        dayIndex: 0,
        dayLabel: '월',
        shortTitle: '완전 휴식 & 모빌리티',
        isHardDay: false,
        tags: ['rest'],
        run: {
          title: '완전 휴식 (회복 & 다음 아침 체크)',
          mode: 'rest',
          targetMinutesMin: 0,
          targetMinutesMax: 10,
          zoneLabel: '완전 휴식',
          rpeRange: 'RPE 0~1',
          outdoorGainMinM: null,
          outdoorGainMaxM: null,
          outdoorLossExpected: false,
          downhillJogMinutes: null,
          treadmillMinutes: null,
          treadmillInclineLabel: null,
          treadmillInclinePctDefault: null,
          fuelTargetGramsPerHour: null,
          poleNote: null,
          footRoutineIncluded: false,
          details: [
            '지난주 못 한 운동을 휴식일에 몰아서 보충하지 않습니다.',
            '선택: 편안한 고관절·발목 가동성 스트레칭 5~10분 (통증 부위 강한 폼롤링 금지).',
            '휴식일에도 상단 1탭 체크로 주말 피로가 잘 풀렸는지 기록하면 화요일 강도 조절에 도움이 됩니다.',
          ],
          lightReplacementTitle: '완전 휴식 유지',
          lightReplacementSummary: '충분한 수면과 식사로 회복에 집중합니다.',
          lightTargetMinutes: 0,
        },
        strengthType: null,
        strengthTitle: null,
        strengthSeparationNote: null,
        exercises: [],
        scienceTipId: 'rest',
      },
      {
        dayIndex: 1,
        dayLabel: '화',
        shortTitle: tue.isQuality ? '품질 런 + 스트렝스 A' : '이지 런 + 스트렝스 A',
        isHardDay: tue.isQuality,
        tags: tueTags,
        run: tue.run,
        strengthType: 'A',
        strengthTitle: '스트렝스 A · 스쿼트 · RDL(보조) · 맨몸 카프 · 어깨',
        strengthSeparationNote:
          '가능하면 러닝 먼저 수행 후 3~6시간 간격을 두고 근력 A를 진행하세요. 같은 시간대에 이어서 할 때는 수분·탄수화물 섭취 후 근력 세트를 25~40% 감량합니다.',
        exercises: strengthA,
        scienceTipId: 'quality_strength_a',
      },
      {
        dayIndex: 2,
        dayLabel: '수',
        shortTitle: '이지 런 + 발 내재근 5분',
        isHardDay: false,
        tags: ['easy'],
        run: {
          title: '편안한 이지 런 (Zone 2) + 발 내재근 5분',
          mode: 'road',
          targetMinutesMin: wedMin,
          targetMinutesMax: wedMax,
          zoneLabel: 'Zone 2 · 회복 유산소',
          rpeRange: 'RPE 2~3',
          outdoorGainMinM: null,
          outdoorGainMaxM: null,
          outdoorLossExpected: false,
          downhillJogMinutes: null,
          treadmillMinutes: null,
          treadmillInclineLabel: null,
          treadmillInclinePctDefault: null,
          fuelTargetGramsPerHour: null,
          poleNote: null,
          footRoutineIncluded: true,
          details: [
            `화요일 근력 A 다음 날입니다. 대화 가능한 아주 편안한 페이스로 ${wedMin}~${wedMax}분 달립니다.`,
            '전날 무릎 반응이 뻣뻣하면 평지 이지 대신 저충격 20~30분 걷기·자전거로 전환하세요.',
            '운동 전후 5분 발 내재근 루틴(짧은발·발가락 분리·지지 한 발 서기)을 함께 챙깁니다.',
          ],
          lightReplacementTitle: '저충격 걷기·자전거 20~30분',
          lightReplacementSummary: '러닝 충격 없이 20~30분 가볍게 순환 운동만 수행합니다.',
          lightTargetMinutes: 20,
        },
        strengthType: null,
        strengthTitle: null,
        strengthSeparationNote: null,
        exercises: [],
        scienceTipId: 'easy_foot',
      },
      {
        dayIndex: 3,
        dayLabel: '목',
        shortTitle: raw.isDeload ? '이지 런 + 스트렝스 B(경량)' : '경사 하이킹 + 스트렝스 B',
        isHardDay: false,
        tags: ['easy', 'heavy_knee', ...(raw.phase === 3 && !raw.isDeload ? (['eccentric_new'] as SessionTag[]) : [])],
        run: thuRun,
        strengthType: 'B',
        strengthTitle: raw.isTrailWeek
          ? '스트렝스 B · 불가리안(유지) · RDL · 맨몸 카프 · 로우/삼두'
          : '스트렝스 B · 불가리안 · RDL · 맨몸 카프 · 로우/삼두',
        strengthSeparationNote: raw.isTrailWeek
          ? '토요일 산악 롱런 주간이므로 하체 세트를 1~2세트 유지 용량으로 줄여 다리 피로를 아낍니다.'
          : '저강도 경사 하이킹과 병행하므로 러닝/하이킹 후 바로 이어서 수행해도 무리가 적습니다.',
        exercises: strengthB,
        scienceTipId: 'incline_strength_b',
      },
      {
        dayIndex: 4,
        dayLabel: '금',
        shortTitle: raw.isTrailWeek || raw.isDeload ? '가벼운 이지 런 + 발 루틴' : '이지 런 + 선택 스트라이드',
        isHardDay: false,
        tags: ['easy'],
        run: {
          title:
            raw.isTrailWeek || raw.isDeload
              ? '가벼운 이지 런 (주말 산악 준비)'
              : '이지 런 + 컨디션 좋을 때만 평지 스트라이드',
          mode: 'road',
          targetMinutesMin: friMin,
          targetMinutesMax: friMax,
          zoneLabel: 'Zone 2 · 가볍게',
          rpeRange: 'RPE 2~3',
          outdoorGainMinM: null,
          outdoorGainMaxM: null,
          outdoorLossExpected: false,
          downhillJogMinutes: null,
          treadmillMinutes: null,
          treadmillInclineLabel: null,
          treadmillInclinePctDefault: null,
          fuelTargetGramsPerHour: null,
          poleNote: null,
          footRoutineIncluded: true,
          details: [
            `토요일 롱런을 앞두고 다리를 가볍게 푸는 ${friMin}~${friMax}분 이지 런입니다.`,
            raw.isTrailWeek || raw.isDeload
              ? '내일 산악 롱런(또는 회복주)이므로 스트라이드는 생략하고 장비·양말·보급을 미리 챙겨두세요.'
              : '몸이 가볍고 무릎 반응이 완벽할 때만 마무리 후 평지 10~15초 스트라이드 4회 (완전 회복).',
          ],
          lightReplacementTitle: '20분 산책 또는 휴식',
          lightReplacementSummary: '내일 롱런을 위해 20분 가벼운 산책이나 휴식으로 에너지를 아낍니다.',
          lightTargetMinutes: 20,
        },
        strengthType: null,
        strengthTitle: null,
        strengthSeparationNote: null,
        exercises: [],
        scienceTipId: 'easy_strides',
      },
      {
        dayIndex: 5,
        dayLabel: '토',
        shortTitle: raw.isTrailWeek ? '격주 산악 트레일 롱런' : '로드 롱런 + 트레드밀 경사',
        isHardDay: !raw.isDeload,
        tags: sat.tags,
        run: sat.run,
        strengthType: null,
        strengthTitle: null,
        strengthSeparationNote: null,
        exercises: [],
        scienceTipId: raw.isTrailWeek ? 'long_trail' : 'long_road_tm',
      },
      {
        dayIndex: 6,
        dayLabel: '일',
        shortTitle: sun.shortTitle,
        isHardDay: false,
        tags: sun.tags,
        run: sun.run,
        strengthType: null,
        strengthTitle: null,
        strengthSeparationNote: null,
        exercises: [],
        scienceTipId: 'sunday_recovery',
      },
    ];

    return {
      weekNumber: raw.week,
      phaseNumber: raw.phase,
      phaseName: raw.phaseName,
      phaseFocus: raw.phaseFocus,
      isDeload: raw.isDeload,
      isTrailWeek: raw.isTrailWeek,
      isLoadIncreaseWeek: raw.isLoadIncreaseWeek,
      totalHoursMin: scaled.totalHoursMin,
      totalHoursMax: scaled.totalHoursMax,
      outdoorGainMinM: scaled.outdoorGainMinM,
      outdoorGainMaxM: scaled.outdoorGainMaxM,
      treadmillClimbMinMin: scaled.treadmillClimbMinMin,
      treadmillClimbMinMax: scaled.treadmillClimbMinMax,
      fuelGuide: raw.fuelGuide,
      weeklyCoachNote: raw.coachNote,
      days,
    };
  });
}

export function getDayKey(weekNumber: number, dayIndex: number): string {
  return `W${String(weekNumber).padStart(2, '0')}-D${dayIndex}`;
}

export function getPrevDayKey(weekNumber: number, dayIndex: number): string | null {
  if (dayIndex > 0) {
    return getDayKey(weekNumber, dayIndex - 1);
  }
  if (weekNumber > 1) {
    return getDayKey(weekNumber - 1, 6);
  }
  return null;
}

export function getNextDayKey(weekNumber: number, dayIndex: number, maxWeek: number): string | null {
  if (dayIndex < 6) {
    return getDayKey(weekNumber, dayIndex + 1);
  }
  if (weekNumber < maxWeek) {
    return getDayKey(weekNumber + 1, 0);
  }
  return null;
}
