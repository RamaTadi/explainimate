'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useProgress, type AuthUser } from '@/lib/progress/context';
import { post } from './api';

type Tab = 'signup' | 'login' | 'recover';

function RecoveryCodeDialog({ code, onDone }: { code: string; onDone: () => void }) {
  const [ack, setAck] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="rc-title">
      <div className="dialog stack">
        <h2 id="rc-title" className="h3">
          Save your recovery code
        </h2>
        <p className="small muted" style={{ margin: 0 }}>
          This is the <strong>only</strong> way back into your account if you forget your password. It is shown once. Store it in a password manager or write it down.
        </p>
        <div className="recovery-code" data-testid="recovery-code">
          {code}
        </div>
        <button
          className="btn"
          onClick={() => {
            void navigator.clipboard?.writeText(code).then(() => setCopied(true));
          }}
        >
          {copied ? 'Copied' : 'Copy code'}
        </button>
        <label className="check">
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
          <span>I saved my recovery code somewhere safe.</span>
        </label>
        <button className="btn btn-primary" disabled={!ack} onClick={onDone}>
          Continue
        </button>
      </div>
    </div>
  );
}

function GuestUploadDialog({ onClose }: { onClose: () => void }) {
  const { guest, store, reload } = useProgress();
  const [count, setCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    guest
      ?.listCards()
      .then((c) => setCount(c.length))
      .catch(() => setCount(0));
  }, [guest]);
  if (count === null) return null;
  if (count === 0) {
    onClose();
    return null;
  }
  const upload = async () => {
    if (!guest || !store) return;
    setBusy(true);
    try {
      const data = await guest.exportAll();
      const r = await store.importAll(data);
      await reload();
      setMsg(`Uploaded ${r.cardsWritten} card(s) and ${r.reviewsWritten} review(s).`);
    } catch (e) {
      setMsg(`Upload failed: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true">
      <div className="dialog stack">
        <h2 className="h3">Bring your guest progress?</h2>
        <p className="small muted" style={{ margin: 0 }}>
          This browser has <strong>{count}</strong> card(s) of progress from guest mode. Upload them to your account? Where both have a card, the most recently reviewed one wins. Nothing is deleted.
        </p>
        {msg ? (
          <>
            <div className="notice notice-success">{msg}</div>
            <div className="row">
              <button
                className="btn"
                onClick={async () => {
                  await guest?.clear?.();
                  onClose();
                }}
              >
                Clear guest copy
              </button>
              <button className="btn btn-primary" onClick={onClose}>
                Keep both &amp; close
              </button>
            </div>
          </>
        ) : (
          <div className="row">
            <button className="btn" onClick={onClose} disabled={busy}>
              Not now
            </button>
            <button className="btn btn-primary" onClick={() => void upload()} disabled={busy}>
              {busy ? 'Uploading…' : 'Upload progress'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AccountPanel() {
  const { ready, user, accountsEnabled, setUser } = useProgress();
  const [tab, setTab] = useState<Tab>('signup');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [ack, setAck] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recovery, setRecovery] = useState<{ code: string; user: AuthUser } | null>(null);
  const [offerUpload, setOfferUpload] = useState(false);

  if (!ready) return <p className="muted">Loading…</p>;
  if (user && !recovery) return <SignedIn user={user} offerUpload={offerUpload} onUploadDone={() => setOfferUpload(false)} />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (tab === 'signup') {
        const r = await post<{ user: AuthUser; recoveryCode: string }>('/api/auth/signup', { username, password, acknowledgeNoReset: ack });
        setRecovery({ code: r.recoveryCode, user: r.user });
      } else if (tab === 'login') {
        const r = await post<{ user: AuthUser }>('/api/auth/login', { username, password });
        await setUser(r.user);
        setOfferUpload(true);
      } else {
        const r = await post<{ user: AuthUser; recoveryCode: string }>('/api/auth/recover', { username, recoveryCode: code, newPassword: password });
        setRecovery({ code: r.recoveryCode, user: r.user });
      }
      setPassword('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="review-shell stack-lg">
      {recovery && (
        <RecoveryCodeDialog
          code={recovery.code}
          onDone={async () => {
            const u = recovery.user;
            setRecovery(null);
            await setUser(u);
            setOfferUpload(true);
          }}
        />
      )}
      <header>
        <p className="eyebrow">Account</p>
        <h1 className="h1">{tab === 'login' ? 'Welcome back' : tab === 'recover' ? 'Recover your account' : 'Save your progress'}</h1>
        <p className="lede">You can use Backward Propagation as a guest forever — progress stays in this browser. An account syncs it across your phone, iPad and laptop.</p>
      </header>
      {!accountsEnabled && (
        <div className="notice notice-info">Accounts aren’t configured on this deployment yet (no database). Guest mode works fully; export your progress from Settings to keep a backup.</div>
      )}
      <div className="seg" role="tablist">
        {(['signup', 'login', 'recover'] as const).map((t) => (
          <button key={t} role="tab" aria-pressed={tab === t} onClick={() => (setTab(t), setError(null))}>
            {t === 'signup' ? 'Create account' : t === 'login' ? 'Sign in' : 'Use recovery code'}
          </button>
        ))}
      </div>
      <form className="card stack" onSubmit={submit}>
        <div className="field">
          <label htmlFor="u">Username</label>
          <input id="u" className="input" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={32} />
        </div>
        {tab === 'recover' && (
          <div className="field">
            <label htmlFor="rc">Recovery code</label>
            <input id="rc" className="input" autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" required />
          </div>
        )}
        <div className="field">
          <label htmlFor="p">{tab === 'recover' ? 'New password' : 'Password'}</label>
          <input id="p" className="input" type="password" autoComplete={tab === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={tab === 'login' ? 1 : 10} />
          {tab !== 'login' && <span className="tiny faint">At least 10 characters. A passphrase of 3–4 random words is strong and easy to type.</span>}
        </div>
        {tab === 'signup' && (
          <>
            <div className="notice">
              <strong>No email means no password reset.</strong> We don’t ask for an email, so if you forget your password the only way back in is the one-time <strong>recovery code</strong> we show you after signing up. Lose both and the account can’t be recovered — though you can always export your progress as a file.
            </div>
            <label className="check">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} required />
              <span>I understand there is no password reset by email, and I will save my recovery code.</span>
            </label>
          </>
        )}
        {error && (
          <div className="notice notice-danger" role="alert">
            {error}
          </div>
        )}
        <button className="btn btn-primary" type="submit" disabled={busy || !accountsEnabled || (tab === 'signup' && !ack)}>
          {busy ? 'Please wait…' : tab === 'signup' ? 'Create account' : tab === 'login' ? 'Sign in' : 'Reset password'}
        </button>
      </form>
    </div>
  );
}

function SignedIn({ user, offerUpload, onUploadDone }: { user: AuthUser; offerUpload: boolean; onUploadDone: () => void }) {
  const { setUser } = useProgress();
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [newCode, setNewCode] = useState<string | null>(null);
  const logout = async () => {
    await post('/api/auth/logout', {});
    await setUser(null);
  };
  return (
    <div className="review-shell stack-lg">
      {offerUpload && <GuestUploadDialog onClose={onUploadDone} />}
      {newCode && <RecoveryCodeDialog code={newCode} onDone={() => setNewCode(null)} />}
      <header>
        <p className="eyebrow">Account</p>
        <h1 className="h1">{user.username}</h1>
        <p className="lede">Your progress syncs to this account on every device you sign in on.</p>
      </header>
      <div className="row">
        <Link className="btn" href="/settings">
          Settings &amp; data export
        </Link>
        <button className="btn btn-danger" onClick={() => void logout()}>
          Sign out
        </button>
      </div>
      <form
        className="card stack"
        onSubmit={async (e) => {
          e.preventDefault();
          setMsg(null);
          try {
            await post('/api/auth/password', { currentPassword: cur, newPassword: next });
            setMsg({ ok: true, text: 'Password changed. Other devices were signed out.' });
            setCur('');
            setNext('');
          } catch (err) {
            setMsg({ ok: false, text: (err as Error).message });
          }
        }}
      >
        <h2 className="h3">Change password</h2>
        <div className="field">
          <label htmlFor="cp">Current password</label>
          <input id="cp" type="password" className="input" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="np">New password</label>
          <input id="np" type="password" className="input" autoComplete="new-password" minLength={10} value={next} onChange={(e) => setNext(e.target.value)} required />
        </div>
        {msg && <div className={`notice ${msg.ok ? 'notice-success' : 'notice-danger'}`}>{msg.text}</div>}
        <div className="row">
          <button className="btn btn-primary" type="submit">
            Change password
          </button>
          <button
            className="btn"
            type="button"
            onClick={async () => {
              setMsg(null);
              if (!cur) {
                setMsg({ ok: false, text: 'Enter your current password above to generate a new recovery code.' });
                return;
              }
              try {
                const r = await post<{ recoveryCode: string }>('/api/auth/password', { currentPassword: cur }, 'PUT');
                setNewCode(r.recoveryCode);
              } catch (err) {
                setMsg({ ok: false, text: (err as Error).message });
              }
            }}
          >
            New recovery code
          </button>
        </div>
      </form>
    </div>
  );
}
