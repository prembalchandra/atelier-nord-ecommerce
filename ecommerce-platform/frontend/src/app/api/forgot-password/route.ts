import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { sendOtpVerificationEmail } from '@/lib/mailer';

interface OtpRecord {
  otp: string;
  expiresAt: number;
  attempts: number;
  verifiedToken?: string;
  tokenExpiresAt?: number;
}

// Persist in globalThis across dev reloads within the same server process
const globalStore = globalThis as typeof globalThis & {
  __atelierOtpStore?: Map<string, OtpRecord>;
};
const otpStore = globalStore.__atelierOtpStore ?? new Map<string, OtpRecord>();
globalStore.__atelierOtpStore = otpStore;

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;
const STRAPI_URL = (process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337').replace(/\/$/, '');
const OTP_SECRET = process.env.OTP_INTERNAL_SECRET || 'atelier_local_secret_2026';

export async function POST(req: Request) {
  let body: {
    action?: 'send' | 'verify' | 'reset';
    email?: string;
    otp?: string;
    resetToken?: string;
    newPassword?: string;
  } = {};

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const action = body.action;
  const email = (body.email || '').trim().toLowerCase();

  if (!email || !email.includes('@')) {
    return NextResponse.json({ ok: false, error: 'Please enter a valid email address.' }, { status: 400 });
  }

  if (action === 'send') {
    const otp = String(crypto.randomInt(100000, 999999));
    otpStore.set(email, {
      otp,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
    });

    const mailResult = await sendOtpVerificationEmail(email, otp);
    if (!mailResult.sent) {
      return NextResponse.json(
        { ok: false, error: `Could not send email: ${mailResult.error || 'SMTP error'}` },
        { status: 500 },
      );
    }
    if (mailResult.mode === 'smtp') {
      return NextResponse.json({
        ok: true,
        mode: 'email',
        message: `A 6-digit OTP has been sent to ${email}.`,
      });
    }
    return NextResponse.json({
      ok: true,
      mode: 'dev',
      devOtp: otp,
      message: `OTP generated for ${email}. Add SMTP_* in .env.local to send real emails to your inbox.`,
    });
  }

  if (action === 'verify') {
    const record = otpStore.get(email);
    const entered = (body.otp || '').trim();

    if (!record || Date.now() > record.expiresAt) {
      otpStore.delete(email);
      return NextResponse.json(
        { ok: false, error: 'OTP has expired. Please request a new code.' },
        { status: 400 },
      );
    }

    if (record.attempts >= MAX_ATTEMPTS) {
      otpStore.delete(email);
      return NextResponse.json(
        { ok: false, error: 'Too many invalid attempts. Please request a new OTP.' },
        { status: 429 },
      );
    }

    if (entered !== record.otp) {
      record.attempts += 1;
      otpStore.set(email, record);
      return NextResponse.json(
        { ok: false, error: 'Invalid OTP code. Please check and try again.' },
        { status: 400 },
      );
    }

    const verifiedToken = crypto.randomBytes(24).toString('hex');
    record.verifiedToken = verifiedToken;
    record.tokenExpiresAt = Date.now() + 10 * 60 * 1000;
    otpStore.set(email, record);

    return NextResponse.json({
      ok: true,
      resetToken: verifiedToken,
      message: 'OTP verified successfully. Please set a new password.',
    });
  }

  if (action === 'reset') {
    const record = otpStore.get(email);
    const newPassword = body.newPassword || '';

    if (
      !record ||
      !record.verifiedToken ||
      record.verifiedToken !== body.resetToken ||
      !record.tokenExpiresAt ||
      Date.now() > record.tokenExpiresAt
    ) {
      return NextResponse.json(
        { ok: false, error: 'Verification session expired. Please request a new OTP.' },
        { status: 400 },
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { ok: false, error: 'Password must be at least 6 characters long.' },
        { status: 400 },
      );
    }

    try {
      const strapiRes = await fetch(`${STRAPI_URL}/api/auth-otp/reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-otp-secret': OTP_SECRET,
        },
        body: JSON.stringify({ email, newPassword }),
      });

      const data = await strapiRes.json().catch(() => ({}));
      if (!strapiRes.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: data?.error?.message || data?.message || 'Could not update password in Strapi.',
          },
          { status: strapiRes.status },
        );
      }

      otpStore.delete(email);
      return NextResponse.json({
        ok: true,
        message: 'Password updated successfully! You can now sign in with your new password.',
      });
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Strapi backend is unreachable. Please try again.' },
        { status: 502 },
      );
    }
  }

  return NextResponse.json({ ok: false, error: 'Unsupported action.' }, { status: 400 });
}
