import { CheckCircle2, ChevronRight, Compass, Mountain } from 'lucide-react';
import { BLOCK2_ROADMAP_SUMMARY, BLOCK2_TRANSITION_CHECKLIST } from '../data/science';
import { getDayKey } from '../data/program';
import type { DayLog, UserProfile, WeekPlan } from '../types/training';

interface PlanRoadmapViewProps {
  profile: UserProfile;
  weeks: WeekPlan[];
  selectedWeek: number;
  allLogs: Record<string, DayLog>;
  onSelectWeek: (weekNumber: number) => void;
}

export function PlanRoadmapView({
  profile,
  weeks,
  selectedWeek,
  allLogs,
  onSelectWeek,
}: PlanRoadmapViewProps) {
  // Group weeks by phaseNumber
  const phases = Array.from(new Set(weeks.map((w) => w.phaseNumber))).map((phaseNum) => {
    const phaseWeeks = weeks.filter((w) => w.phaseNumber === phaseNum);
    return {
      phaseNumber: phaseNum,
      phaseName: phaseWeeks[0]?.phaseName ?? `Phase ${phaseNum}`,
      weeks: phaseWeeks,
    };
  });

  const getWeekCompletedCount = (weekNumber: number, week: WeekPlan) => {
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const log = allLogs[getDayKey(weekNumber, i)];
      const day = week.days[i];
      if (!log || !day) continue;
      const done =
        day.run.mode === 'rest'
          ? Boolean(log.preCheck.checkedAt)
          : log.run.completed && (!day.strengthType || log.strength.completed);
      if (done) count += 1;
    }
    return count;
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <p className="type-sm font-medium text-[var(--accent-sage)] tabular-nums">
          Block 1 · 총 {profile.blockLength}주 주기화 · 시작일 {profile.startDate}
        </p>
        <h1 className="type-display text-[var(--text-primary)]">
          100K를 향한 {profile.blockLength}주 여정
        </h1>
        <p className="type-body text-[var(--text-secondary)]">
          짝수 주는 산악 트레일 내리막 적응, 홀수 주는 로드와 트레드밀 경사 하이킹, 매 4주차는 회복주로 구성됩니다. 원하는 주차를 눌러 바로 이동할 수 있습니다.
        </p>
      </header>

      {/* Phase Groups */}
      <div className="space-y-5">
        {phases.map((phase) => (
          <section
            key={phase.phaseNumber}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
          >
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-3.5">
              <h2 className="type-heading text-[var(--text-primary)]">{phase.phaseName}</h2>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {phase.weeks.map((w) => {
                const doneCount = getWeekCompletedCount(w.weekNumber, w);
                const isCurrent = w.weekNumber === selectedWeek;
                return (
                  <button
                    key={w.weekNumber}
                    type="button"
                    onClick={() => onSelectWeek(w.weekNumber)}
                    className={`ui-transition flex w-full items-center justify-between gap-3 px-5 py-4 text-left ${
                      isCurrent ? 'bg-[var(--bg-sage-soft)]' : 'hover:bg-[var(--bg-page)]'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="tabular-nums type-body font-bold text-[var(--text-primary)]">
                          {w.weekNumber}주차
                        </span>
                        <span className="type-sm font-semibold text-[var(--accent-sage)]">
                          {w.isDeload ? '회복주 (Deload)' : w.isTrailWeek ? '산악 트레일' : '로드 + 트레드밀'}
                        </span>
                        {w.isTrailWeek && !w.isDeload && (
                          <Mountain className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" aria-hidden="true" />
                        )}
                      </div>
                      <p className="type-sm text-[var(--text-secondary)] line-clamp-2">{w.phaseFocus}</p>
                      <p className="tabular-nums type-sm font-medium text-[var(--text-primary)]">
                        {w.totalHoursMin}~{w.totalHoursMax}시간 · 실외 D+ {w.outdoorGainMinM}~{w.outdoorGainMaxM}m · TM {w.treadmillClimbMinMin}~{w.treadmillClimbMinMax}분
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="tabular-nums type-sm font-semibold text-[var(--text-secondary)]">
                        {doneCount}/7
                      </span>
                      {doneCount === 7 ? (
                        <CheckCircle2 className="h-5 w-5 text-[var(--accent-sage)]" aria-label="주간 완료" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-[var(--border-strong)]" aria-hidden="true" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Block 2 Transition Guide */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex items-center gap-2 text-[var(--accent-terracotta)]">
          <Compass className="h-5 w-5" aria-hidden="true" />
          <h2 className="type-heading text-[var(--text-primary)]">
            Block 1 이후: 100K 대회 특화 Block 2 (16~20주) 연계 가이드
          </h2>
        </div>

        <p className="type-body text-[var(--text-secondary)]">
          Block 1을 마친 뒤 아래 5가지 진입 기준을 모두 충족하면, 내년 9~11월 대회 날짜에서 역산한 Block 2로 자연스럽게 넘어갑니다. 기준에 미달하면 달력 일정만 따라가지 않고 유지·평가 주간을 먼저 가집니다.
        </p>

        <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
          <h3 className="type-sm font-bold text-[var(--accent-sage)]">Block 2 진입 기준 체크리스트</h3>
          <ul className="space-y-1.5 type-body text-[var(--text-primary)] list-disc pl-5">
            {BLOCK2_TRANSITION_CHECKLIST.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
          <h3 className="type-sm font-bold text-[var(--accent-sage)]">Block 2 단계별 흐름 미리보기</h3>
          <div className="divide-y divide-[var(--border-subtle)]">
            {BLOCK2_ROADMAP_SUMMARY.map((item, idx) => (
              <div key={idx} className="py-2.5 first:pt-0 last:pb-0">
                <p className="type-body font-bold text-[var(--text-primary)]">{item.stage}</p>
                <p className="type-sm text-[var(--text-secondary)] mt-0.5">{item.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
