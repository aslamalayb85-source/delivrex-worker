const RESEND_API_KEY = 'Re_QGawehth_CNMsA835UHWHbbQfiNHNnLtn';
const OTP_SECRET = 'delivrex_super_secret_key_change_me_2026';
const OTP_TTL_MS = 10 * 60 * 1000; // صلاحية الرمز 10 دقائق

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function signPayload(encodedPayload) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(OTP_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuffer = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(encodedPayload)
  );
  return toBase64Url(new Uint8Array(sigBuffer));
}

async function createOtpToken(email, otp) {
  const payloadObj = {
    email: email.toLowerCase(),
    otp: String(otp),
    exp: Date.now() + OTP_TTL_MS
  };
  const encodedPayload = toBase64Url(new TextEncoder().encode(JSON.stringify(payloadObj)));
  const signature = await signPayload(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

async function verifyOtpToken(token, email, otp) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return { valid: false, message: 'رمز التحقق غير صالح أو منتهي الصلاحية' };
  }

  const [encodedPayload, signature] = token.split('.');
  if (!encodedPayload || !signature) {
    return { valid: false, message: 'رمز التحقق غير صالح' };
  }

  const expectedSig = await signPayload(encodedPayload);
  if (signature !== expectedSig) {
    return { valid: false, message: 'رمز التحقق غير صحيح' };
  }

  try {
    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const jsonStr = atob(padded);
    const data = JSON.parse(jsonStr);

    if (Date.now() > Number(data.exp || 0)) {
      return { valid: false, message: 'انتهت صلاحية رمز التحقق، يرجى طلب رمز جديد' };
    }

    if (String(data.email || '').toLowerCase() !== String(email || '').trim().toLowerCase()) {
      return { valid: false, message: 'البريد الإلكتروني غير مطابق لطلب التحقق' };
    }

    if (String(data.otp || '') !== String(otp || '').trim()) {
      return { valid: false, message: 'رمز التحقق الذي أدخلته غير صحيح' };
    }

    return { valid: true, message: 'تم تأكيد رمز التحقق بنجاح' };
  } catch {
    return { valid: false, message: 'تعذر التحقق من الرمز' };
  }
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    if (request.method !== 'POST') {
      return jsonResponse({ ok: false, message: 'الطريقة غير مسموحة' }, 405);
    }

    try {
      const body = await request.json();

      if (url.pathname === '/send-otp') {
        const cleanEmail = String(body?.email || '').trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          return jsonResponse({ ok: false, message: 'بريد إلكتروني غير صحيح' }, 400);
        }

        const arr = new Uint32Array(1);
        crypto.getRandomValues(arr);
        const otp = String(100000 + (arr[0] % 900000));

        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: 'DELIVREX <onboarding@resend.dev>',
            to: [cleanEmail],
            subject: 'رمز التحقق من DELIVREX',
            html: `<div dir="rtl" style="font-family:sans-serif;padding:20px;"><h2>DELIVREX</h2><p>رمز التحقق الخاص بك هو:</p><h1>${otp}</h1><p>صالح لمدة 10 دقائق.</p></div>`
          })
        });

        const resendData = await res.text();
        if (!res.ok) {
          return jsonResponse(
            {
              ok: false,
              message: 'تعذر إرسال البريد حالياً',
              resendStatus: res.status,
              resendError: resendData
            },
            500
          );
        }

        const otpToken = await createOtpToken(cleanEmail, otp);

        return jsonResponse({
          ok: true,
          message: 'تم إرسال رمز التحقق إلى بريدك الإلكتروني',
          otpToken
        });
      }

      if (url.pathname === '/verify-otp') {
        const cleanEmail = String(body?.email || '').trim().toLowerCase();
        const otp = String(body?.otp || '').trim();
        const otpToken = String(body?.otpToken || '').trim();

        if (!cleanEmail || !/^\d{6}$/.test(otp)) {
          return jsonResponse({ ok: false, message: 'يرجى إدخال رمز مكون من 6 أرقام' }, 400);
        }

        const check = await verifyOtpToken(otpToken, cleanEmail, otp);
        if (!check.valid) {
          return jsonResponse({ ok: false, message: check.message }, 400);
        }

        return jsonResponse({ ok: true, message: check.message });
      }

      return jsonResponse({ ok: false, message: 'مسار غير معروف' }, 404);
    } catch (e) {
      return jsonResponse(
        {
          ok: false,
          message: 'خطأ في معالجة الطلب',
          error: String(e?.message || e)
        },
        500
      );
    }
  }
};
