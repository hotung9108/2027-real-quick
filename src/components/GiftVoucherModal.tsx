import { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Film,
  Gift,
  PenLine,
  Plane,
  Send,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { LoveVoucher } from '../config/loveConfig';
import { NotifyStatus, sendPartnerNotification } from '../services/notifyService';

interface GiftVoucherModalProps {
  isOpen: boolean;
  receiverName: string;
  senderName: string;
  vouchers: LoveVoucher[];
  claimedIds: string[];
  customVoucherText: string;
  onClaimVoucher: (id: string) => void;
  onSaveCustomVoucher: (text: string) => void;
  onBackToLetter: () => void;
  onClose: () => void;
}

function VoucherIcon({ id }: { id: string }) {
  if (id.includes('dinner')) return <Utensils className="h-4 w-4 text-amber-200" />;
  if (id.includes('trip')) return <Plane className="h-4 w-4 text-rose-200" />;
  if (id.includes('movie')) return <Film className="h-4 w-4 text-purple-200" />;
  return <Crown className="h-4 w-4 text-amber-300" />;
}

export function GiftVoucherModal({
  isOpen,
  receiverName,
  senderName,
  vouchers,
  claimedIds,
  customVoucherText,
  onClaimVoucher,
  onSaveCustomVoucher,
  onBackToLetter,
  onClose,
}: GiftVoucherModalProps) {
  const [notifyMap, setNotifyMap] = useState<Record<string, NotifyStatus | 'sending'>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState('');

  if (!isOpen) return null;

  const isCustomClaimed = customVoucherText.trim().length > 0;

  const handleClaimCustom = async () => {
    const text = customInput.trim();
    if (!text || isCustomClaimed) return;
    onSaveCustomVoucher(text);
    void confetti({
      particleCount: 70,
      spread: 80,
      origin: { y: 0.65 },
      colors: ['#ffd180', '#ff8fb1', '#fff1d6', '#f472b6'],
    });

    setNotifyMap((prev) => ({ ...prev, custom: 'sending' }));
    const res = await sendPartnerNotification({
      type: 'voucher_claimed',
      receiverName,
      senderName,
      title: 'Vé Hẹn Hò Tự Thiết Kế (Theo Ý Em)',
      detail: text,
      code: '2027-CUSTOM',
      timestamp: new Date().toLocaleString('vi-VN'),
    });
    setNotifyMap((prev) => ({ ...prev, custom: res.status }));
  };

  const handleClaim = async (voucher: LoveVoucher) => {
    if (claimedIds.includes(voucher.id)) return;
    onClaimVoucher(voucher.id);
    void confetti({
      particleCount: 65,
      spread: 78,
      origin: { y: 0.65 },
      colors: ['#ffd180', '#ff8fb1', '#fff1d6', '#f472b6'],
    });

    setNotifyMap((prev) => ({ ...prev, [voucher.id]: 'sending' }));
    const res = await sendPartnerNotification({
      type: 'voucher_claimed',
      receiverName,
      senderName,
      title: voucher.title,
      detail: voucher.description,
      code: voucher.code,
      timestamp: new Date().toLocaleString('vi-VN'),
    });
    setNotifyMap((prev) => ({ ...prev, [voucher.id]: res.status }));
  };

  const handleCopy = async (voucher: LoveVoucher) => {
    const text = `🎁 ${receiverName} đã chốt vé quà Giao Thừa 2027: "${voucher.title}" (Mã: ${voucher.code})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(voucher.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel custom-scroll relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onBackToLetter}
          className="absolute left-4 top-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-200/25 bg-white/5 px-3 py-1.5 text-xs font-medium text-amber-100/85 transition hover:bg-white/15 hover:text-amber-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Đọc lại thư</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 cursor-pointer rounded-full p-2 text-amber-100/60 transition hover:bg-white/10 hover:text-amber-100"
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="mb-7 mt-4 text-center sm:mt-2">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200/40 bg-gradient-to-br from-rose-500/30 to-amber-500/20 text-amber-200 shadow-lg">
            <Gift className="h-6 w-6" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-200/80">
            Bước 2/2 • Bộ Sưu Tập Vé Đặc Quyền 2027
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-[#fff3d6] sm:text-3xl">
            Phiếu Hẹn Hò Dành Cho {receiverName}
          </h2>
          <p className="mt-1.5 text-xs text-amber-100/70">
            Mỗi tấm vé là một lời hứa — chạm để chốt vé em thích nhé!
          </p>
        </div>

        {/* Luxury Ticket Grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          {vouchers.map((v) => {
            const claimed = claimedIds.includes(v.id);
            const notifyStatus = notifyMap[v.id];
            const isCopied = copiedId === v.id;

            return (
              <div
                key={v.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border transition duration-300 ${
                  claimed
                    ? 'border-amber-300/60 bg-gradient-to-br from-rose-950/70 via-[#1f1030]/90 to-amber-950/50 shadow-[0_0_28px_rgba(251,191,36,0.16)]'
                    : 'border-amber-200/25 bg-gradient-to-br from-[#1b1130]/85 to-[#100a20]/90 hover:-translate-y-0.5 hover:border-amber-200/50'
                }`}
              >
                {/* Ticket Left & Right Semicircle Notches */}
                <span className="pointer-events-none absolute -left-2.5 bottom-16 h-5 w-5 rounded-full border-r border-amber-200/25 bg-[#0d081c]" />
                <span className="pointer-events-none absolute -right-2.5 bottom-16 h-5 w-5 rounded-full border-l border-amber-200/25 bg-[#0d081c]" />

                {/* Top Gold Foil Accent Strip */}
                <div
                  className={`h-1 w-full ${
                    claimed
                      ? 'bg-gradient-to-r from-amber-300 via-rose-300 to-amber-300'
                      : 'bg-gradient-to-r from-amber-200/30 via-rose-300/40 to-amber-200/30'
                  }`}
                />

                {/* Ticket Body */}
                <div className="p-5 pb-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-200/25 bg-amber-300/10">
                        <VoucherIcon id={v.id} />
                      </span>
                      <span className="rounded-full border border-amber-200/25 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                        {v.badge}
                      </span>
                    </div>

                    {claimed ? (
                      <span className="rounded-md border border-emerald-300/45 bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-emerald-200">
                        ĐÃ CHỐT • 2027
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] tracking-wider text-amber-100/45">
                        #{v.code}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display mb-1.5 text-lg font-semibold leading-snug text-amber-50 sm:text-xl">
                    {v.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-amber-100/75">{v.description}</p>
                </div>

                {/* Dashed Ticket Perforation Divider */}
                <div className="mx-4 border-t border-dashed border-amber-200/25" />

                {/* Ticket Stub Footer */}
                <div className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-amber-200/60">{v.validity}</span>

                    <div className="flex items-center gap-1.5">
                      {claimed && (
                        <button
                          type="button"
                          onClick={() => handleCopy(v)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-200/30 bg-white/5 px-2.5 py-1.5 text-[11px] text-amber-100 transition hover:bg-white/15"
                          title="Sao chép thẻ quà"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-300" />
                              <span>Đã chép</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Chép</span>
                            </>
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleClaim(v)}
                        disabled={claimed}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          claimed
                            ? 'cursor-default border border-emerald-300/30 bg-emerald-400/15 text-emerald-200'
                            : 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-[0_4px_18px_rgba(244,114,182,0.35)] hover:scale-105'
                        }`}
                      >
                        {claimed ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Đã nhận vé</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Chốt vé này</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {claimed && notifyStatus && (
                    <p className="mt-2 flex items-center gap-1 text-[11px] text-amber-200/80">
                      <Send className="h-3 w-3" />
                      {notifyStatus === 'sending' && `Đang báo cho ${senderName}...`}
                      {notifyStatus === 'sent' && `Đã gửi thông báo về máy ${senderName} ✨`}
                      {notifyStatus === 'not_configured' &&
                        `Bấm "Chép" để gửi vé này cho ${senderName} nhé!`}
                      {notifyStatus === 'error' &&
                        `Chưa gửi tự động được — em bấm "Chép" gửi ${senderName} nhé!`}
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          {/* 5th Option: Custom Partner-Written Date Ticket */}
          <div
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border transition duration-300 sm:col-span-2 ${
              isCustomClaimed
                ? 'border-amber-300/60 bg-gradient-to-br from-rose-950/70 via-[#1f1030]/90 to-amber-950/50 shadow-[0_0_28px_rgba(251,191,36,0.16)]'
                : 'border-amber-200/30 bg-gradient-to-br from-[#201336]/90 to-[#120b24]/95 hover:border-amber-200/55'
            }`}
          >
            <div
              className={`h-1 w-full ${
                isCustomClaimed
                  ? 'bg-gradient-to-r from-amber-300 via-rose-300 to-amber-300'
                  : 'bg-gradient-to-r from-purple-300/40 via-amber-200/50 to-rose-300/40'
              }`}
            />

            <div className="p-5 pb-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-200/30 bg-rose-400/15">
                    <PenLine className="h-4 w-4 text-rose-200" />
                  </span>
                  <span className="rounded-full border border-rose-300/30 bg-rose-400/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-200">
                    Theo Ý Em
                  </span>
                </div>

                {isCustomClaimed ? (
                  <span className="rounded-md border border-emerald-300/45 bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-emerald-200">
                    ĐÃ CHỐT • 2027
                  </span>
                ) : (
                  <span className="font-mono text-[10px] tracking-wider text-amber-100/45">
                    #2027-CUSTOM
                  </span>
                )}
              </div>

              <h3 className="font-display mb-1.5 text-lg font-semibold leading-snug text-amber-50 sm:text-xl">
                Tự Thiết Kế Vé Hẹn Hò Của Riêng Em
              </h3>

              {isCustomClaimed ? (
                <p className="rounded-xl border border-amber-200/20 bg-black/25 p-3 text-sm leading-relaxed text-amber-100">
                  “{customVoucherText}”
                </p>
              ) : (
                <>
                  <p className="mb-3 text-xs leading-relaxed text-amber-100/75">
                    Em muốn đi đâu, ăn món gì hoặc nhận món quà gì đặc biệt? Tự ghi vào tấm vé này để {senderName} thực hiện nhé!
                  </p>
                  <textarea
                    rows={2}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Ví dụ: Đi ăn lẩu, chụp photobooth và dạo hồ đêm cùng nhau..."
                    className="w-full rounded-xl border border-amber-200/25 bg-black/35 p-3 text-xs text-amber-50 outline-none transition placeholder:text-amber-100/35 focus:border-amber-200/65 sm:text-sm"
                  />
                </>
              )}
            </div>

            <div className="mx-4 border-t border-dashed border-amber-200/25" />

            <div className="px-5 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-amber-200/60">
                  {senderName} nhận ngay yêu cầu này
                </span>

                <div className="flex items-center gap-1.5">
                  {isCustomClaimed && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy({
                          id: 'custom',
                          code: '2027-CUSTOM',
                          title: `Vé Tự Thiết Kế: ${customVoucherText}`,
                          description: customVoucherText,
                          badge: 'Theo Ý Em',
                          validity: '2027',
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-200/30 bg-white/5 px-2.5 py-1.5 text-[11px] text-amber-100 transition hover:bg-white/15"
                    >
                      {copiedId === 'custom' ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-300" />
                          <span>Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Chép</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleClaimCustom()}
                    disabled={isCustomClaimed || !customInput.trim()}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      isCustomClaimed
                        ? 'cursor-default border border-emerald-300/30 bg-emerald-400/15 text-emerald-200'
                        : 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-[0_4px_18px_rgba(244,114,182,0.35)] hover:scale-105 disabled:cursor-not-allowed disabled:opacity-45'
                    }`}
                  >
                    {isCustomClaimed ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Đã gửi cho {senderName}</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        <span>Chốt & Gửi {senderName}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {isCustomClaimed && notifyMap.custom && (
                <p className="mt-2 flex items-center gap-1 text-[11px] text-amber-200/80">
                  <Send className="h-3 w-3" />
                  {notifyMap.custom === 'sending' && `Đang gửi vé tự chọn tới ${senderName}...`}
                  {notifyMap.custom === 'sent' && `Đã gửi vé tự chọn về máy ${senderName} ✨`}
                  {notifyMap.custom === 'not_configured' &&
                    `Bấm "Chép" để gửi vé này cho ${senderName} nhé!`}
                  {notifyMap.custom === 'error' &&
                    `Chưa gửi tự động được — em bấm "Chép" gửi ${senderName} nhé!`}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
