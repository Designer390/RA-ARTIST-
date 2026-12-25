import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { isSupabaseConfigured, requireSupabase } from '../lib/supabase';
import { Alert, Spinner } from '../components/common/UI';

export function AdminLogin({ onLoggedIn }: { onLoggedIn: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const client = requireSupabase();
      const { error: signInError } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;
      onLoggedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-charcoal-950 texture-dark flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link to="/" className="font-serif text-4xl tracking-[0.18em] text-ivory-50">
            RA ARTIST
          </Link>
          <p className="eyebrow mt-3">Private Staff Area</p>
          <div className="hairline mx-auto mt-6 w-24" />
        </div>

        <div className="border border-champagne-300/20 bg-charcoal-900 p-8 sm:p-10">
          <div className="flex items-center gap-3 mb-7">
            <Lock className="w-4 h-4 text-champagne-300" />
            <h1 className="font-serif text-2xl font-light text-ivory-50">Administrator Sign In</h1>
          </div>

          {!isSupabaseConfigured ? (
            <Alert
              type="error"
              message="Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local and run supabase/schema.sql before signing in."
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
              <div>
                <label className="field-label" htmlFor="admin-email">Email</label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  className="field-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="admin-password">Password</label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="field-input pr-11"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory-300/60 hover:text-champagne-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                {loading ? <Spinner className="w-4 h-4" /> : 'Sign In'}
              </button>
            </form>
          )}
        </div>

        <div className="mt-8 text-center">
          <Link to="/" className="text-[0.65rem] uppercase tracking-[0.2em] text-ivory-300/55 hover:text-champagne-200">
            ← Return to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
