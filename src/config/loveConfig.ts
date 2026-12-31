export interface LanternWish {
  id: string;
  title: string;
  message: string;
  tag: string;
  position: [number, number, number];
  accentColor: string;
}

export interface LoveVoucher {
  id: string;
  code: string;
  title: string;
  description: string;
  badge: string;
  validity: string;
}

export interface LoveConfig {
  receiverName: string;
  senderName: string;
  passcode: string;
  passcodeHint: string;
  targetYear: number;
  targetDateIso: string;
  heroSubtitle: string;
  letterTitle: string;
  letterParagraphs: string[];
  letterClosing: string;
  lanternWishes: LanternWish[];
  vouchers: LoveVoucher[];
}

const DEFAULT_CONFIG: LoveConfig = {
  receiverName: 'Em Yêu',
  senderName: 'Anh',
  passcode: '1402',
  passcodeHint: 'Ngày kỷ niệm của chúng mình (4 chữ số DDMM)',
  targetYear: 2027,
  targetDateIso: '2027-01-01T00:00:00+07:00',
  heroSubtitle: 'Giữa bầu trời pháo hoa đêm nay, có một góc nhỏ chỉ dành riêng cho hai đứa mình',
  letterTitle: 'Gửi em, người thương của năm 2027',
  letterParagraphs: [
    'Vậy là chúng mình lại sắp cùng nhau bước qua thêm một giao thừa nữa. Cảm ơn em vì suốt một năm qua đã luôn kiên nhẫn, dịu dàng và ở cạnh anh trong cả những ngày nắng đẹp lẫn những buổi chiều mệt nhoài.',
    'Anh không hứa những điều quá xa vời, chỉ hứa rằng sang năm 2027, mỗi khi em quay lại sẽ vẫn thấy anh ở đó — lắng nghe em kể chuyện linh tinh, nắm tay em qua những đoạn đường đông, và thương em nhiều hơn hôm qua một chút.',
    'Chúc cô gái của anh một năm mới thật nhẹ lòng, cười nhiều hơn, ngủ ngon hơn và mọi dự định ấp ủ đều dịu dàng thành sự thật.',
  ],
  letterClosing: 'Năm mới bình an nhé, người anh thương nhất.',
  lanternWishes: [
    {
      id: 'lantern-1',
      title: 'Ngủ ngon mỗi tối',
      message: 'Năm 2027 mong em bớt thức khuya, bớt nghĩ nhiều. Chuyện gì khó quá thì để anh lo cùng em.',
      tag: 'Bình Yên',
      position: [-6.8, 4.5, -4.6],
      accentColor: '#ffbe7b',
    },
    {
      id: 'lantern-2',
      title: 'Chuyến đi xa đầu năm',
      message: 'Mình hẹn nhau một chuyến đi thật chill đầu năm nhé — nơi chỉ có gió biển hoặc sương sớm và hai đứa.',
      tag: 'Hẹn Hò',
      position: [6.8, 5.2, -5.2],
      accentColor: '#ff8fb1',
    },
    {
      id: 'lantern-3',
      title: 'Giữ mãi nụ cười này',
      message: 'Em cười lên là cả thế giới quanh anh tự nhiên sáng bừng. Năm mới cứ vô tư cười nhiều như thế nha.',
      tag: 'Nụ Cười',
      position: [-4.4, 6.6, -8.5],
      accentColor: '#ffd996',
    },
    {
      id: 'lantern-4',
      title: 'Những buổi tối lười biếng',
      message: 'Chẳng cần đi đâu sang trọng, chỉ cần một tối cuối tuần nấu ăn cùng nhau, bật phim cũ và ôm em thật lâu.',
      tag: 'Ấm Áp',
      position: [4.6, 6.8, -9.0],
      accentColor: '#f7a8d8',
    },
    {
      id: 'lantern-5',
      title: 'Rực rỡ theo cách của em',
      message: 'Chúc mọi cố gắng thầm lặng của em trong năm mới đều được đền đáp xứng đáng. Anh luôn tự hào về em.',
      tag: 'Ước Mơ',
      position: [-8.8, 5.9, -8.2],
      accentColor: '#ffe0a3',
    },
    {
      id: 'lantern-6',
      title: 'Nơi bình yên nhất',
      message: 'Ngoài kia có ồn ào thế nào thì vai anh vẫn luôn là chỗ tựa miễn phí, mở cửa 24/7 cho riêng em.',
      tag: 'Che Chở',
      position: [8.6, 4.6, -3.8],
      accentColor: '#ffa3b8',
    },
    {
      id: 'lantern-7',
      title: 'Khoảnh khắc 00:00',
      message: 'Pháo hoa ngoài trời chỉ nở vài giây rồi tắt, nhưng khoảnh khắc có em bên cạnh thì anh muốn giữ cả đời.',
      tag: 'Giao Thừa',
      position: [0.2, 7.8, -11.8],
      accentColor: '#ffd180',
    },
    {
      id: 'lantern-8',
      title: 'Cảm ơn vì đã đến',
      message: 'Giữa hàng tỷ người, cảm ơn em vì đã chọn ở lại và cùng anh viết tiếp câu chuyện của năm 2027.',
      tag: 'Định Mệnh',
      position: [-2.1, 5.4, -6.4],
      accentColor: '#ff9ec4',
    },
  ],
  vouchers: [
    {
      id: 'voucher-dinner',
      code: '2027-DINNER',
      title: 'Bữa Tối Dưới Ánh Nến',
      description: 'Một tối cuối tuần trọn vẹn: anh đặt bàn quán em thích nhất (hoặc tự vào bếp), không điện thoại, chỉ có hai đứa.',
      badge: 'Lãng Mạn',
      validity: 'Dùng bất kỳ tối nào trong 2027',
    },
    {
      id: 'voucher-trip',
      code: '2027-GETAWAY',
      title: 'Chuyến Đi Trốn Cùng Nhau',
      description: 'Em chỉ cần chọn biển hay núi, mọi thứ từ vé xe, lịch trình đến làm "phó nháy" riêng cứ để anh lo.',
      badge: 'Đặc Biệt',
      validity: 'Hiệu lực cả năm 2027',
    },
    {
      id: 'voucher-movie',
      code: '2027-COZY',
      title: 'Đêm Phim & Ôm Vô Thời Hạn',
      description: 'Trà sữa, đồ ăn vặt em thích, bộ phim em chọn và đặc quyền gối đầu lên tay anh không giới hạn.',
      badge: 'Ngọt Ngào',
      validity: 'Dùng lại nhiều lần',
    },
    {
      id: 'voucher-wish',
      code: '2027-ROYAL',
      title: '1 Đặc Quyền "Nữ Hoàng"',
      description: 'Một yêu cầu bất kỳ — dù là đi ăn khuya lúc 12h đêm hay dỗi vô cớ, anh đều chiều hết mức!',
      badge: 'VIP',
      validity: 'Quà Giao Thừa 2027',
    },
  ],
};

function envStr(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

/**
 * Loads personalization from .env (VITE_*) first, then optional URL overrides (?to=...&from=...).
 * Passcode defaults to "1402" so the site is always protected unless VITE_PASSCODE="off".
 */
export function getLoveConfig(): LoveConfig {
  const envReceiver = envStr(import.meta.env.VITE_RECEIVER_NAME, DEFAULT_CONFIG.receiverName);
  const envSender = envStr(import.meta.env.VITE_SENDER_NAME, DEFAULT_CONFIG.senderName);

  const rawPass = import.meta.env.VITE_PASSCODE?.trim();
  const envPasscode =
    rawPass?.toLowerCase() === 'off' || rawPass?.toLowerCase() === 'none'
      ? ''
      : rawPass && rawPass.length > 0
        ? rawPass
        : DEFAULT_CONFIG.passcode;

  const envPasscodeHint = envStr(import.meta.env.VITE_PASSCODE_HINT, DEFAULT_CONFIG.passcodeHint);
  const envYearRaw = Number(import.meta.env.VITE_TARGET_YEAR);
  const targetYear = Number.isFinite(envYearRaw) && envYearRaw > 2000 ? envYearRaw : DEFAULT_CONFIG.targetYear;
  const targetDateIso = envStr(import.meta.env.VITE_TARGET_DATE_ISO, DEFAULT_CONFIG.targetDateIso);
  const heroSubtitle = envStr(import.meta.env.VITE_HERO_SUBTITLE, DEFAULT_CONFIG.heroSubtitle);
  const letterTitle = envStr(import.meta.env.VITE_LETTER_TITLE, DEFAULT_CONFIG.letterTitle);
  const letterClosing = envStr(import.meta.env.VITE_LETTER_CLOSING, DEFAULT_CONFIG.letterClosing);

  if (typeof window === 'undefined') {
    return {
      ...DEFAULT_CONFIG,
      receiverName: envReceiver,
      senderName: envSender,
      passcode: envPasscode,
      passcodeHint: envPasscodeHint,
      targetYear,
      targetDateIso,
      heroSubtitle,
      letterTitle,
      letterClosing,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const toParam = params.get('to')?.trim();
  const fromParam = params.get('from')?.trim();

  return {
    ...DEFAULT_CONFIG,
    receiverName: toParam || envReceiver,
    senderName: fromParam || envSender,
    passcode: envPasscode,
    passcodeHint: envPasscodeHint,
    targetYear,
    targetDateIso,
    heroSubtitle,
    letterTitle,
    letterClosing,
  };
}
