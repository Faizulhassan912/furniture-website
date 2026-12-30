import { ShieldCheck, ArrowRight, Eye, EyeOff, Fingerprint } from 'lucide-react';

function GatekeeperScreen({
  passcode, setPasscode, showPasscode, setShowPasscode,
  gatekeeperNotice, gatekeeperLoading, onSubmit,
}) {
  return (
    <div className="z-10 w-full max-w-md px-4 animate-modal-in">
      <div className="bg-bg-card/60 backdrop-blur-2xl border border-border/50 rounded-3xl shadow-2xl overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-primary via-accent to-primary" />
        <div className="p-8 sm:p-10 flex flex-col items-center">
          <div className="relative mb-8">
            <div className="absolute inset-[-8px] rounded-full border-2 border-dashed border-primary/20 animate-spin" style={{ animationDuration: '20s' }} />
            <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl flex items-center justify-center shadow-inner">
              <Fingerprint size={36} className="text-primary" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-text mb-2 text-center font-heading">System Access</h2>
          <p className="text-sm text-text-light text-center mb-6 max-w-xs">
            This is a restricted area. Enter your authorization key to continue.
          </p>

          {gatekeeperNotice && (
            <div role="alert" className="w-full mb-4 bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-xl text-xs font-medium text-center">
              {gatekeeperNotice}
            </div>
          )}

          <form onSubmit={onSubmit} className="w-full space-y-4">
            <div className="relative">
              <input
                type={showPasscode ? 'text' : 'password'}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter authorization key..."
                className="w-full px-4 py-3.5 pl-12 pr-12 rounded-xl bg-bg-alt/80 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm font-mono tracking-wider text-text"
                autoComplete="off"
                required
              />
              <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={18} />
              <button
                type="button"
                onClick={() => setShowPasscode(!showPasscode)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-light hover:text-primary transition-colors cursor-pointer"
              >
                {showPasscode ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <button
              type="submit"
              disabled={gatekeeperLoading}
              className="w-full bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-[0_8px_30px_rgb(20,184,166,0.3)] hover:shadow-[0_8px_30px_rgb(20,184,166,0.5)] flex items-center justify-center gap-2 text-sm disabled:opacity-60 cursor-pointer"
            >
              {gatekeeperLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Verify Access <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="text-[10px] text-text-light/50 mt-6 text-center">
            Unauthorized access attempts are logged and monitored.
          </p>
        </div>
      </div>
    </div>
  );
}

export default GatekeeperScreen;
