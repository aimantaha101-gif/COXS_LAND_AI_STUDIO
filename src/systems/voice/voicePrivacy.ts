// Voice privacy/authorization policy only. Audio capture, WebRTC transport and signaling
// must be supplied by a trusted multiplayer backend before this policy can carry live voice.
export type VoiceUser = { id: string; teamId: string; micEnabled: boolean; allowEnemyVoice: boolean };
export type VoicePrivacyState = {
  localUserId: string;
  users: ReadonlyMap<string, VoiceUser>;
  muted: ReadonlySet<string>;
  blocked: ReadonlySet<string>;
  reported: ReadonlySet<string>;
};

export function createVoicePrivacyState(localUserId: string): VoicePrivacyState {
  const local = { id: localUserId, teamId: 'unassigned', micEnabled: false, allowEnemyVoice: false };
  return {
    localUserId,
    users: new Map([[localUserId, local]]),
    muted: new Set(),
    blocked: new Set(),
    reported: new Set(),
  };
}

export function upsertVoiceUser(state: VoicePrivacyState, user: VoiceUser): VoicePrivacyState {
  if (!user.id || user.id.length > 96 || !user.teamId || user.teamId.length > 96) return state;
  const users = new Map(state.users);
  users.set(user.id, { ...user, micEnabled: Boolean(user.micEnabled), allowEnemyVoice: Boolean(user.allowEnemyVoice) });
  return { ...state, users };
}

export function setLocalMic(state: VoicePrivacyState, enabled: boolean): VoicePrivacyState {
  const local = state.users.get(state.localUserId);
  if (!local) return state;
  return upsertVoiceUser(state, { ...local, micEnabled: enabled });
}

export function setEnemyVoiceConsent(state: VoicePrivacyState, enabled: boolean): VoicePrivacyState {
  const local = state.users.get(state.localUserId);
  if (!local) return state;
  return upsertVoiceUser(state, { ...local, allowEnemyVoice: enabled });
}

function withSet(state: VoicePrivacyState, key: 'muted' | 'blocked' | 'reported', userId: string, enabled: boolean): VoicePrivacyState {
  if (!userId || userId === state.localUserId) return state;
  const next = new Set(state[key]);
  if (enabled) next.add(userId);
  else next.delete(userId);
  return { ...state, [key]: next };
}
export const setUserMuted = (s: VoicePrivacyState, id: string, enabled: boolean) => withSet(s, 'muted', id, enabled);
export const setUserBlocked = (s: VoicePrivacyState, id: string, enabled: boolean) => withSet(s, 'blocked', id, enabled);
export const markUserReported = (s: VoicePrivacyState, id: string) => withSet(s, 'reported', id, true);

/** Fail-closed: unknown users, disabled mic, block or mute always prevent playback. */
export function canHearVoice(state: VoicePrivacyState, speakerId: string): boolean {
  if (!speakerId || speakerId === state.localUserId) return false;
  const local = state.users.get(state.localUserId);
  const speaker = state.users.get(speakerId);
  if (!local || !speaker || !speaker.micEnabled) return false;
  if (state.muted.has(speakerId) || state.blocked.has(speakerId)) return false;
  if (speaker.teamId === local.teamId) return true;
  // Cross-team voice requires explicit consent from BOTH users.
  return local.allowEnemyVoice && speaker.allowEnemyVoice;
}

export function micStatus(state: VoicePrivacyState, userId: string): 'unknown' | 'on' | 'off' {
  const user = state.users.get(userId);
  return !user ? 'unknown' : user.micEnabled ? 'on' : 'off';
}


/** Microphone transmission is allowed only after explicit ON, OS permission and authenticated session. */
export function canTransmitVoice(state: VoicePrivacyState, permissionGranted: boolean, authenticatedSession: boolean): boolean {
  const local = state.users.get(state.localUserId);
  return Boolean(local && local.micEnabled && permissionGranted && authenticatedSession);
}
