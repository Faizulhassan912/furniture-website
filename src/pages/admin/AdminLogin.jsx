import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Lock, User, XCircle, Eye, EyeOff } from 'lucide-react';
import Logo from '../../components/ui/Logo';
import GatekeeperScreen from '../../components/admin/GatekeeperScreen';

function AdminLogin() {
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [hasPassedGatekeeper, setHasPassedGatekeeper] = useState(false);
  const [gatekeeperToken, setGatekeeperToken] = useState('');
  const [gatekeeperPassedAt, setGatekeeperPassedAt] = useState(0);
  const [gatekeeperNotice, setGatekeeperNotice] = useState('');
  const [gatekeeperLoading, setGatekeeperLoading] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const navigate = useNavigate();

  const handleGatekeeper = async (e) => {
    e.preventDefault();
    setGatekeeperLoading(true);
    try {
      const res = await fetch('/api/auth/verify-gatekeeper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.gatekeeperToken) {
        setGatekeeperToken(data.gatekeeperToken);
        setGatekeeperPassedAt(Date.now());
        setGatekeeperNotice('');
        setHasPassedGatekeeper(true);
        setError('');
      } else if (res.status === 429) {
        setGatekeeperNotice(data.message || 'Too many attempts, please try again in a few minutes.');
      } else {
        navigate('/');
      }
    } catch {
      navigate('/');
    } finally {
      setGatekeeperLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!gatekeeperToken || (gatekeeperPassedAt && Date.now() - gatekeeperPassedAt >= 5 * 60 * 1000)) {
      setHasPassedGatekeeper(false);
      setGatekeeperToken('');
      setPasscode('');
      setError('');
      setGatekeeperNotice('Your authorization session expired after 5 minutes. Please verify your key again.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, gatekeeperToken }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        localStorage.setItem('adminToken', data.token);
        navigate('/faizi-portal/dashboard');
      } else if (res.status === 401 && gatekeeperPassedAt && Date.now() - gatekeeperPassedAt >= 4.5 * 60 * 1000) {
        setHasPassedGatekeeper(false);
        setGatekeeperToken('');
        setPasscode('');
        setGatekeeperNotice('Your authorization session expired. Please verify your key again.');
      } else {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (nextAttempts >= 3) navigate('/');
        else setError(`${data.message || 'Invalid credentials.'} ${3 - nextAttempts} attempt(s) remaining.`);
      }
    } catch {
      setError('Connection error, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-main relative overflow-hidden flex items-center justify-center">
      <Helmet>
        <title>Admin Login | HappyBunk Kids Furniture</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/15 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
      </div>

      {!hasPassedGatekeeper ? (
        <GatekeeperScreen
          passcode={passcode} setPasscode={setPasscode}
          showPasscode={showPasscode} setShowPasscode={setShowPasscode}
          gatekeeperNotice={gatekeeperNotice} gatekeeperLoading={gatekeeperLoading}
          onSubmit={handleGatekeeper}
        />
      ) : (
        <div className="z-10 w-full max-w-5xl flex rounded-3xl shadow-2xl overflow-hidden bg-bg-card border border-border mx-4 animate-modal-in" style={{ maxHeight: '640px' }}>
          <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--color-bg-alt) 0%, var(--color-bg-main) 100%)' }}>
            <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '24px 24px' }} />
            <div className="absolute top-10 left-10 w-48 h-48 bg-primary/20 rounded-full blur-[80px]" />
            <div className="absolute bottom-10 right-10 w-48 h-48 bg-accent/20 rounded-full blur-[80px]" />
            <div className="relative z-10 flex flex-col items-center justify-center text-center p-12">
              <div className="bg-bg-card/60 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-border/50 mb-8">
                <Logo className="h-16 w-auto" text="HappyBunk Kids Furniture" />
              </div>
              <h1 className="text-3xl font-extrabold text-text font-heading mb-4">Welcome Back</h1>
              <p className="text-text-light max-w-sm">
                Manage your inventory, process orders, and oversee your entire HappyBunk Kids Furniture store from one secure portal.
              </p>
            </div>
          </div>

          <div className="w-full lg:w-1/2 relative flex items-center justify-center p-8 sm:p-12 bg-bg-card">
            <div className="w-full max-w-sm">
              <div className="lg:hidden flex justify-center mb-10">
                <Logo className="h-12 w-auto" text="HappyBunk Kids Furniture" />
              </div>
              <div className="mb-10 text-center lg:text-left">
                <h2 className="text-2xl font-bold font-heading text-text mb-2">Admin Login</h2>
                <p className="text-sm text-text-light">Enter your credentials to access the dashboard.</p>
              </div>
              {error && (
                <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl text-sm flex items-center gap-2">
                  <XCircle size={16} className="flex-shrink-0" /> {error}
                </div>
              )}
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-text-light uppercase tracking-wider mb-2">Username</label>
                  <div className="relative">
                    <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-4 py-3 pl-11 rounded-xl bg-bg-alt border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-text" placeholder="Enter username" required />
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={18} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-light uppercase tracking-wider mb-2">Password</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 pl-11 pr-11 rounded-xl bg-bg-alt border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-text" placeholder="••••••••" required />
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={18} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-light hover:text-primary transition-colors cursor-pointer">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-[0_8px_30px_rgb(20,184,166,0.3)] hover:shadow-[0_8px_30px_rgb(20,184,166,0.5)] disabled:opacity-70 mt-4 cursor-pointer">
                  {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : 'Secure Login'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminLogin;
