interface VercelReq {
  method?: string;
  body?: { code?: string } | string;
}

interface VercelRes {
  status: (code: number) => {
    json: (data: unknown) => void;
  };
}

/**
 * Vercel Serverless Function to verify the private PASSCODE environment variable
 * without ever exposing it in the client-side Vite bundle.
 */
export default function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  let submittedCode = '';
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body) as { code?: string };
      submittedCode = parsed.code?.trim() ?? '';
    } catch {
      submittedCode = '';
    }
  } else if (req.body && typeof req.body === 'object') {
    submittedCode = req.body.code?.trim() ?? '';
  }

  const serverPasscode = (
    process.env.PASSCODE ||
    process.env.PASSCODE_SECRET ||
    process.env.VITE_PASSCODE ||
    '1402'
  ).trim();

  if (serverPasscode.toLowerCase() === 'off' || serverPasscode.toLowerCase() === 'none') {
    res.status(200).json({ ok: true });
    return;
  }

  const ok = submittedCode.toLowerCase() === serverPasscode.toLowerCase();
  res.status(200).json({ ok });
}
