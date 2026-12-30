import { useState } from 'react';
import { Shield, Eye, EyeOff, User, KeyRound } from 'lucide-react';

function PasswordField({ label, value, onChange, placeholder, focusClass, show, onToggle }) {
  return (
    <div>
      <label className="block text-xs font-bold text-text-light mb-1">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full px-4 py-2 pr-10 rounded-xl bg-bg-card border border-border outline-none ${focusClass} transition-colors`}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-light hover:text-primary transition-colors cursor-pointer"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

function AccountSecuritySection({ showNotification }) {
  const [passwords, setPasswords] = useState({ current: '', new: '' });
  const [usernameData, setUsernameData] = useState({ password: '', newUsername: '' });
  const [gatekeeperData, setGatekeeperData] = useState({ password: '', newPasscode: '' });
  const [vis, setVis] = useState({ cur: false, next: false, userPw: false, gkPw: false, gkCode: false });
  const [busy, setBusy] = useState({ pw: false, user: false, gk: false });

  const postSecurityUpdate = async (key, url, body, successMsg, resetFn, saveToken = false) => {
    setBusy((p) => ({ ...p, [key]: true }));
    try {
      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        if (saveToken && data.token) localStorage.setItem('adminToken', data.token);
        showNotification(successMsg);
        resetFn();
      } else {
        showNotification(data.message || 'Update failed', true);
      }
    } catch {
      showNotification('Server error', true);
    } finally {
      setBusy((p) => ({ ...p, [key]: false }));
    }
  };

  const toggle = (k) => setVis((p) => ({ ...p, [k]: !p[k] }));
  const btnCls = (bg, hover, loading) =>
    `px-5 py-2 ${bg} text-white font-bold rounded-xl transition-colors shadow-sm w-full text-sm flex items-center justify-center gap-2 ${
      loading ? 'opacity-70 cursor-wait' : `${hover} cursor-pointer`
    }`;

  return (
    <div className="space-y-6 md:col-span-2 border-t border-border pt-8 mt-4">
      <div className="flex items-center gap-2 mb-4">
        <Shield className="text-red-500" size={24} />
        <h3 className="text-lg font-bold text-text">Account Security</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-bg-alt p-6 rounded-2xl border border-border space-y-4">
          <div className="flex items-center gap-2"><Shield size={18} className="text-red-500" /><h4 className="text-sm font-bold text-text">Change Password</h4></div>
          <PasswordField label="Current Password" value={passwords.current} onChange={(v) => setPasswords({ ...passwords, current: v })} placeholder="Enter current password" focusClass="focus:border-red-500" show={vis.cur} onToggle={() => toggle('cur')} />
          <PasswordField label="New Password" value={passwords.new} onChange={(v) => setPasswords({ ...passwords, new: v })} placeholder="Enter new password" focusClass="focus:border-red-500" show={vis.next} onToggle={() => toggle('next')} />
          <button
            type="button"
            disabled={busy.pw}
            onClick={() =>
              !passwords.current || !passwords.new
                ? showNotification('Please enter both passwords.', true)
                : postSecurityUpdate('pw', '/api/auth/update-password', { currentPassword: passwords.current, newPassword: passwords.new }, 'Password updated successfully!', () => setPasswords({ current: '', new: '' }), true)
            }
            className={btnCls('bg-red-600', 'hover:bg-red-700', busy.pw)}
          >
            {busy.pw ? 'Updating...' : 'Update Password'}
          </button>
        </div>

        <div className="bg-bg-alt p-6 rounded-2xl border border-border space-y-4">
          <div className="flex items-center gap-2"><User size={18} className="text-blue-500" /><h4 className="text-sm font-bold text-text">Change Username</h4></div>
          <PasswordField label="Current Password" value={usernameData.password} onChange={(v) => setUsernameData({ ...usernameData, password: v })} placeholder="Enter current password" focusClass="focus:border-blue-500" show={vis.userPw} onToggle={() => toggle('userPw')} />
          <div>
            <label className="block text-xs font-bold text-text-light mb-1">New Username</label>
            <input type="text" value={usernameData.newUsername} onChange={(e) => setUsernameData({ ...usernameData, newUsername: e.target.value })} className="w-full px-4 py-2 rounded-xl bg-bg-card border border-border outline-none focus:border-blue-500 transition-colors" placeholder="Enter new username" />
          </div>
          <button
            type="button"
            disabled={busy.user}
            onClick={() =>
              !usernameData.password || !usernameData.newUsername
                ? showNotification('Please enter password and new username.', true)
                : postSecurityUpdate('user', '/api/auth/update-username', { currentPassword: usernameData.password, newUsername: usernameData.newUsername }, 'Username updated successfully!', () => setUsernameData({ password: '', newUsername: '' }))
            }
            className={btnCls('bg-blue-600', 'hover:bg-blue-700', busy.user)}
          >
            {busy.user ? 'Updating...' : 'Update Username'}
          </button>
        </div>

        <div className="bg-bg-alt p-6 rounded-2xl border border-border space-y-4">
          <div className="flex items-center gap-2"><KeyRound size={18} className="text-amber-500" /><h4 className="text-sm font-bold text-text">Gatekeeper Passcode</h4></div>
          <PasswordField label="Current Password" value={gatekeeperData.password} onChange={(v) => setGatekeeperData({ ...gatekeeperData, password: v })} placeholder="Enter current password" focusClass="focus:border-amber-500" show={vis.gkPw} onToggle={() => toggle('gkPw')} />
          <PasswordField label="New Passcode" value={gatekeeperData.newPasscode} onChange={(v) => setGatekeeperData({ ...gatekeeperData, newPasscode: v })} placeholder="Enter new passcode" focusClass="focus:border-amber-500" show={vis.gkCode} onToggle={() => toggle('gkCode')} />
          <button
            type="button"
            disabled={busy.gk}
            onClick={() =>
              !gatekeeperData.password || !gatekeeperData.newPasscode
                ? showNotification('Please enter password and new passcode.', true)
                : postSecurityUpdate('gk', '/api/auth/update-gatekeeper', { currentPassword: gatekeeperData.password, newPasscode: gatekeeperData.newPasscode }, 'Gatekeeper passcode updated successfully!', () => setGatekeeperData({ password: '', newPasscode: '' }), true)
            }
            className={btnCls('bg-amber-600', 'hover:bg-amber-700', busy.gk)}
          >
            {busy.gk ? 'Updating...' : 'Update Passcode'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AccountSecuritySection;
