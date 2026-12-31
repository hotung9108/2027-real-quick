import { FormEvent, useState } from 'react';
import { Check, Send, Sparkles, X } from 'lucide-react';
import { sendPartnerNotification } from '../services/notifyService';

interface SendWishModalProps {
  isOpen: boolean;
  receiverName: string;
  senderName: string;
  onSuccessLaunch: () => void;
  onClose: () => void;
}

export function SendWishModal({
  isOpen,
  receiverName,
  senderName,
  onSuccessLaunch,
  onClose,
}: SendWishModalProps) {
  const [wishText, setWishText] = useState('');
  const [sending, setSending] = useState(false);
  const [sentState, setSentState] = useState<'idle' | 'sent' | 'copied_fallback'>('idle');

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = wishText.trim();
    if (!text || sending) return;

    setSending(true);
    const res = await sendPartnerNotification({
      type: 'partner_wish',
      receiverName,
      senderName,
      title: `Điều ước năm mới 2027 từ ${receiverName}`,
      detail: text,
      timestamp: new Date().toLocaleString('vi-VN'),
    });
    setSending(false);
    onSuccessLaunch();

    if (res.status === 'sent') {
      setSentState('sent');
    } else {
      try {
        await navigator.clipboard.writeText(`✨ Điều ước 2027 của ${receiverName}: "${text}"`);
      } catch {
        // Ignore
      }
      setSentState('copied_fallback');
    }
  };

  const handleResetAndClose = () => {
    setSentState('idle');
    setWishText('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={handleResetAndClose}
    >
      <div
        className="glass-panel relative w-full max-w-md rounded-3xl p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleResetAndClose}
          className="absolute right-4 top-4 cursor-pointer rounded-full p-2 text-amber-100/60 transition hover:bg-white/10 hover:text-amber-100"
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        {sentState === 'idle' ? (
          <form onSubmit={handleSubmit}>
            <div className="mb-4 flex items-center gap-2 text-amber-200">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs uppercase tracking-[0.22em]">Thả Điều Ước 2027</span>
            </div>

            <h2 className="font-display text-champagne-gradient mb-2 text-3xl font-semibold">
              Gửi Lời Nhắn Cho {senderName}
            </h2>
            <p className="mb-5 text-xs leading-relaxed text-amber-100/75">
              Viết một điều ước năm mới hoặc điều em muốn làm cùng nhau trong năm 2027 nhé!
            </p>

            <textarea
              rows={4}
              value={wishText}
              onChange={(e) => setWishText(e.target.value)}
              placeholder="Ví dụ: Năm 2027 em muốn mình cùng đi Đà Lạt ngắm hoa đào..."
              className="w-full rounded-2xl border border-amber-200/25 bg-black/35 p-3.5 text-sm text-amber-50 outline-none transition placeholder:text-amber-100/35 focus:border-amber-200/65"
            />

            <button
              type="submit"
              disabled={!wishText.trim() || sending}
              className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-500/85 to-amber-500/85 px-5 py-3 text-xs font-semibold tracking-wide text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{sending ? 'Đang thả điều ước...' : `Gửi điều ước tới ${senderName}`}</span>
            </button>
          </form>
        ) : (
          <div className="py-4 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-200">
              <Check className="h-6 w-6" />
            </div>
            <h3 className="font-display text-champagne-gradient mb-2 text-3xl font-semibold">
              Điều Ước Đã Bay Lên Trời ✨
            </h3>
            <p className="mb-6 text-xs leading-relaxed text-amber-100/80">
              {sentState === 'sent'
                ? `Lời nhắn của em đã được gửi thẳng tới ${senderName} kèm một màn pháo hoa trái tim!`
                : `Điều ước đã được sao chép vào bộ nhớ tạm — em có thể dán gửi cho ${senderName} ngay nhé!`}
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="cursor-pointer rounded-full border border-amber-200/35 bg-amber-200/15 px-6 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-200/25"
            >
              Quay lại ngắm pháo hoa
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
