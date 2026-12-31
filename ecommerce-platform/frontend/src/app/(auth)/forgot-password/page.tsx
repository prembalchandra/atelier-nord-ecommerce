'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { PageHeroBanner } from '@/sections/PageHeroBanner';
import { Button } from '@/components/ui/Button';
import { PasswordInput } from '@/components/ui/PasswordInput';

type Step = 'email' | 'otp' | 'password' | 'done';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Could not send OTP.');
        return;
      }
      setInfo(data.message);
      setDevOtpHint(data.devOtp || null);
      setStep('otp');
      setCooldown(30);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Invalid OTP.');
        return;
      }
      setResetToken(data.resetToken);
      setInfo(data.message);
      setStep('password');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset',
          email: email.trim(),
          resetToken,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Could not reset password.');
        return;
      }
      setInfo(data.message);
      setStep('done');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeroBanner
        eyebrow="Account Recovery"
        title="Reset Password"
        subtitle="Verify your identity with a 6-digit email OTP to set a new password securely."
        imageUrl="/images/blog-lighting.webp"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Forgot Password' }]}
      />

      <div className="container auth-shell">
        <div className="auth-split-card">
          <div className="auth-media-pane">
            <Image
              src="/images/promo-craft.webp"
              alt="Architectural stone, oak, and brushed aluminum details"
              width={960}
              height={1080}
              priority
              sizes="(max-width: 860px) 100vw, 520px"
            />
            <div className="auth-media-scrim" aria-hidden="true" />
            <div className="auth-media-caption">
              <span className="auth-media-eyebrow">Protected Recovery</span>
              <p className="auth-media-title">Verified via 6-digit email OTP.</p>
              <p className="auth-media-copy">
                Quick, encrypted verification ensures only you can update your account password.
              </p>
            </div>
          </div>
          <div className="auth-card">
          <div>
            <span className="eyebrow">
              {step === 'email'
                ? 'Step 1 of 3'
                : step === 'otp'
                  ? 'Step 2 of 3'
                  : step === 'password'
                    ? 'Step 3 of 3'
                    : 'Complete'}
            </span>
            <h2>
              {step === 'email'
                ? 'Send Email OTP'
                : step === 'otp'
                  ? 'Verify 6-Digit OTP'
                  : step === 'password'
                    ? 'Set New Password'
                    : 'Password Updated'}
            </h2>
          </div>

          {error ? <div className="notice-banner notice-banner-danger">{error}</div> : null}
          {info ? <div className="notice-banner notice-banner-success">{info}</div> : null}

          {step === 'otp' && devOtpHint ? (
            <div className="notice-banner" role="note">
              <strong>Local Dev Mode (SMTP not configured):</strong> Your OTP is{' '}
              <span className="pdp-sku">{devOtpHint}</span>
            </div>
          ) : null}

          {step === 'email' ? (
            <form onSubmit={handleSendOtp} className="auth-form">
              <div className="form-field">
                <label className="form-label" htmlFor="fp-email">
                  Registered Email Address
                </label>
                <input
                  id="fp-email"
                  type="email"
                  required
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? 'Sending OTP…' : 'Send 6-Digit OTP'}
              </button>
            </form>
          ) : null}

          {step === 'otp' ? (
            <form onSubmit={handleVerifyOtp} className="auth-form">
              <div className="form-field">
                <label className="form-label" htmlFor="fp-otp">
                  Enter 6-Digit OTP
                </label>
                <input
                  id="fp-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  className="form-input pdp-sku"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? 'Verifying…' : 'Verify OTP'}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-full btn-sm"
                disabled={cooldown > 0 || loading}
                onClick={() => void handleSendOtp()}
              >
                {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
              </button>
            </form>
          ) : null}

          {step === 'password' ? (
            <form onSubmit={handleResetPassword} className="auth-form">
              <div className="form-field">
                <label className="form-label" htmlFor="fp-new-pass">
                  New Password
                </label>
                <PasswordInput
                  id="fp-new-pass"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="fp-confirm-pass">
                  Confirm New Password
                </label>
                <PasswordInput
                  id="fp-confirm-pass"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? 'Updating Password…' : 'Update Password'}
              </button>
            </form>
          ) : null}

          {step === 'done' ? (
            <Button href="/login" variant="primary" fullWidth>
              Sign In with New Password
            </Button>
          ) : (
            <p className="auth-footer">
              <Link href="/login">Back to Sign In</Link>
            </p>
          )}
          </div>
        </div>
      </div>
    </>
  );
}
