import { useEffect, useState } from 'react';
import {
  Compass,
  Gift,
  Heart,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CameraPreset } from '../scene/ExperienceScene';

interface HudOverlayProps {
  targetDateIso: string;
  targetYear: number;
  receiverName: string;
  isMuted: boolean;
  isCelebrating: boolean;
  isGiftUnlocked: boolean;
  isDevMode: boolean;
  openedLanternCount: number;
  totalLanternCount: number;
  cameraPreset: CameraPreset;
  onToggleMute: () => void;
  onToggleCelebrate: () => void;
  onChangeCamera: (preset: CameraPreset) => void;
  onZoom: (dir: 'in' | 'out') => void;
  onLaunchHearts: () => void;
  onOpenGift: () => void;
  onOpenSendWish: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  finished: boolean;
}

function calcTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, finished: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    finished: false,
  };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function HudOverlay({
  targetDateIso,
  targetYear,
  receiverName,
  isMuted,
  isCelebrating,
  isGiftUnlocked,
  isDevMode,
  openedLanternCount,
  totalLanternCount,
  cameraPreset,
  onToggleMute,
  onToggleCelebrate,
  onChangeCamera,
  onZoom,
  onLaunchHearts,
  onOpenGift,
  onOpenSendWish,
}: HudOverlayProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calcTimeLeft(targetDateIso));

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(calcTimeLeft(targetDateIso));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetDateIso]);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-6">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="glass-pill pointer-events-auto flex items-center gap-2.5 rounded-2xl px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-200 sm:h-9 sm:w-9">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-amber-200/75 sm:text-[11px] sm:tracking-[0.2em]">
              {timeLeft.finished || isCelebrating
                ? `Chúc Mừng Năm Mới ${targetYear}`
                : `Đếm ngược ${targetYear} • ${receiverName}`}
            </p>
            {timeLeft.finished || isCelebrating ? (
              <p className="font-display text-sm font-semibold leading-tight text-amber-100 sm:text-lg">
                Khoảnh khắc Giao Thừa ✨
              </p>
            ) : (
              <div className="flex items-baseline gap-1 font-mono text-sm font-semibold text-amber-50 sm:gap-1.5 sm:text-lg">
                {timeLeft.days > 0 && <span>{timeLeft.days}d</span>}
                <span>{pad(timeLeft.hours)}</span>
                <span className="text-rose-300/80">:</span>
                <span>{pad(timeLeft.minutes)}</span>
                <span className="text-rose-300/80">:</span>
                <span className="text-rose-200">{pad(timeLeft.seconds)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="glass-pill hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-xs text-amber-100/85 sm:flex">
            <span>🏮 Đèn trời:</span>
            <span className="font-semibold text-amber-200">
              {openedLanternCount}/{totalLanternCount}
            </span>
          </div>

          {isDevMode && (
            <button
              type="button"
              onClick={onToggleCelebrate}
              className={`glass-pill cursor-pointer rounded-full px-2.5 py-2 text-[11px] font-medium transition hover:scale-105 sm:px-3.5 sm:text-xs ${
                isCelebrating
                  ? 'border-rose-300/60 bg-rose-500/30 text-rose-100'
                  : 'text-amber-100/90 hover:border-amber-200/45'
              }`}
              title="Chế độ Dev: Mock thời khắc 00:00 để test hộp quà"
            >
              {isCelebrating ? '🎆 Mock 00:00' : '🧪 Dev: Test 00:00'}
            </button>
          )}

          {/* Quick Zoom Controls for Mobile */}
          <div className="glass-pill flex items-center rounded-full p-0.5">
            <button
              type="button"
              onClick={() => onZoom('out')}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-amber-100/85 transition hover:bg-white/10"
              aria-label="Thu nhỏ toàn cảnh"
              title="Thu nhỏ toàn cảnh"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onZoom('in')}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-amber-100/85 transition hover:bg-white/10"
              aria-label="Phóng to"
              title="Phóng to"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Audio Visualizer + Mute Button */}
          <button
            type="button"
            onClick={onToggleMute}
            className="glass-pill flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-amber-100 transition hover:scale-105 hover:border-amber-200/45"
            aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {!isMuted && (
              <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
                <span className="h-2 w-0.5 animate-pulse rounded-full bg-amber-300" />
                <span className="h-3.5 w-0.5 animate-pulse rounded-full bg-rose-300 [animation-delay:150ms]" />
                <span className="h-2.5 w-0.5 animate-pulse rounded-full bg-amber-200 [animation-delay:300ms]" />
              </span>
            )}
            {isMuted ? (
              <VolumeX className="h-4 w-4 text-rose-300" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom Hint & Mobile-Optimized Dock */}
      <div className="pointer-events-none flex flex-col items-center gap-2 sm:gap-3">
        <p className="rounded-full bg-black/35 px-3 py-1 text-center text-[10px] tracking-wide text-amber-100/70 backdrop-blur-sm sm:px-3.5 sm:text-[11px]">
          Chạm bầu trời bắn pháo hoa • Kéo xoay 3D • Chạm đèn trời
        </p>

        <div className="glass-pill pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5 sm:gap-2 sm:px-3 sm:py-2">
          <button
            type="button"
            onClick={() => onChangeCamera('overview')}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3 sm:text-xs ${
              cameraPreset === 'overview'
                ? 'bg-amber-200/20 text-amber-100'
                : 'text-amber-100/70 hover:text-amber-100'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Toàn cảnh</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeCamera('sky')}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3 sm:text-xs ${
              cameraPreset === 'sky'
                ? 'bg-amber-200/20 text-amber-100'
                : 'text-amber-100/70 hover:text-amber-100'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Bầu trời</span>
          </button>

          {isGiftUnlocked && (
            <button
              type="button"
              onClick={() => {
                onChangeCamera('gift');
                onOpenGift();
              }}
              className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3 sm:text-xs ${
                cameraPreset === 'gift'
                  ? 'bg-rose-400/25 text-rose-100'
                  : 'text-amber-100/70 hover:text-amber-100'
              }`}
            >
              <Gift className="h-3.5 w-3.5" />
              <span>Hộp quà</span>
            </button>
          )}

          <div className="mx-0.5 hidden h-4 w-px bg-amber-200/20 sm:block" />

          <button
            type="button"
            onClick={onLaunchHearts}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-rose-500/25 px-3 py-1.5 text-[11px] font-semibold text-rose-100 transition hover:scale-105 hover:bg-rose-500/40 sm:px-3.5 sm:text-xs"
          >
            <Heart className="h-3.5 w-3.5 fill-rose-300/70" />
            <span>Pháo tim</span>
          </button>

          <button
            type="button"
            onClick={onOpenSendWish}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-purple-500/25 px-3 py-1.5 text-[11px] font-semibold text-purple-100 transition hover:scale-105 hover:bg-purple-500/40 sm:px-3.5 sm:text-xs"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Điều ước</span>
          </button>
        </div>
      </div>
    </div>
  );
}
