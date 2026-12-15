import { useRef, useState } from 'react';
import { Download, Smartphone, Trash2, Upload } from 'lucide-react';
import { exportBackupJson, parseAndValidateBackup } from '../store/storage';
import { WeightSetupPanel } from './WeightSetupPanel';
import type {
  AppState,
  BlockLength,
  KneeStatus,
  PolePlan,
  TrailExposure,
  UserProfile,
  VolumeTier,
} from '../types/training';

interface SettingsViewProps {
  state: AppState;
  onUpdateProfile: (patch: Partial<UserProfile>, syncWeekToToday?: boolean) => void;
  onRestoreState: (restored: AppState) => void;
  onResetAll: () => void;
}

export function SettingsView({
  state,
  onUpdateProfile,
  onRestoreState,
  onResetAll,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMessage, setBackupMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const { profile } = state;

  const handleExport = () => {
    exportBackupJson(state);
    setBackupMessage({
      type: 'ok',
      text: 'JSON 백업 파일을 저장했습니다. 장기 훈련 기록 보호를 위해 2~4주마다 한 번씩 백업해 두세요.',
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.ok) {
        setBackupMessage({ type: 'err', text: result.error });
      } else {
        onRestoreState(result.state);
        setBackupMessage({ type: 'ok', text: '백업 파일에서 모든 훈련 기록과 설정을 복원했습니다.' });
      }
    } catch {
      setBackupMessage({ type: 'err', text: '파일을 읽는 중 오류가 발생했습니다.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <p className="type-sm font-medium text-[var(--accent-sage)]">맞춤 설정 및 기록 보호</p>
        <h1 className="type-display text-[var(--text-primary)]">설정 · 백업</h1>
      </header>

      {/* Starting Weights & Progressive Overload Config (placed at top of Settings for instant access!) */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <WeightSetupPanel
          startingWeights={profile.startingWeights}
          weightIncrements={profile.weightIncrements}
          onChangeWeight={(key, value) =>
            onUpdateProfile({
              startingWeights: { ...profile.startingWeights, [key]: value },
            })
          }
          onChangeIncrement={(key, step) =>
            onUpdateProfile({
              weightIncrements: { ...profile.weightIncrements, [key]: step },
            })
          }
        />
      </section>

      {/* Profile Calibration */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
        <div className="p-5 space-y-3">
          <h2 className="type-heading text-[var(--text-primary)]">훈련 기반 및 일정 설정</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="type-sm text-[var(--text-secondary)]">이름</span>
              <input
                type="text"
                value={profile.athleteName}
                onChange={(e) => onUpdateProfile({ athleteName: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 type-body font-semibold text-[var(--text-primary)]"
              />
            </label>
            <label className="space-y-1">
              <span className="type-sm text-[var(--text-secondary)]">1주차 월요일 시작일</span>
              <input
                type="date"
                value={profile.startDate}
                onChange={(e) => onUpdateProfile({ startDate: e.target.value }, true)}
                className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 type-body font-semibold text-[var(--text-primary)]"
              />
            </label>
          </div>

          <div className="space-y-2 pt-1">
            <span className="type-sm font-medium text-[var(--text-secondary)]">주간 볼륨 유형</span>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1">
              {(
                [
                  { id: 'conservative', label: '보수형' },
                  { id: 'standard', label: '표준형' },
                  { id: 'advanced', label: '상급형' },
                ] as Array<{ id: VolumeTier; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateProfile({ tier: opt.id })}
                  className={`ui-transition rounded-lg px-2 py-2 type-sm font-semibold ${
                    profile.tier === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="type-sm text-[var(--text-secondary)]">최근 주간 평균 (시간)</span>
              <input
                type="number"
                step="0.1"
                min="1.5"
                max="12"
                value={profile.recentWeeklyHours}
                onChange={(e) =>
                  onUpdateProfile({ recentWeeklyHours: Math.max(1.5, Number(e.target.value) || 2.5) })
                }
                className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 type-body font-semibold text-[var(--text-primary)]"
              />
            </label>
            <label className="space-y-1">
              <span className="type-sm text-[var(--text-secondary)]">최근 최장 세션 (분)</span>
              <input
                type="number"
                step="5"
                min="30"
                max="240"
                value={profile.recentLongestMinutes}
                onChange={(e) =>
                  onUpdateProfile({ recentLongestMinutes: Math.max(30, Number(e.target.value) || 85) })
                }
                className="tabular-nums w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 type-body font-semibold text-[var(--text-primary)]"
              />
            </label>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <span className="type-sm font-medium text-[var(--text-secondary)]">Block 1 길이</span>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1">
              {([16, 18, 20] as BlockLength[]).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => onUpdateProfile({ blockLength: len })}
                  className={`ui-transition rounded-lg px-2 py-2 type-sm font-semibold tabular-nums ${
                    profile.blockLength === len
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {len}주
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="type-sm font-medium text-[var(--text-secondary)]">최근 4주 산악 노출</span>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1">
              {(
                [
                  { id: 'none', label: '없음' },
                  { id: 'limited', label: '가끔' },
                  { id: 'regular', label: '격주+' },
                ] as Array<{ id: TrailExposure; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateProfile({ recentTrailExposure: opt.id })}
                  className={`ui-transition rounded-lg px-2 py-2 type-sm font-semibold ${
                    profile.recentTrailExposure === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="type-sm font-medium text-[var(--text-secondary)]">무릎 프로그램 구분</span>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1">
              {(
                [
                  { id: 'asymptomatic', label: '무증상 예방' },
                  { id: 'mild_discomfort', label: '불편감 주의' },
                  { id: 'evaluated_tendinopathy', label: '평가된 건병증' },
                ] as Array<{ id: KneeStatus; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateProfile({ kneeStatus: opt.id })}
                  className={`ui-transition rounded-lg px-2 py-2 type-sm font-semibold ${
                    profile.kneeStatus === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="type-sm font-medium text-[var(--text-secondary)]">트레킹 폴 계획</span>
            <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-subtle)] p-1">
              {(
                [
                  { id: 'introduce_phase3', label: '9주 입문' },
                  { id: 'using_now', label: '사용 중' },
                  { id: 'none', label: '미사용' },
                ] as Array<{ id: PolePlan; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateProfile({ polePlan: opt.id })}
                  className={`ui-transition rounded-lg px-2 py-2 type-sm font-semibold ${
                    profile.polePlan === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-sage)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* JSON Backup & Restore */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="space-y-1">
          <h2 className="type-heading text-[var(--text-primary)]">로컬 기록 백업 · 복원 (JSON)</h2>
          <p className="type-sm text-[var(--text-secondary)]">
            모든 운동 기록은 현재 기기 브라우저(LocalStorage)에 안전하게 저장됩니다. 기기를 바꾸거나 브라우저 데이터를 비우기 전에 JSON 파일로 백업해 두세요.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="ui-transition inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-4 py-3 type-sm font-bold text-white hover:bg-[var(--accent-sage-hover)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>백업 내보내기</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="ui-transition inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-3 type-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent-sage)]"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>백업 불러오기</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {backupMessage && (
          <p
            className={`rounded-xl px-3.5 py-2.5 type-sm font-medium ${
              backupMessage.type === 'ok'
                ? 'bg-[var(--status-green-bg)] text-[var(--status-green-text)]'
                : 'bg-[var(--status-red-bg)] text-[var(--status-red-text)]'
            }`}
          >
            {backupMessage.text}
          </p>
        )}
      </section>

      {/* PWA Install Guide */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-[var(--accent-sage)]">
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <h2 className="type-heading text-[var(--text-primary)]">홈 화면에 앱처럼 설치하기 (PWA)</h2>
        </div>
        <ul className="space-y-1.5 type-sm text-[var(--text-secondary)] list-disc pl-5">
          <li>
            <strong>아이폰 (Safari):</strong> 하단 공유 버튼(네모 위 화살표) → <strong>홈 화면에 추가</strong>를 누르면 전체 화면 앱처럼 바로 열립니다.
          </li>
          <li>
            <strong>안드로이드 (Chrome):</strong> 우측 상단 메뉴(⋮) → <strong>앱 설치</strong> 또는 <strong>홈 화면에 추가</strong>를 선택하세요.
          </li>
          <li>
            오프라인 캐시가 지원되어 산속이나 헬스장 지하에서도 오늘의 운동과 타이머를 그대로 확인할 수 있습니다.
          </li>
        </ul>
      </section>

      {/* Danger Zone: Reset */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h2 className="type-body font-bold text-[var(--status-red-text)]">모든 기록 초기화</h2>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="ui-transition inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 type-sm font-semibold text-[var(--status-red-text)] hover:bg-[var(--status-red-bg)]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>초기화 준비</span>
          </button>
        ) : (
          <div className="space-y-2.5">
            <p className="type-sm text-[var(--status-red-text)]">
              저장된 모든 운동 기록과 무게 기록이 삭제됩니다. 먼저 위에서 JSON 백업을 받으셨나요?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="ui-transition rounded-xl bg-[var(--status-red-text)] px-4 py-2 type-sm font-bold text-white"
              >
                정말 초기화하기
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="ui-transition rounded-xl bg-[var(--bg-subtle)] px-4 py-2 type-sm font-semibold text-[var(--text-primary)]"
              >
                취소
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
