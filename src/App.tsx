import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, Compass, Flame, Mountain, Settings } from 'lucide-react';
import { OnboardingModal } from './components/OnboardingModal';
import { PlanRoadmapView } from './components/PlanRoadmapView';
import { RestTimerBar } from './components/RestTimerBar';
import { SettingsView } from './components/SettingsView';
import { TodayView } from './components/TodayView';
import { WeekView } from './components/WeekView';
import { buildBlock1Plan, getDayKey } from './data/program';
import { isWeightExerciseKey } from './engine/progression';
import {
  computeCurrentSlotFromStartDate,
  createEmptyDayLog,
  createInitialState,
  getEffectiveWeekDays,
  loadAppState,
  saveAppState,
} from './store/storage';
import type { AppState, DayLog, UserProfile } from './types/training';

type NavTab = 'today' | 'week' | 'plan' | 'settings';

interface ActiveTimer {
  label: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [timer, setTimer] = useState<ActiveTimer | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const weeks = useMemo(() => buildBlock1Plan(state.profile), [state.profile]);
  const safeWeekNum = Math.min(weeks.length, Math.max(1, state.selectedWeek));
  const currentWeekPlan = weeks[safeWeekNum - 1] ?? weeks[0];
  const orderedDays = useMemo(
    () => getEffectiveWeekDays(currentWeekPlan, state.weekSwaps),
    [currentWeekPlan, state.weekSwaps]
  );

  const dayKey = getDayKey(currentWeekPlan.weekNumber, state.selectedDayIndex);
  const currentDayLog: DayLog =
    state.logs[dayKey] ?? createEmptyDayLog(currentWeekPlan.weekNumber, state.selectedDayIndex);

  const handleCompleteOnboarding = (updatedProfile: UserProfile) => {
    const slot = computeCurrentSlotFromStartDate(updatedProfile.startDate, updatedProfile.blockLength);
    setState((prev) => ({
      ...prev,
      profile: updatedProfile,
      selectedWeek: slot.weekNumber,
      selectedDayIndex: slot.dayIndex,
    }));
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>, syncWeekToToday = false) => {
    setState((prev) => {
      const nextProfile = { ...prev.profile, ...patch };
      let nextWeek = Math.min(nextProfile.blockLength, prev.selectedWeek);
      let nextDay = prev.selectedDayIndex;
      if (syncWeekToToday) {
        const slot = computeCurrentSlotFromStartDate(nextProfile.startDate, nextProfile.blockLength);
        nextWeek = slot.weekNumber;
        nextDay = slot.dayIndex;
      }
      return {
        ...prev,
        profile: nextProfile,
        selectedWeek: nextWeek,
        selectedDayIndex: nextDay,
      };
    });
  };

  const handleUpdateDayLog = (
    updater: (prev: DayLog) => DayLog,
    updatedWeight?: { exerciseId: string; weightKg: number }
  ) => {
    setState((prev) => {
      const existing = prev.logs[dayKey] ?? createEmptyDayLog(currentWeekPlan.weekNumber, prev.selectedDayIndex);
      const nextLog = updater(existing);
      const nextLastWeights = updatedWeight
        ? { ...prev.lastWeights, [updatedWeight.exerciseId]: updatedWeight.weightKg }
        : prev.lastWeights;

      // Auto-register starting weight on first input if user didn't pre-fill it in onboarding/settings
      let nextProfile = prev.profile;
      if (
        updatedWeight &&
        isWeightExerciseKey(updatedWeight.exerciseId) &&
        prev.profile.startingWeights[updatedWeight.exerciseId] === null
      ) {
        nextProfile = {
          ...prev.profile,
          startingWeights: {
            ...prev.profile.startingWeights,
            [updatedWeight.exerciseId]: updatedWeight.weightKg,
          },
        };
      }

      return {
        ...prev,
        profile: nextProfile,
        logs: {
          ...prev.logs,
          [dayKey]: nextLog,
        },
        lastWeights: nextLastWeights,
      };
    });
  };

  const handleChangeWeek = (delta: number) => {
    setState((prev) => ({
      ...prev,
      selectedWeek: Math.min(weeks.length, Math.max(1, prev.selectedWeek + delta)),
    }));
  };

  const handleSwapDays = (indexA: number, indexB: number) => {
    setState((prev) => {
      const wNum = currentWeekPlan.weekNumber;
      const baseOrder = prev.weekSwaps[wNum] ?? [0, 1, 2, 3, 4, 5, 6];
      const nextOrder = [...baseOrder];
      const tmp = nextOrder[indexA];
      nextOrder[indexA] = nextOrder[indexB];
      nextOrder[indexB] = tmp;

      // Also swap any existing logs recorded for those two day slots so logs follow the swapped sessions cleanly
      const keyA = getDayKey(wNum, indexA);
      const keyB = getDayKey(wNum, indexB);
      const nextLogs = { ...prev.logs };
      const logA = nextLogs[keyA];
      const logB = nextLogs[keyB];
      if (logB) {
        nextLogs[keyA] = { ...logB, dayKey: keyA, dayIndex: indexA };
      } else {
        delete nextLogs[keyA];
      }
      if (logA) {
        nextLogs[keyB] = { ...logA, dayKey: keyB, dayIndex: indexB };
      } else {
        delete nextLogs[keyB];
      }

      return {
        ...prev,
        weekSwaps: { ...prev.weekSwaps, [wNum]: nextOrder },
        logs: nextLogs,
      };
    });
  };

  const handleResetWeekSwap = () => {
    setState((prev) => {
      const nextSwaps = { ...prev.weekSwaps };
      delete nextSwaps[currentWeekPlan.weekNumber];
      return { ...prev, weekSwaps: nextSwaps };
    });
  };

  const handleStartTimer = useCallback((label: string, seconds: number) => {
    setTimer({
      label,
      totalSeconds: seconds,
      remainingSeconds: seconds,
      isRunning: true,
    });
  }, []);

  const handleTickTimer = useCallback(() => {
    setTimer((prev) => {
      if (!prev || !prev.isRunning) return prev;
      if (prev.remainingSeconds <= 1) {
        return { ...prev, remainingSeconds: 0, isRunning: false };
      }
      return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
    });
  }, []);

  if (!state.profile.onboardingCompleted) {
    return <OnboardingModal profile={state.profile} onComplete={handleCompleteOnboarding} />;
  }

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Flame }> = [
    { id: 'today', label: '오늘', icon: Flame },
    { id: 'week', label: '주간', icon: CalendarDays },
    { id: 'plan', label: '로드맵', icon: Compass },
    { id: 'settings', label: '설정', icon: Settings },
  ];

  return (
    <div className="min-h-dvh bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Compact Sticky Top Masthead */}
      <div className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="flex items-center gap-2 text-left"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-sage)] text-white">
              <Mountain className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[1.0625rem] font-extrabold tracking-tight text-[var(--text-primary)]">
              원영 100K 로드
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const slot = computeCurrentSlotFromStartDate(
                state.profile.startDate,
                state.profile.blockLength
              );
              setState((prev) => ({
                ...prev,
                selectedWeek: slot.weekNumber,
                selectedDayIndex: slot.dayIndex,
              }));
              setActiveTab('today');
            }}
            className="ui-transition rounded-lg bg-[var(--bg-sage-soft)] px-2.5 py-1.5 type-sm font-semibold text-[var(--accent-sage)] tabular-nums hover:bg-[#dce8dd]"
          >
            오늘로 이동
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-xl px-4 pt-5 pb-nav-safe">
        {activeTab === 'today' && (
          <TodayView
            profile={state.profile}
            weekPlan={currentWeekPlan}
            orderedDays={orderedDays}
            selectedDayIndex={state.selectedDayIndex}
            dayLog={currentDayLog}
            allLogs={state.logs}
            lastWeights={state.lastWeights}
            onSelectDay={(idx) => setState((prev) => ({ ...prev, selectedDayIndex: idx }))}
            onChangeWeek={handleChangeWeek}
            onUpdateDayLog={handleUpdateDayLog}
            onStartTimer={handleStartTimer}
          />
        )}

        {activeTab === 'week' && (
          <WeekView
            weekPlan={currentWeekPlan}
            blockLength={state.profile.blockLength}
            orderedDays={orderedDays}
            isSwapped={Boolean(state.weekSwaps[currentWeekPlan.weekNumber])}
            allLogs={state.logs}
            onChangeWeek={handleChangeWeek}
            onJumpToDay={(idx) => {
              setState((prev) => ({ ...prev, selectedDayIndex: idx }));
              setActiveTab('today');
            }}
            onSwapDays={handleSwapDays}
            onResetWeekSwap={handleResetWeekSwap}
          />
        )}

        {activeTab === 'plan' && (
          <PlanRoadmapView
            profile={state.profile}
            weeks={weeks}
            selectedWeek={currentWeekPlan.weekNumber}
            allLogs={state.logs}
            onSelectWeek={(weekNum) => {
              setState((prev) => ({ ...prev, selectedWeek: weekNum }));
              setActiveTab('week');
            }}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            state={state}
            onUpdateProfile={handleUpdateProfile}
            onRestoreState={(restored) => setState(restored)}
            onResetAll={() => setState(createInitialState())}
          />
        )}
      </main>

      {/* Floating Built-in Rest Timer */}
      {timer && (
        <RestTimerBar
          label={timer.label}
          remainingSeconds={timer.remainingSeconds}
          totalSeconds={timer.totalSeconds}
          isRunning={timer.isRunning}
          onToggleRun={() => setTimer((p) => (p ? { ...p, isRunning: !p.isRunning } : null))}
          onAdjust={(delta) =>
            setTimer((p) =>
              p
                ? {
                    ...p,
                    remainingSeconds: Math.max(0, p.remainingSeconds + delta),
                    totalSeconds: Math.max(p.totalSeconds, p.remainingSeconds + delta),
                  }
                : null
            )
          }
          onReset={() =>
            setTimer((p) => (p ? { ...p, remainingSeconds: p.totalSeconds, isRunning: true } : null))
          }
          onClose={() => setTimer(null)}
          onTick={handleTickTimer}
        />
      )}

      {/* Mobile 4-Tab Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xs nav-bottom-safe"
        aria-label="하단 내비게이션"
      >
        <div className="mx-auto grid max-w-xl grid-cols-4 px-2 pt-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`ui-transition flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 ${
                  isActive ? 'text-[var(--accent-sage)] font-bold' : 'text-[var(--text-secondary)] font-medium'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="type-sm">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
