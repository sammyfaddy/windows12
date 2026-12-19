/**
 * Settings app — fully wired to shared OS state store
 */
import React, { useState, useEffect } from 'react';
import { useOS, hashPassword } from '../store';
import { ACCENTS, WALLPAPERS } from '@os-core/ui-tokens';
import { setFullscreen as tauriSetFullscreen } from '@os-core/tauri-bridge';
import { backendClient } from '../services/backendClient';

export function App({ payload }: { payload?: { tab?: string } }) {
  const [tab, setTab] = useState(payload?.tab || 'personalization');

  useEffect(() => {
    if (payload?.tab) setTab(payload.tab);
  }, [payload?.tab]);

  const tabs = [
    { id: 'system', label: 'System' },
    { id: 'personalization', label: 'Personalization' },
    { id: 'accounts', label: 'Accounts' },
    { id: 'network', label: 'Network & Internet' },
    { id: 'bluetooth', label: 'Bluetooth & Devices' },
    { id: 'time', label: 'Time & Language' },
    { id: 'accessibility', label: 'Accessibility' },
    { id: 'windowsupdate', label: 'Windows Update' },
    { id: 'privacy', label: 'Privacy & Security' },
    { id: 'about', label: 'About' },
  ];

  return (
    <div className="set-wrap">
      <aside className="set-nav">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`fe-nav${tab === t.id ? ' active' : ''}`}
            type="button"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </aside>
      <div className="set-content">
        {tab === 'system' && <SystemTab />}
        {tab === 'personalization' && <PersonalizationTab />}
        {tab === 'accounts' && <AccountsTab />}
        {tab === 'network' && <NetworkTab />}
        {tab === 'bluetooth' && <BluetoothTab />}
        {tab === 'time' && <TimeTab />}
        {tab === 'accessibility' && <AccessibilityTab />}
        {tab === 'windowsupdate' && <WindowsUpdateTab />}
        {tab === 'privacy' && <PrivacyTab />}
        {tab === 'about' && <AboutTab />}
      </div>
    </div>
  );
}

function SystemTab() {
  const { state, dispatch } = useOS();

  const toggleFullscreen = async () => {
    const nextWindowed = !state.windowedMode;
    dispatch({ type: 'SET_WINDOWED_MODE', payload: nextWindowed });
    await tauriSetFullscreen(!nextWindowed);
  };

  return (
    <div className="set-section active">
      <div className="set-card-full">
        <h4>Display</h4>
        <div className="slider-row">
          <span style={{ width: 74, textAlign: 'left' }}>Brightness</span>
          <input
            id="set-br-ext"
            type="range"
            min="40"
            max="100"
            value={state.brightness}
            onChange={(e) => dispatch({ type: 'SET_BRIGHTNESS', payload: parseInt(e.target.value, 10) })}
          />
          <span id="set-br-ext-val">{state.brightness}%</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          <span style={{ fontSize: 12.5 }}>Night Light</span>
          <button
            className={`btn${state.nightLight ? ' btn-accent' : ''}`}
            type="button"
            onClick={() => dispatch({ type: 'SET_NIGHT_LIGHT', payload: !state.nightLight })}
          >
            {state.nightLight ? 'On' : 'Off'}
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          <span style={{ fontSize: 12.5 }}>Display mode</span>
          <button
            className={`btn${!state.windowedMode ? ' btn-accent' : ''}`}
            type="button"
            onClick={toggleFullscreen}
          >
            {state.windowedMode ? 'Windowed' : 'Fullscreen'}
          </button>
        </div>
      </div>
      <div className="set-card-full">
        <h4>Power &amp; Battery</h4>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: 12.5 }}>Power mode</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['efficiency', 'balanced', 'performance'] as const).map((mode) => (
              <button
                key={mode}
                className={`btn${state.powerMode === mode ? ' btn-accent' : ''}`}
                type="button"
                onClick={() => dispatch({ type: 'SET_POWER_MODE', payload: mode })}
              >
                {mode === 'efficiency' ? 'Best efficiency' : mode === 'balanced' ? 'Balanced' : 'Best performance'}
              </button>
            ))}
          </div>
        </div>
        <div className="stat-row"><span>Battery</span><strong>87% • Charging</strong></div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          <span style={{ fontSize: 12.5 }}>Require sign-in on wake</span>
          <button
            className={`btn${state.requireSignInOnWake ? ' btn-accent' : ''}`}
            id="set-reqsignin-ext"
            type="button"
            onClick={() => dispatch({ type: 'SET_REQUIRE_SIGNIN', payload: !state.requireSignInOnWake })}
          >
            {state.requireSignInOnWake ? 'On' : 'Off'}
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          <span style={{ fontSize: 12.5 }}>Real host power actions</span>
          <button
            className={`btn${state.allowRealHostPowerActions ? ' btn-accent' : ''}`}
            id="set-realpower-ext"
            type="button"
            onClick={() => dispatch({ type: 'SET_REAL_POWER', payload: !state.allowRealHostPowerActions })}
          >
            {state.allowRealHostPowerActions ? 'On (unsafe)' : 'Off (safe)'}
          </button>
        </div>
        <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>Real host power actions are disabled by default for safety.</div>
      </div>
    </div>
  );
}

function PersonalizationTab() {
  const { state, dispatch } = useOS();

  return (
    <div className="set-section active">
      <div className="set-card-full">
        <h4>Theme Mode</h4>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn${state.theme === 'dark' ? ' btn-accent' : ''}`}
            type="button"
            onClick={() => dispatch({ type: 'SET_THEME', payload: 'dark' })}
          >
            Dark Glass
          </button>
          <button
            className={`btn${state.theme === 'light' ? ' btn-accent' : ''}`}
            type="button"
            onClick={() => dispatch({ type: 'SET_THEME', payload: 'light' })}
          >
            Light Frost
          </button>
        </div>
      </div>
      <div className="set-card-full">
        <h4>Accent Color</h4>
        <div className="swatch-row">
          {ACCENTS.map((a, idx) => (
            <button
              key={a.name}
              className={`swatch${state.accentIndex === idx ? ' active' : ''}`}
              type="button"
              title={a.name}
              style={{ background: a.hex }}
              onClick={() => dispatch({ type: 'SET_ACCENT', payload: idx })}
            />
          ))}
        </div>
      </div>
      <div className="set-card-full">
        <h4>Wallpaper</h4>
        <div className="wp-grid">
          {WALLPAPERS.map((w) => (
            <button
              key={w.id}
              className={`wp-card ${w.id}${state.wallpaper === w.id ? ' active' : ''}`}
              data-wp={w.id}
              type="button"
              onClick={() => dispatch({ type: 'SET_WALLPAPER', payload: w.id })}
            >
              {w.name}
            </button>
          ))}
        </div>
      </div>
      <div className="set-card-full">
        <h4>Taskbar &amp; Glass Blur</h4>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 12.5 }}>Taskbar style</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className={`btn${state.dockMode === 'floating' ? ' btn-accent' : ''}`}
              type="button"
              onClick={() => dispatch({ type: 'SET_DOCK_MODE', payload: 'floating' })}
            >
              Floating
            </button>
            <button
              className={`btn${state.dockMode === 'docked' ? ' btn-accent' : ''}`}
              type="button"
              onClick={() => dispatch({ type: 'SET_DOCK_MODE', payload: 'docked' })}
            >
              Docked
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 12.5 }}>Auto-hide taskbar</span>
          <button
            className={`btn${state.dockAutoHide ? ' btn-accent' : ''}`}
            type="button"
            onClick={() => dispatch({ type: 'SET_DOCK_AUTO_HIDE', payload: !state.dockAutoHide })}
          >
            {state.dockAutoHide ? 'On' : 'Off'}
          </button>
        </div>
        <div className="slider-row">
          <span style={{ width: 74, textAlign: 'left' }}>Blur intensity</span>
          <input
            id="set-blur-ext"
            type="range"
            min="8"
            max="36"
            value={state.glassBlur}
            onChange={(e) => dispatch({ type: 'SET_GLASS_BLUR', payload: parseInt(e.target.value, 10) })}
          />
          <span id="set-blur-ext-val">{state.glassBlur}px</span>
        </div>
      </div>
    </div>
  );
}

function AccountsTab() {
  const { state, dispatch } = useOS();
  const [displayName, setDisplayName] = useState(state.displayName);
  const [username, setUsername] = useState(state.username);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  // Password form state
  const [showPwForm, setShowPwForm] = useState(false);
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwHint, setPwHint] = useState(state.passwordHint || '');
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  // PIN form state
  const [showPinForm, setShowPinForm] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMsg, setPinMsg] = useState<string | null>(null);

  const saveProfile = () => {
    const dn = displayName.trim() || 'Concept User';
    const un = username.trim() || 'concept-user';
    dispatch({ type: 'SET_DISPLAY_NAME', payload: dn });
    dispatch({ type: 'SET_USERNAME', payload: un });
    setProfileMsg('Profile saved.');
    setTimeout(() => setProfileMsg(null), 2500);
  };

  const savePassword = async () => {
    if (newPw.length < 3) {
      setPwMsg('Password must be at least 3 characters.');
      return;
    }
    if (newPw !== confirmPw) {
      setPwMsg('Passwords do not match.');
      return;
    }
    const { hash, salt } = await hashPassword(newPw);
    dispatch({ type: 'SET_PASSWORD', payload: { hash, salt, hint: pwHint.trim() || null } });
    setNewPw('');
    setConfirmPw('');
    setShowPwForm(false);
    setPwMsg('Password saved. You will be asked for it on the lock screen.');
    setTimeout(() => setPwMsg(null), 3500);
  };

  const savePin = () => {
    if (!/^\d{4,8}$/.test(newPin)) {
      setPinMsg('PIN must be 4 to 8 digits.');
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg('PINs do not match.');
      return;
    }
    dispatch({ type: 'SET_PIN', payload: newPin });
    setNewPin('');
    setConfirmPin('');
    setShowPinForm(false);
    setPinMsg('PIN saved! You can now lock and sign in with your PIN.');
    setTimeout(() => setPinMsg(null), 3500);
  };

  return (
    <div className="set-section active">
      <div className="set-card-full">
        <h4>Your Info</h4>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            className="avatar"
            style={{ width: 64, height: 64, fontSize: 24, background: `linear-gradient(135deg, ${state.avatarColor}, #a855f7)` }}
          >
            {state.avatar}
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{state.displayName}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{state.username}</div>
          </div>
        </div>
        <div className="password-form" style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>Display name</label>
          <input className="input" id="set-displayname" type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginTop: 6 }}>Username</label>
          <input className="input" id="set-username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
            <button className="btn btn-accent" id="set-save-profile" type="button" onClick={saveProfile}>Save</button>
            {profileMsg && <span style={{ fontSize: 12, color: 'var(--success)' }}>{profileMsg}</span>}
          </div>
        </div>
      </div>

      <div className="set-card-full">
        <h4>Sign-in Options (Lock Screen)</h4>
        <div className="stat-row">
          <span>PIN sign-in</span>
          <strong>{state.pin ? 'Configured (4–8 digits)' : 'Not set'}</strong>
        </div>
        <div className="stat-row">
          <span>Password</span>
          <strong>{state.passwordHash ? 'Configured' : 'Not set'}</strong>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          <button
            className="btn btn-accent"
            id="set-pin-set"
            type="button"
            onClick={() => { setShowPinForm((v) => !v); setShowPwForm(false); setPinMsg(null); }}
          >
            {state.pin ? 'Change PIN' : 'Set PIN'}
          </button>
          {state.pin && (
            <button
              className="btn btn-danger"
              type="button"
              onClick={() => { dispatch({ type: 'REMOVE_PIN' }); setPinMsg('PIN removed.'); }}
            >
              Remove PIN
            </button>
          )}
          <button
            className="btn"
            id="set-pw-set"
            type="button"
            onClick={() => { setShowPwForm((v) => !v); setShowPinForm(false); setPwMsg(null); }}
          >
            {state.passwordHash ? 'Change password' : 'Set password'}
          </button>
          {state.passwordHash && (
            <button
              className="btn btn-danger"
              type="button"
              onClick={() => { dispatch({ type: 'REMOVE_PASSWORD' }); setPwMsg('Password removed.'); }}
            >
              Remove password
            </button>
          )}
        </div>

        {showPinForm && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 10, border: '1px solid var(--glass-border)', background: 'var(--glass-bg-subtle)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 600 }}>Set a 4–8 digit PIN</div>
            <input
              className="input"
              type="password"
              inputMode="numeric"
              placeholder="Enter PIN (digits only)"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
            />
            <input
              className="input"
              type="password"
              inputMode="numeric"
              placeholder="Confirm PIN"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-accent" type="button" onClick={savePin}>Save PIN</button>
              <button className="btn" type="button" onClick={() => setShowPinForm(false)}>Cancel</button>
            </div>
          </div>
        )}

        {showPwForm && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 10, border: '1px solid var(--glass-border)', background: 'var(--glass-bg-subtle)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 600 }}>Set Account Password</div>
            <input
              className="input"
              type="password"
              placeholder="New password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
            />
            <input
              className="input"
              type="password"
              placeholder="Confirm password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
            />
            <input
              className="input"
              type="text"
              placeholder="Password hint (optional)"
              value={pwHint}
              onChange={(e) => setPwHint(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-accent" type="button" onClick={savePassword}>Save Password</button>
              <button className="btn" type="button" onClick={() => setShowPwForm(false)}>Cancel</button>
            </div>
          </div>
        )}

        {pinMsg && <div style={{ marginTop: 10, fontSize: 12, color: pinMsg.includes('must') || pinMsg.includes('match') ? 'var(--danger)' : 'var(--success)' }}>{pinMsg}</div>}
        {pwMsg && <div style={{ marginTop: 10, fontSize: 12, color: pwMsg.includes('must') || pwMsg.includes('match') ? 'var(--danger)' : 'var(--success)' }}>{pwMsg}</div>}
        <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
          {state.passwordHint ? `Password hint: ${state.passwordHint}` : 'If neither PIN nor password is set, you can sign in directly from the lock screen.'}
        </div>
      </div>
    </div>
  );
}

function NetworkTab() {
  const { state, dispatch } = useOS();
  const [backendMode, setBackendMode] = useState<'checking' | 'connected' | 'browser'>('checking');

  useEffect(() => {
    backendClient.health().then((res) => {
      setBackendMode(res.ok ? 'connected' : 'browser');
    });
  }, []);

  return (
    <div className="set-section active">
      <div className="set-card-full">
        <h4>Wi-Fi</h4>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12.5 }}>Wi-Fi</span>
          <button
            className={`btn${state.wifi ? ' btn-accent' : ''}`}
            type="button"
            onClick={() => dispatch({ type: 'SET_WIFI', payload: !state.wifi })}
          >
            {state.wifi ? 'On' : 'Off'}
          </button>
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
          {state.wifi ? 'Connected: Home_Network • Signal: Excellent' : 'Wi-Fi is turned off'}
        </div>
      </div>
      <div className="set-card-full">
        <h4>Backend Status</h4>
        <div className="stat-row">
          <span>Python backend</span>
          <strong>{backendMode === 'connected' ? 'Connected (127.0.0.1:4211)' : backendMode === 'checking' ? 'Checking…' : 'Browser mode (localStorage)'}</strong>
        </div>
        <div className="stat-row">
          <span>Connection</span>
          <strong>{backendMode === 'connected' ? 'Online (local RPC)' : 'Offline (standalone)'}</strong>
        </div>
      </div>
    </div>
  );
}

function BluetoothTab() {
  const [bt, setBt] = useState(false);
  return (
    <div className="set-section active">
      <div className="set-card-full">
        <h4>Bluetooth</h4>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12.5 }}>Bluetooth</span>
          <button className={`btn${bt ? ' btn-accent' : ''}`} type="button" onClick={() => setBt((v) => !v)}>
            {bt ? 'On' : 'Off'}
          </button>
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
          {bt ? 'Discoverable as Windows 12 Concept • No devices paired' : 'Bluetooth is turned off'}
        </div>
      </div>
    </div>
  );
}

function TimeTab() {
  const { state, dispatch } = useOS();
  return (
    <div className="set-section active">
      <div className="set-card-full">
        <h4>Clock Format</h4>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12.5 }}>24-hour clock</span>
          <button
            className={`btn${state.clock24h ? ' btn-accent' : ''}`}
            type="button"
            onClick={() => dispatch({ type: 'SET_CLOCK_24H', payload: !state.clock24h })}
          >
            {state.clock24h ? 'On' : 'Off'}
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          <span style={{ fontSize: 12.5 }}>Show seconds</span>
          <button
            className={`btn${state.showSeconds ? ' btn-accent' : ''}`}
            type="button"
            onClick={() => dispatch({ type: 'SET_SHOW_SECONDS', payload: !state.showSeconds })}
          >
            {state.showSeconds ? 'On' : 'Off'}
          </button>
        </div>
        <div className="stat-row"><span>Timezone</span><strong>{Intl.DateTimeFormat().resolvedOptions().timeZone}</strong></div>
        <div className="stat-row"><span>Date</span><strong>{new Date().toLocaleDateString()}</strong></div>
      </div>
    </div>
  );
}

function AccessibilityTab() {
  const { state, dispatch } = useOS();
  return (
    <div className="set-section active">
      <div className="set-card-full">
        <h4>Text Scaling</h4>
        <div className="slider-row">
          <span style={{ width: 74, textAlign: 'left' }}>Scale</span>
          <input
            id="set-textscale-ext"
            type="range"
            min="90"
            max="130"
            value={state.textScale}
            onChange={(e) => dispatch({ type: 'SET_TEXT_SCALE', payload: parseInt(e.target.value, 10) })}
          />
          <span id="set-textscale-ext-val">{state.textScale}%</span>
        </div>
      </div>
      <div className="set-card-full">
        <h4>Motion</h4>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12.5 }}>Reduced motion</span>
          <button
            className={`btn${state.reducedMotion ? ' btn-accent' : ''}`}
            type="button"
            onClick={() => dispatch({ type: 'SET_REDUCED_MOTION', payload: !state.reducedMotion })}
          >
            {state.reducedMotion ? 'On' : 'Off'}
          </button>
        </div>
      </div>
    </div>
  );
}

function WindowsUpdateTab() {
  const [status, setStatus] = useState('Up to date');
  const [checking, setChecking] = useState(false);

  const checkUpdates = () => {
    setChecking(true);
    setStatus('Checking for updates…');
    setTimeout(() => {
      setChecking(false);
      setStatus(`Up to date (Checked ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`);
    }, 1200);
  };

  return (
    <div className="set-section active">
      <div className="set-card-full">
        <h4>Windows Update</h4>
        <div className="stat-row"><span>Status</span><strong>{status}</strong></div>
        <div className="stat-row"><span>Version</span><strong>Windows 12 Concept Build 2600.glass</strong></div>
        <div className="stat-row"><span>Experience</span><strong>Glassmorphism Pack v1.2</strong></div>
        <button className="btn btn-accent" id="set-check-update" type="button" style={{ marginTop: 12 }} disabled={checking} onClick={checkUpdates}>
          {checking ? 'Checking…' : 'Check for updates'}
        </button>
      </div>
    </div>
  );
}

function PrivacyTab() {
  const { state, dispatch } = useOS();
  const fileCount = Object.keys(state.fs.files).length;
  const recycleCount = state.fs.folders?.RecycleBin?.length || 0;

  return (
    <div className="set-section active">
      <div className="set-card-full">
        <h4>Local Data</h4>
        <div className="stat-row"><span>Virtual files</span><strong>{fileCount}</strong></div>
        <div className="stat-row"><span>Recycle Bin items</span><strong>{recycleCount}</strong></div>
        <div className="stat-row"><span>Storage</span><strong>localStorage (persisted)</strong></div>
      </div>
      <div className="set-card-full">
        <h4>Security</h4>
        <div className="stat-row"><span>Password protection</span><strong>{state.passwordHash ? 'Enabled' : 'Not set'}</strong></div>
        <div className="stat-row"><span>PIN sign-in</span><strong>{state.pin ? 'Enabled' : 'Not set'}</strong></div>
        <div className="stat-row"><span>Real host power</span><strong>{state.allowRealHostPowerActions ? 'Enabled' : 'Disabled (safe)'}</strong></div>
      </div>
      <div className="set-card-full">
        <h4>Reset</h4>
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10 }}>Clears saved virtual files and preferences and returns to the lock screen.</p>
        <button
          className="btn btn-danger"
          id="set-reset-ext"
          type="button"
          onClick={() => dispatch({ type: 'RESET_ALL' })}
        >
          Reset simulation data
        </button>
      </div>
    </div>
  );
}

function AboutTab() {
  const { state, dispatch } = useOS();
  const [renaming, setRenaming] = useState(false);
  const [pcName, setPcName] = useState(state.pcName);
  const [copied, setCopied] = useState(false);

  const savePcName = () => {
    const next = pcName.trim() || 'WIN12-DESKTOP';
    dispatch({ type: 'SET_PC_NAME', payload: next });
    setRenaming(false);
  };

  const copySpecs = () => {
    const text = `Device name: ${state.pcName}\nEdition: Windows 12 Concept\nVersion: 2600\nOS Build: 2600.glass\nTheme: ${state.theme}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="set-section active">
      <div className="set-card-full">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 64, height: 64 }} dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="8.5" height="8.5" rx="2.2" fill="#60a5fa"/><rect x="12.5" y="3" width="8.5" height="8.5" rx="2.2" fill="#38bdf8"/><rect x="3" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#818cf8"/><rect x="12.5" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#2dd4bf"/></svg>` }} />
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>Windows 12</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Concept Desktop Simulation — Build 2600.glass</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Device name: <strong>{state.pcName}</strong></div>
          </div>
        </div>
        {!renaming ? (
          <button className="btn btn-accent" id="set-rename-pc" type="button" style={{ marginTop: 12 }} onClick={() => setRenaming(true)}>Rename this PC</button>
        ) : (
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <input className="input" type="text" value={pcName} onChange={(e) => setPcName(e.target.value)} />
            <button className="btn btn-accent" type="button" onClick={savePcName}>Save</button>
            <button className="btn" type="button" onClick={() => setRenaming(false)}>Cancel</button>
          </div>
        )}
      </div>
      <div className="set-card-full">
        <h4>Device specifications</h4>
        <div className="stat-row"><span>Device name</span><strong>{state.pcName}</strong></div>
        <div className="stat-row"><span>Processor</span><strong>Concept CPU @ 2.40 GHz</strong></div>
        <div className="stat-row"><span>Installed RAM</span><strong>16.0 GB</strong></div>
        <div className="stat-row"><span>Device ID</span><strong>WIN12-ABCD1234</strong></div>
        <div className="stat-row"><span>Product ID</span><strong>00325-10000-00000-AA765</strong></div>
        <div className="stat-row"><span>System type</span><strong>64-bit operating system, x64-based processor</strong></div>
      </div>
      <div className="set-card-full">
        <h4>Windows specifications</h4>
        <div className="stat-row"><span>Edition</span><strong>Windows 12 Concept</strong></div>
        <div className="stat-row"><span>Version</span><strong>2600</strong></div>
        <div className="stat-row"><span>OS Build</span><strong>2600.glass</strong></div>
        <div className="stat-row"><span>Theme</span><strong>{state.theme === 'light' ? 'Light Frost' : 'Dark Glass'}</strong></div>
        <div className="stat-row"><span>Accent</span><strong>{ACCENTS[state.accentIndex]?.name || 'Blue'}</strong></div>
      </div>
      <div className="set-card-full">
        <h4>About this simulation</h4>
        <div className="stat-row"><span>Frontend</span><strong>React 18 + TypeScript + Vite</strong></div>
        <div className="stat-row"><span>Desktop Shell</span><strong>Tauri v2 (Rust)</strong></div>
        <div className="stat-row"><span>Local Backend</span><strong>Python 3 (stdlib)</strong></div>
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: 10 }}>
          This project is an independent glassmorphic desktop concept simulation built with React, TypeScript, Vite, Rust (Tauri v2), and Python.
          It is not affiliated with or an official operating system from Microsoft Corporation.
        </p>
        <button className="btn" id="set-copy-specs" type="button" style={{ marginTop: 8 }} onClick={copySpecs}>
          {copied ? 'Copied!' : 'Copy specifications'}
        </button>
      </div>
    </div>
  );
}
