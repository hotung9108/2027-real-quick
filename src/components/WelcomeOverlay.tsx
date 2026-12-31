import { FormEvent, useState } from 'react';
import { Heart, Lock, Sparkles } from 'lucide-react';

interface WelcomeOverlayProps {
  receiverName: string;
  senderName: string;
  subtitle: string;
  passcode: string;
  passcodeHint: string;
  onEnter: () => void;
}

export function WelcomeOverlay({
  receiverName,
  senderName,
  subtitle,
  passcode,
  passcodeHint,
  onEnter,
}: WelcomeOverlayProps) {
  const requiresPasscode = passcode.trim().length > 0;
  const [inputCode, setInputCode] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!requiresPasscode) {
      onEnter();
      return;
    }

    const trimmed = inputCode.trim();
    if (!trimmed || checking) {
      setError(true);
      return;
    }

    setChecking(true);
    try {
      const res = await fetch('/api/verify-passcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: trimmed }),
      });

      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean };
        setChecking(false);
        if (data.ok) {
          setError(false);
          onEnter();
        } else {
          setError(true);
        }
        return;
      }

      // In production, do NOT fall back to default 1402 if API errors
      if (!import.meta.env.DEV) {
        setChecking(false);
        setError(true);
        return;
      }
    } catch {
      if (!import.meta.env.DEV) {
        setChecking(false);
        setError(true);
        return;
      }
      // Fallback only for local `npm run dev` without Vercel API runtime
    }

    setChecking(false);
    if (trimmed.toLowerCase() === passcode.trim().toLowerCase()) {
      setError(false);
      onEnter();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05030d]/85 p-6 backdrop-blur-xl transition-opacity duration-700">
      <form
        onSubmit={handleSubmit}
        className="glass-panel relative w-full max-w-lg overflow-hidden rounded-3xl p-8 text-center sm:p-10"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/60 to-transparent" />

        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-rose-300/30 bg-rose-500/15 text-rose-200 shadow-inner">
          {requiresPasscode ? (
            <Lock className="h-6 w-6 text-amber-200" />
          ) : (
            <Heart className="h-7 w-7 fill-rose-300/60" />
          )}
        </div>

        <p className="mb-2 text-xs font-medium uppercase tracking-[0.28em] text-amber-200/75">
          Gửi riêng cho {receiverName}
        </p>

        <h1 className="font-display text-champagne-gradient mb-3 text-4xl font-semibold tracking-wide sm:text-5xl">
          Bến Đêm Giao Thừa 2027
        </h1>

        <p className="mx-auto mb-7 max-w-md text-sm leading-relaxed text-amber-100/80 sm:text-base">
          {subtitle}
        </p>

        {requiresPasscode && (
          <div className="mx-auto mb-6 max-w-xs">
            <label className="mb-2 block text-xs text-amber-200/80">
              Nhập mật mã kỷ niệm để mở khóa:
            </label>
            <input
              type="password"
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value);
                if (error) setError(false);
              }}
              placeholder="••••"
              autoFocus
              className={`w-full rounded-2xl border bg-black/35 px-4 py-3 text-center font-mono text-lg tracking-[0.35em] text-amber-50 outline-none transition placeholder:text-amber-100/30 ${
                error
                  ? 'border-rose-400/80 shadow-[0_0_20px_rgba(244,63,94,0.35)]'
                  : 'border-amber-200/30 focus:border-amber-200/70'
              }`}
            />
            <p className={`mt-2 text-xs ${error ? 'text-rose-300' : 'text-amber-100/55'}`}>
              {error ? `Chưa đúng rồi! Gợi ý: ${passcodeHint}` : `Gợi ý: ${passcodeHint}`}
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={checking}
          className="group relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border border-amber-200/50 bg-gradient-to-r from-rose-500/80 via-amber-500/70 to-rose-500/80 px-8 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_0_32px_rgba(244,114,182,0.38)] transition duration-300 hover:scale-[1.03] hover:shadow-[0_0_45px_rgba(251,191,36,0.5)] active:scale-95 disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
          <span>
            {checking
              ? 'Đang kiểm tra...'
              : requiresPasscode
                ? 'Mở khóa & Bước vào'
                : 'Bước vào đêm giao thừa'}
          </span>
        </button>

        <p className="mt-6 text-xs text-amber-100/50">
          Từ {senderName} • Bật âm thanh để cảm nhận trọn vẹn nhé
        </p>
      </form>
    </div>
  );
}
