import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { requireSupabase } from '../lib/supabase';
import { validatePassword } from '../lib/validation';
import { Alert, Spinner } from '../components/common/UI';
import { AdminPageHeader, Panel } from './components';

export function AccountManager({ email }: { email: string | undefined }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const navigate = useNavigate();

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    const invalid = validatePassword(newPassword);
    if (invalid) {
      setNotice({ type: 'error', message: invalid });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice({ type: 'error', message: 'Passwords do not match.' });
      return;
    }
    setBusy(true);
    try {
      const { error } = await requireSupabase().auth.updateUser({ password: newPassword });
      if (error) throw error;
      setNewPassword('');
      setConfirmPassword('');
      setNotice({ type: 'success', message: 'Password updated.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to change password.' });
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await requireSupabase().auth.signOut();
    navigate('/admin', { replace: true });
  }

  return (
    <div>
      <AdminPageHeader eyebrow="Security" title="Admin Account" />

      {notice && (
        <div className="mb-6">
          <Alert type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 max-w-4xl">
        <Panel className="p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-light text-ivory-50">Signed In As</h2>
          <p className="mt-4 text-sm text-ivory-200">{email || 'Administrator'}</p>
          <p className="mt-2 text-xs text-ivory-300/55 leading-relaxed">
            Access is restricted to accounts with the admin role in Supabase.
            Your session is managed securely by Supabase Auth.
          </p>
          <button type="button" onClick={signOut} className="btn-outline mt-8 !py-2.5">
            Sign Out
          </button>
        </Panel>

        <Panel className="p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-light text-ivory-50">Change Password</h2>
          <form onSubmit={changePassword} className="mt-6 space-y-5">
            <div>
              <label className="field-label" htmlFor="new-password">New password</label>
              <input
                id="new-password" type="password" autoComplete="new-password"
                className="field-input" value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)} required
              />
              <p className="mt-1.5 text-[0.65rem] text-ivory-300/45">
                At least 8 characters, with letters and numbers.
              </p>
            </div>
            <div>
              <label className="field-label" htmlFor="confirm-password">Confirm new password</label>
              <input
                id="confirm-password" type="password" autoComplete="new-password"
                className="field-input" value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)} required
              />
            </div>
            <button type="submit" disabled={busy} className="btn-primary !py-2.5">
              {busy ? <Spinner className="w-4 h-4" /> : 'Update Password'}
            </button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
