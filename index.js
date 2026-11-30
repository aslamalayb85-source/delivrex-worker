export default {
  async fetch(request) {
    const RESEND_API_KEY = 're_eGD6obEm_GvhbXwgm4';
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    if (request.method !== 'POST' || url.pathname !== '/send-otp') {
      return new Response(JSON.stringify({ ok: false, message: 'مسار غير معروف' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    try {
      const { email } = await request.json();
      const cleanEmail = String(email || '').trim().toLowerCase();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return new Response(JSON.stringify({ ok: false, message: 'بريد إلكتروني غير صحيح' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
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
          html: `<div dir="rtl" style="font-family:sans-serif;padding:20px;"><h2>DELIVREX</h2><p>رمز التحقق الخاص بك هو:</p><h1>${otp}</h1></div>`
        })
      });

      if (!res.ok) {
        return new Response(JSON.stringify({ ok: false, message: 'تعذر إرسال البريد حالياً' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ ok: true, message: 'تم إرسال رمز التحقق إلى بريدك الإلكتروني' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    } catch (e) {
      return new Response(JSON.stringify({ ok: false, message: 'خطأ في معالجة الطلب' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};
export default {
  async fetch(request) {
    const RESEND_API_KEY = 're_eGD6obEm_GvhbXwgm4';
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    if (request.method !== 'POST' || url.pathname !== '/send-otp') {
      return new Response(JSON.stringify({ ok: false, message: 'مسار غير معروف' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    try {
      const { email } = await request.json();
      const cleanEmail = String(email || '').trim().toLowerCase();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return new Response(JSON.stringify({ ok: false, message: 'بريد إلكتروني غير صحيح' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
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
          html: `<div dir="rtl" style="font-family:sans-serif;padding:20px;"><h2>DELIVREX</h2><p>رمز التحقق الخاص بك هو:</p><h1>${otp}</h1></div>`
        })
      });

      if (!res.ok) {
        return new Response(JSON.stringify({ ok: false, message: 'تعذر إرسال البريد حالياً' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ ok: true, message: 'تم إرسال رمز التحقق إلى بريدك الإلكتروني' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    } catch (e) {
      return new Response(JSON.stringify({ ok: false, message: 'خطأ في معالجة الطلب' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};
