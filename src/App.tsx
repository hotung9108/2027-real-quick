import { useEffect, useMemo, useRef, useState } from 'react';
import { getLoveConfig, LanternWish } from './config/loveConfig';
import { soundEngine } from './audio/soundEngine';
import { CameraPreset, ExperienceScene } from './scene/ExperienceScene';
import { FireworksHandle } from './scene/Fireworks3D';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { HudOverlay } from './components/HudOverlay';
import { WishModal } from './components/WishModal';
import { GiftVoucherModal } from './components/GiftVoucherModal';
import { LoveLetterModal } from './components/LoveLetterModal';
import { SendWishModal } from './components/SendWishModal';

const STORAGE_VOUCHERS_KEY = 'ny2027_claimed_vouchers';
const STORAGE_CUSTOM_VOUCHER_KEY = 'ny2027_custom_voucher';
const STORAGE_LANTERNS_KEY = 'ny2027_opened_lanterns';

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function App() {
  const config = useMemo(() => getLoveConfig(), []);
  const fireworksRef = useRef<FireworksHandle>(null);

  const isDevMode = useMemo(() => {
    if (import.meta.env.DEV) return true;
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('dev') === '1';
    }
    return false;
  }, []);

  const [entered, setEntered] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCelebrating, setIsCelebrating] = useState(() => {
    return Date.now() >= new Date(config.targetDateIso).getTime();
  });
  const isGiftUnlocked = isCelebrating || Date.now() >= new Date(config.targetDateIso).getTime();
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [zoomRequest, setZoomRequest] = useState<{ dir: 'in' | 'out'; seq: number } | null>(null);

  const [selectedWish, setSelectedWish] = useState<LanternWish | null>(null);
  const [giftStep, setGiftStep] = useState<'closed' | 'letter' | 'vouchers'>('closed');
  const [isSendWishOpen, setIsSendWishOpen] = useState(false);

  const [openedLanternIds, setOpenedLanternIds] = useState<string[]>(() =>
    loadStringArray(STORAGE_LANTERNS_KEY)
  );
  const [claimedVoucherIds, setClaimedVoucherIds] = useState<string[]>(() =>
    loadStringArray(STORAGE_VOUCHERS_KEY)
  );
  const [customVoucherText, setCustomVoucherText] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_CUSTOM_VOUCHER_KEY) ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const preventGesture = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });
    return () => {
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
    };
  }, []);

  useEffect(() => {
    const targetMs = new Date(config.targetDateIso).getTime();
    const remaining = targetMs - Date.now();
    if (remaining <= 0) {
      setIsCelebrating(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setIsCelebrating(true);
      fireworksRef.current?.launchHeartSalvo();
    }, Math.min(remaining, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [config.targetDateIso]);

  const handleEnter = async () => {
    setEntered(true);
    await soundEngine.start();
    soundEngine.playChime();
    fireworksRef.current?.launchHeartSalvo();
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  };

  const handleSelectWish = (wish: LanternWish) => {
    soundEngine.playChime();
    setSelectedWish(wish);
    if (!openedLanternIds.includes(wish.id)) {
      const updated = [...openedLanternIds, wish.id];
      setOpenedLanternIds(updated);
      localStorage.setItem(STORAGE_LANTERNS_KEY, JSON.stringify(updated));
    }
  };

  const handleOpenGift = () => {
    soundEngine.playChime();
    setGiftStep('letter');
  };

  const handleClaimVoucher = (id: string) => {
    soundEngine.playChime();
    if (!claimedVoucherIds.includes(id)) {
      const updated = [...claimedVoucherIds, id];
      setClaimedVoucherIds(updated);
      localStorage.setItem(STORAGE_VOUCHERS_KEY, JSON.stringify(updated));
    }
  };

  const handleSaveCustomVoucher = (text: string) => {
    soundEngine.playChime();
    setCustomVoucherText(text);
    localStorage.setItem(STORAGE_CUSTOM_VOUCHER_KEY, text);
  };

  const isGiftOpen = giftStep !== 'closed';
  const anyModalOpen = !entered || Boolean(selectedWish) || isGiftOpen || isSendWishOpen;

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#05030d]">
      <ExperienceScene
        year={config.targetYear}
        receiverName={config.receiverName}
        wishes={config.lanternWishes}
        openedLanternIds={openedLanternIds}
        isCelebrating={isCelebrating}
        isGiftUnlocked={isGiftUnlocked}
        isGiftOpen={isGiftOpen}
        hideLabels={anyModalOpen}
        cameraPreset={cameraPreset}
        zoomRequest={zoomRequest}
        fireworksRef={fireworksRef}
        onSelectWish={handleSelectWish}
        onOpenGift={handleOpenGift}
      />

      {!entered && (
        <WelcomeOverlay
          receiverName={config.receiverName}
          senderName={config.senderName}
          subtitle={config.heroSubtitle}
          passcode={config.passcode}
          passcodeHint={config.passcodeHint}
          onEnter={handleEnter}
        />
      )}

      {entered && (
        <HudOverlay
          targetDateIso={config.targetDateIso}
          targetYear={config.targetYear}
          receiverName={config.receiverName}
          isMuted={isMuted}
          isCelebrating={isCelebrating}
          isGiftUnlocked={isGiftUnlocked}
          isDevMode={isDevMode}
          openedLanternCount={openedLanternIds.length}
          totalLanternCount={config.lanternWishes.length}
          cameraPreset={cameraPreset}
          onToggleMute={handleToggleMute}
          onToggleCelebrate={() => {
            const next = !isCelebrating;
            setIsCelebrating(next);
            if (next) fireworksRef.current?.launchHeartSalvo();
          }}
          onChangeCamera={setCameraPreset}
          onZoom={(dir) => setZoomRequest((prev) => ({ dir, seq: (prev?.seq ?? 0) + 1 }))}
          onLaunchHearts={() => fireworksRef.current?.launchHeartSalvo()}
          onOpenGift={handleOpenGift}
          onOpenSendWish={() => {
            soundEngine.playChime();
            setIsSendWishOpen(true);
          }}
        />
      )}

      <WishModal wish={selectedWish} onClose={() => setSelectedWish(null)} />

      <LoveLetterModal
        isOpen={giftStep === 'letter'}
        title={config.letterTitle}
        paragraphs={config.letterParagraphs}
        closing={config.letterClosing}
        senderName={config.senderName}
        receiverName={config.receiverName}
        onContinueToVouchers={() => {
          soundEngine.playChime();
          setGiftStep('vouchers');
        }}
        onClose={() => setGiftStep('closed')}
      />

      <GiftVoucherModal
        isOpen={giftStep === 'vouchers'}
        receiverName={config.receiverName}
        senderName={config.senderName}
        vouchers={config.vouchers}
        claimedIds={claimedVoucherIds}
        customVoucherText={customVoucherText}
        onClaimVoucher={handleClaimVoucher}
        onSaveCustomVoucher={handleSaveCustomVoucher}
        onBackToLetter={() => {
          soundEngine.playChime();
          setGiftStep('letter');
        }}
        onClose={() => setGiftStep('closed')}
      />

      <SendWishModal
        isOpen={isSendWishOpen}
        receiverName={config.receiverName}
        senderName={config.senderName}
        onSuccessLaunch={() => {
          soundEngine.playChime();
          fireworksRef.current?.launchHeartSalvo();
        }}
        onClose={() => setIsSendWishOpen(false)}
      />
    </div>
  );
}

export default App;
