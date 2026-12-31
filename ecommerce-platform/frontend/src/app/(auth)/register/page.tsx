'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { PageHeroBanner } from '@/sections/PageHeroBanner';
import { PasswordInput } from '@/components/ui/PasswordInput';

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextRaw = searchParams.get('next') || '';
  const safeNext = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/account';
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await register({ fullName: fullName.trim(), email: email.trim(), password });
    setLoading(false);
    if (!result.ok) {
      setError(result.error || 'Unable to register.');
      return;
    }
    router.push(safeNext);
  };

  return (
    <>
      <PageHeroBanner
        eyebrow="Join Studio"
        title="Create Account"
        subtitle="Unlock private archive releases, saved addresses, and instant order tracking."
        imageUrl="/images/promo-craft.webp"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Register' }]}
        tone="navy"
      />
      <div className="container auth-shell">
      <div className="auth-split-card">
        <div className="auth-media-pane">
          <Image
            src="/images/blog-ceramics.webp"
            alt="Minimalist matte stoneware vessels in soft daylight"
            width={960}
            height={1080}
            priority
            sizes="(max-width: 860px) 100vw, 520px"
          />
          <div className="auth-media-scrim" aria-hidden="true" />
          <div className="auth-media-caption">
            <span className="auth-media-eyebrow">Join the Atelier</span>
            <p className="auth-media-title">Thoughtful objects, tailored to you.</p>
            <p className="auth-media-copy">
              Receive early access to archive releases, live order tracking, and private wishlist sync.
            </p>
          </div>
        </div>
        <div className="auth-card">
          <div>
            <span className="eyebrow">Member Details</span>
            <h2 className="auth-card-title">Create Account</h2>
          </div>
          <ul className="auth-perks">
            <li><CheckCircle2 size={15} /> Order confirmation &amp; delivery emails</li>
            <li><CheckCircle2 size={15} /> Saved address book for fast checkout</li>
          </ul>
        {error ? <div className="notice-banner notice-banner-danger">{error}</div> : null}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-field">
            <label className="form-label" htmlFor="reg-name">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="reg-email">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="reg-password">
              Password
            </label>
            <PasswordInput
              id="reg-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating Account…' : 'Create Account'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
        </div>
      </div>
      </div>
    </>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="container auth-shell">Loading registration…</div>}>
      <RegisterFormContent />
    </Suspense>
  );
}
