import { ArrowRight, Gift, Heart, Sparkles, X } from 'lucide-react';

interface LoveLetterModalProps {
  isOpen: boolean;
  title: string;
  paragraphs: string[];
  closing: string;
  senderName: string;
  receiverName: string;
  onContinueToVouchers: () => void;
  onClose: () => void;
}

export function LoveLetterModal({
  isOpen,
  title,
  paragraphs,
  closing,
  senderName,
  receiverName,
  onContinueToVouchers,
  onClose,
}: LoveLetterModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel custom-scroll relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top shimmer line */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/60 to-transparent" />

        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 cursor-pointer rounded-full p-2 text-amber-100/60 transition hover:bg-white/10 hover:text-amber-100"
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Step Indicator Badge */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-rose-500/15 px-3 py-1">
          <Heart className="h-3.5 w-3.5 fill-rose-300/70 text-rose-200" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200">
            Bước 1/2 • Lá Thư Trong Hộp Quà
          </span>
        </div>

        <p className="mb-1 text-xs text-amber-200/70">Gửi riêng tới {receiverName},</p>

        <h2 className="font-display mb-5 text-2xl font-semibold leading-snug text-[#fff3d6] sm:text-3xl">
          {title}
        </h2>

        <div className="space-y-4 rounded-2xl border border-amber-200/15 bg-black/20 p-4 text-sm leading-relaxed text-amber-50/90 sm:p-5 sm:text-[15px]">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="mt-6 text-right">
          <p className="font-display text-base italic text-amber-200/90 sm:text-lg">{closing}</p>
          <p className="mt-1 text-sm font-semibold text-rose-200">— {senderName}</p>
        </div>

        {/* Next Step CTA -> Open Gift Vouchers */}
        <div className="mt-7 border-t border-amber-200/15 pt-5">
          <button
            type="button"
            onClick={onContinueToVouchers}
            className="group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-amber-200/45 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500 px-6 py-3.5 text-xs font-semibold tracking-wide text-white shadow-[0_6px_28px_rgba(244,114,182,0.38)] transition duration-300 hover:scale-[1.02] hover:shadow-[0_8px_36px_rgba(251,191,36,0.48)] sm:text-sm"
          >
            <Gift className="h-4 w-4" />
            <span>Đọc xong thư • Mở Quà Hẹn Hò 2027</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
          <p className="mt-2.5 flex items-center justify-center gap-1 text-center text-[11px] text-amber-100/55">
            <Sparkles className="h-3 w-3 text-amber-300" />
            <span>Vẫn còn những tấm vé đặc quyền nằm dưới đáy hộp quà</span>
          </p>
        </div>
      </div>
    </div>
  );
}
