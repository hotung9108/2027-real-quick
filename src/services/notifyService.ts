export interface NotificationPayload {
  type: 'voucher_claimed' | 'partner_wish';
  receiverName: string;
  senderName: string;
  title: string;
  detail: string;
  code?: string;
  timestamp: string;
}

export type NotifyStatus = 'sent' | 'not_configured' | 'error';

export interface NotifyResult {
  status: NotifyStatus;
  provider?: 'formspree' | 'emailjs';
}

/**
 * Sends partner choices (claimed vouchers or New Year wishes) to your email
 * via Formspree or EmailJS configured in .env (VITE_FORMSPREE_ENDPOINT / VITE_EMAILJS_*).
 */
export async function sendPartnerNotification(
  payload: NotificationPayload
): Promise<NotifyResult> {
  const formspreeUrl = import.meta.env.VITE_FORMSPREE_ENDPOINT?.trim();
  const emailJsService = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
  const emailJsTemplate = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim();
  const emailJsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();

  const subject =
    payload.type === 'voucher_claimed'
      ? `[Giao Thừa 2027] ${payload.receiverName} vừa chọn quà: ${payload.title}`
      : `[Giao Thừa 2027] ${payload.receiverName} vừa gửi một điều ước mới!`;

  if (formspreeUrl) {
    try {
      const res = await fetch(formspreeUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: subject,
          eventType: payload.type,
          from: payload.receiverName,
          to: payload.senderName,
          title: payload.title,
          detail: payload.detail,
          code: payload.code ?? '',
          timestamp: payload.timestamp,
        }),
      });
      if (res.ok) {
        return { status: 'sent', provider: 'formspree' };
      }
      return { status: 'error', provider: 'formspree' };
    } catch {
      return { status: 'error', provider: 'formspree' };
    }
  }

  if (emailJsService && emailJsTemplate && emailJsPublicKey) {
    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: emailJsService,
          template_id: emailJsTemplate,
          user_id: emailJsPublicKey,
          template_params: {
            subject,
            from_name: payload.receiverName,
            to_name: payload.senderName,
            title: payload.title,
            message: payload.detail,
            code: payload.code ?? '',
            timestamp: payload.timestamp,
          },
        }),
      });
      if (res.ok) {
        return { status: 'sent', provider: 'emailjs' };
      }
      return { status: 'error', provider: 'emailjs' };
    } catch {
      return { status: 'error', provider: 'emailjs' };
    }
  }

  return { status: 'not_configured' };
}
