import { Sparkles, X } from 'lucide-react';
import { LanternWish } from '../config/loveConfig';

interface WishModalProps {
  wish: LanternWish | null;
  onClose: () => void;
}

export function WishModal({ wish, onClose }: WishModalProps) {
  if (!wish) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel relative w-full max-w-md rounded-3xl p-7 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 cursor-pointer rounded-full p-1.5 text-amber-100/60 transition hover:bg-white/10 hover:text-amber-100"
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <div
          className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 px-3 py-1 text-xs font-medium text-amber-100"
          style={{ backgroundColor: `${wish.accentColor}22` }}
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-200" />
          <span>Đèn Trời • {wish.tag}</span>
        </div>

        <h3 className="font-display text-champagne-gradient mb-3 text-3xl font-semibold">
          {wish.title}
        </h3>

        <p className="mb-6 text-sm leading-relaxed text-amber-50/90 sm:text-base">
          “{wish.message}”
        </p>

        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-amber-200/35 bg-amber-200/15 px-6 py-2 text-xs font-semibold tracking-wide text-amber-100 transition hover:bg-amber-200/25"
        >
          Lưu giữ điều ước ✨
        </button>
      </div>
    </div>
  );
}
