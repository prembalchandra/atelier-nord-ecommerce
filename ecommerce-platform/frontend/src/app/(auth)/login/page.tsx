'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { PageHeroBanner } from '@/sections/PageHeroBanner';
import { PasswordInput } from '@/components/ui/PasswordInput';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justLoggedOut = searchParams.get('loggedOut') === '1';
  const nextRaw = searchParams.get('next') || '';
  const safeNext = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/account';
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await login(identifier.trim(), password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error || 'Unable to sign in.');
      return;
    }
    router.push(safeNext);
  };

  return (
    <>
      <PageHeroBanner
        eyebrow="Member Access"
        title="Sign In"
        subtitle="Access saved addresses, wishlist items, and live order tracking."
        imageUrl="/images/hero-living.webp"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Sign In' }]}
        tone="navy"
      />
      <div className="container auth-shell">
        <div className="auth-split-card">
          <div className="auth-media-pane">
            <Image
              src="/images/blog-lighting.webp"
              alt="Serene architectural reading corner with warm lamp"
              width={960}
              height={1080}
              priority
              sizes="(max-width: 860px) 100vw, 520px"
            />
            <div className="auth-media-scrim" aria-hidden="true" />
            <div className="auth-media-caption">
              <span className="auth-media-eyebrow">Welcome Back</span>
              <p className="auth-media-title">Return to your studio archive.</p>
              <p className="auth-media-copy">
                Your personal bag, saved favorites, and live fulfillment updates await.
              </p>
            </div>
          </div>
          <div className="auth-card">
            <div>
              <span className="eyebrow">Member Access</span>
              <h2 className="auth-card-title">Sign In</h2>
            </div>

            {justLoggedOut ? (
              <div className="notice-banner notice-banner-success" role="status">
                You have signed out safely. Your cart &amp; wishlist are saved for your next sign-in.
              </div>
            ) : null}

            <ul className="auth-perks">
              <li><CheckCircle2 size={15} /> Isolated cart &amp; wishlist per member</li>
              <li><CheckCircle2 size={15} /> Instant OTP password recovery</li>
            </ul>
            {error ? <div className="notice-banner notice-banner-danger">{error}</div> : null}
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-field">
                <label className="form-label" htmlFor="login-email">
                  Email or Username
                </label>
                <input
                  id="login-email"
                  type="text"
                  required
                  className="form-input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <PasswordInput
                  id="login-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
            <p className="auth-footer">
              <Link href="/forgot-password">Forgot password?</Link>
            </p>
            <p className="auth-footer">
              New here? <Link href="/register">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container auth-shell">Loading sign in…</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
