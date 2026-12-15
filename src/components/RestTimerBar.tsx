import { useEffect, useRef } from 'react';
import { Pause, Play, RotateCcw, Timer, X } from 'lucide-react';

interface RestTimerBarProps {
  label: string;
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  onToggleRun: () => void;
  onAdjust: (delta: number) => void;
  onReset: () => void;
  onClose: () => void;
  onTick: () => void;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // Ignore audio context block
  }
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate([120, 80, 120]);
    }
  } catch {
    // Ignore
  }
}

export function RestTimerBar({
  label,
  remainingSeconds,
  totalSeconds,
  isRunning,
  onToggleRun,
  onAdjust,
  onReset,
  onClose,
  onTick,
}: RestTimerBarProps) {
  const prevRemainingRef = useRef(remainingSeconds);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      onTick();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, onTick]);

  useEffect(() => {
    if (prevRemainingRef.current > 0 && remainingSeconds === 0) {
      playGentleChime();
    }
    prevRemainingRef.current = remainingSeconds;
  }, [remainingSeconds]);

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const progress = totalSeconds > 0 ? Math.max(0, Math.min(100, ((totalSeconds - remainingSeconds) / totalSeconds) * 100)) : 100;

  return (
    <div
      className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto max-w-xl px-4"
      role="status"
      aria-live="polite"
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--accent-sage)] bg-[var(--text-primary)] text-[#FAF7F2] shadow-lg">
        <div className="h-1 w-full bg-white/15">
          <div
            className="ui-transition h-full bg-[#9FC2A7]"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="px-4 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0 text-[#C8DEC9]">
              <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate type-sm font-medium">{label}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="ui-transition rounded-lg p-1 text-[#C8DEC9] hover:bg-white/15"
              aria-label="타이머 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="tabular-nums text-xl font-bold tracking-tight">
              {remainingSeconds === 0 ? '휴식 완료' : formatted}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onAdjust(-15)}
                className="ui-transition rounded-lg bg-white/10 px-2.5 py-2 type-sm font-semibold tabular-nums hover:bg-white/20"
                aria-label="15초 줄이기"
              >
                -15s
              </button>
              <button
                type="button"
                onClick={() => onAdjust(15)}
                className="ui-transition rounded-lg bg-white/10 px-2.5 py-2 type-sm font-semibold tabular-nums hover:bg-white/20"
                aria-label="15초 늘리기"
              >
                +15s
              </button>
              <button
                type="button"
                onClick={onToggleRun}
                className="ui-transition rounded-lg bg-[#5A8264] p-2 text-white hover:bg-[#4C7155]"
                aria-label={isRunning ? '일시정지' : '시작'}
              >
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onReset}
                className="ui-transition rounded-lg bg-white/10 p-2 hover:bg-white/20"
                aria-label="타이머 초기화"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
