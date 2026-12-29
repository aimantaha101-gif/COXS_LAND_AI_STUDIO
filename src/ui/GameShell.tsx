import { useEffect, useState } from 'react';
import { App } from './App.tsx';
import './lobby.css';

type LobbyTab = 'home' | 'character' | 'friends' | 'events';
type GameMode = 'battle-royale' | 'training';
type LobbyModal = 'settings' | 'room' | null;

function IslandBackdrop() {
  return <div className="lobby-backdrop" aria-hidden="true">
    <div className="lobby-sun" />
    <div className="lobby-cloud cloud-one" />
    <div className="lobby-cloud cloud-two" />
    <div className="lobby-mountain mountain-back" />
    <div className="lobby-mountain mountain-front" />
    <div className="lobby-sea" />
    <div className="lobby-island" />
    <div className="lobby-palm palm-one"><i /><b /><em /></div>
    <div className="lobby-palm palm-two"><i /><b /><em /></div>
  </div>;
}

function CharacterShowcase() {
  return <div className="character-showcase" aria-label="Player character preview">
    <div className="character-platform" />
    <div className="character-figure">
      <div className="character-backpack" />
      <div className="character-head"><i /></div>
      <div className="character-neck" />
      <div className="character-torso"><i /><b /></div>
      <div className="character-arm arm-left"><i /></div>
      <div className="character-arm arm-right"><i /></div>
      <div className="character-belt" />
      <div className="character-leg leg-left"><i /></div>
      <div className="character-leg leg-right"><i /></div>
      <div className="character-boot boot-left" />
      <div className="character-boot boot-right" />
    </div>
    <div className="character-nameplate"><small>YOUR SURVIVOR</small><strong>ISLAND EXPLORER</strong><span>OUTDOOR KIT · LEVEL 01</span></div>
  </div>;
}

export function GameShell() {
  const [screen, setScreen] = useState<'intro' | 'lobby' | 'loading' | 'game'>(
    () => localStorage.getItem('coxsland-intro-seen') === '1' ? 'lobby' : 'intro',
  );
  const [tab, setTab] = useState<LobbyTab>('home');
  const [mode, setMode] = useState<GameMode>('battle-royale');
  const [map, setMap] = useState('cox');
  const [modal, setModal] = useState<LobbyModal>(null);
  const [notice, setNotice] = useState('');
  const [musicOn, setMusicOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);

  useEffect(() => {
    if (screen !== 'loading') return;
    const timer = window.setTimeout(() => setScreen('game'), 1200);
    return () => window.clearTimeout(timer);
  }, [screen]);

  const enterLobby = () => {
    localStorage.setItem('coxsland-intro-seen', '1');
    setScreen('lobby');
  };

  if (screen === 'game') return <App />;

  if (screen === 'intro') return <main className="coxs-shell intro-screen">
    <IslandBackdrop />
    <div className="intro-vignette" />
    <div className="intro-brand"><span className="brand-mark">CL</span><p>TAHMID TALUKDER PRESENTS</p><h1>COX’S <b>LAND</b></h1><span className="brand-rule" /><small>A SURVIVAL ISLAND EXPERIENCE</small></div>
    <div className="intro-bottom"><span>INSPIRED BY THE COAST OF BANGLADESH</span><button className="primary-cta" onClick={enterLobby}>ENTER ISLAND <b>→</b></button><small>DEVELOPED BY TAHMID TALUKDER</small></div>
  </main>;

  if (screen === 'loading') return <main className="coxs-shell loading-screen">
    <IslandBackdrop />
    <div className="loading-content"><span className="brand-mark">CL</span><p>PREPARING YOUR ISLAND</p><h1>COX’S LAND</h1><div className="loading-track"><i /></div><small>LOADING LOCAL GAME SCENE…</small></div>
  </main>;

  return <main className="coxs-shell lobby-screen">
    <IslandBackdrop />
    <div className="lobby-shade" />
    <header className="lobby-header">
      <div className="lobby-logo"><span className="brand-mark">CL</span><div><strong>COX’S LAND</strong><small>SURVIVE THE UNKNOWN</small></div></div>
      <nav className="lobby-nav" aria-label="Lobby navigation">
        {(['home','character','friends','events'] as LobbyTab[]).map((item) => <button key={item} className={tab === item ? 'selected' : ''} onClick={() => setTab(item)}>{item.toUpperCase()}</button>)}
      </nav>
      <div className="lobby-account"><span className="account-avatar">T</span><div><strong>PLAYER</strong><small>LEVEL 01 · GUEST</small></div><button aria-label="Open settings" onClick={() => setModal('settings')}>⚙</button></div>
    </header>

    <section className="lobby-main">
      <aside className="lobby-left">
        <div className="season-tag"><i /> SEASON 01 <span>·</span> ISLAND FRONTIER</div>
        {tab === 'home' && <>
          <p className="eyebrow">WELCOME TO THE ISLAND</p><h1>YOUR STORY<br /><em>STARTS HERE.</em></h1>
          <p className="lobby-description">Explore a living tropical island, prepare your survival kit and make every decision count.</p>
          <div className="mode-heading">SELECT GAME MODE</div>
          <button className={mode === 'battle-royale' ? 'mode-card active' : 'mode-card'} onClick={() => setMode('battle-royale')}><span className="mode-icon">⌖</span><span><strong>BATTLE ROYALE</strong><small>Survival · Island drop</small></span><i>{mode === 'battle-royale' ? '●' : '○'}</i></button>
          <button className={mode === 'training' ? 'mode-card active' : 'mode-card'} onClick={() => setMode('training')}><span className="mode-icon">◇</span><span><strong>TRAINING</strong><small>Explore · Practice</small></span><i>{mode === 'training' ? '●' : '○'}</i></button>
          <div className="match-plan"><strong>PLANNED MATCH FORMAT</strong><span>15 DUO SQUADS <b>·</b> 30 PARTICIPANTS</span><small>2 HUMAN PLAYERS + 28 AI BOTS · ONLINE SERVICE NOT CONNECTED</small></div>
        </>}
        {tab === 'character' && <><p className="eyebrow">SURVIVOR PROFILE</p><h1>YOUR<br /><em>IDENTITY.</em></h1><p className="lobby-description">Your character showcase and equipment preview. Character customization will use the existing in-game appearance settings.</p><div className="profile-stat"><span>RANK</span><strong>ROOKIE</strong></div><div className="profile-stat"><span>LEVEL</span><strong>01</strong></div><div className="profile-stat"><span>STATUS</span><strong>READY</strong></div></>}
        {tab === 'friends' && <><p className="eyebrow">SQUAD NETWORK</p><h1>FIND YOUR<br /><em>TEAM.</em></h1><p className="lobby-description">Invite and online room services will activate after the multiplayer server is connected.</p><div className="online-status"><i /> ONLINE SERVICES NOT CONNECTED</div><button className="secondary-cta" onClick={() => setModal('room')}>ROOM OPTIONS</button></>}
        {tab === 'events' && <><p className="eyebrow">ISLAND DISPATCH</p><h1>FIELD<br /><em>UPDATES.</em></h1><p className="lobby-description">Season events, daily missions and island challenges will appear here.</p><div className="event-card"><small>SEASON 01</small><strong>THE ISLAND FRONTIER</strong><span>Explore the coast. Prepare to survive.</span></div></>}
      </aside>

      <div className="lobby-center"><CharacterShowcase /><div className="center-caption"><span>COASTAL SURVIVOR</span><i /> <span>COX’S LAND</span></div></div>

      <aside className="lobby-right">
        <div className="panel-kicker">DESTINATION</div><h2>CHOOSE YOUR<br /><b>BATTLEFIELD</b></h2>
        <button className={map === 'cox' ? 'map-card active' : 'map-card'} onClick={() => setMap('cox')}><span className="map-art map-cox"><i /><b /></span><span><strong>COX’S LAND</strong><small>MAIN ISLAND · 1,000 M</small></span><i className="map-check">{map === 'cox' ? '✓' : '+'}</i></button>
        <button className={map === 'saint' ? 'map-card active' : 'map-card'} onClick={() => setMap('saint')}><span className="map-art map-saint"><i /><b /></span><span><strong>SAINT MARTIN</strong><small>ISLAND OUTPOST · 500 M OFFSHORE</small></span><i className="map-check">{map === 'saint' ? '✓' : '+'}</i></button>
        <div className="lobby-quick-settings"><button onClick={() => setMusicOn(v => !v)}>{musicOn ? '♫ MUSIC ON' : '♫ MUSIC OFF'}</button><button onClick={() => setSfxOn(v => !v)}>{sfxOn ? '◖ SOUND ON' : '◖ SOUND OFF'}</button></div>
        <button className="room-button" onClick={() => setModal('room')}>＋ CREATE / JOIN ROOM</button>
      </aside>
    </section>

    <footer className="lobby-footer">
      <div className="footer-status"><i /> LOCAL BUILD <span>·</span> UI PREVIEW <span>·</span> {mode === 'training' ? 'TRAINING' : 'BATTLE ROYALE'}</div>
      <button className="primary-cta start-match" onClick={() => { localStorage.setItem('coxsland-selected-mode', mode); localStorage.setItem('coxsland-selected-map', map); setNotice(''); setScreen('loading'); }}>START {mode === 'training' ? 'TRAINING' : 'MATCH'} <b>→</b></button>
      <div className="footer-credit">DEVELOPED BY <strong>TAHMID TALUKDER</strong></div>
    </footer>

    {notice && <div className="lobby-notice" role="status">{notice}</div>}
    {modal && <div className="lobby-modal-backdrop" onClick={() => setModal(null)}><section className="lobby-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
      <button className="modal-close" onClick={() => setModal(null)}>✕</button>
      {modal === 'settings' ? <><p className="eyebrow">PREFERENCES</p><h2>LOBBY SETTINGS</h2><div className="modal-setting"><span>Music</span><button onClick={() => setMusicOn(v => !v)}>{musicOn ? 'ON' : 'OFF'}</button></div><div className="modal-setting"><span>Sound effects</span><button onClick={() => setSfxOn(v => !v)}>{sfxOn ? 'ON' : 'OFF'}</button></div><p className="modal-note">Full graphics, camera, control and audio settings are available from the in-game Settings panel.</p><button className="primary-cta modal-done" onClick={() => setModal(null)}>DONE</button></> : <><p className="eyebrow">SQUAD NETWORK</p><h2>ROOM OPTIONS</h2><div className="online-status"><i /> MULTIPLAYER SERVER NOT CONNECTED</div><p className="modal-note">Create Room, Join Room, invitations and Ready status need an online backend. The lobby interface is prepared, but these actions are not live yet.</p><button className="secondary-cta" onClick={() => { setModal(null); setTab('friends'); }}>VIEW SQUAD STATUS</button></>}
    </section></div>}
  </main>;
}
