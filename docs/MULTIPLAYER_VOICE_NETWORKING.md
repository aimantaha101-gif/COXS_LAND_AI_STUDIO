# COX'S LAND — Multiplayer, Network and Voice Chat Plan

## Current truth
The current game is a local simulation. It has local team/bot simulation and multiplayer-style interfaces, but no authoritative online game server, matchmaking, WebSocket session, WebRTC signaling, STUN/TURN deployment or live voice transport.

New modules:
- src/systems/network/replication.ts provides bounded snapshot interpolation/extrapolation and a client input acknowledgement queue. It is transport-agnostic and does not open a socket.
- src/systems/network/networkDiagnostics.ts measures RTT, jitter and packet loss from actual probe results. It does not fabricate an online state. A real health endpoint must be configured before it can report live latency.
- src/systems/voice/voicePrivacy.ts provides fail-closed privacy rules for mic status, per-user mute/block/report and mutual enemy-voice consent. It is a policy module, not microphone capture or WebRTC audio.

## Required online architecture
1. Authoritative match service: server validates movement, damage, inventory, weapon fire, loot, match state and anti-cheat rules.
2. Session/matchmaking service: authentication, party/team membership, region selection, reconnect and match lifecycle.
3. Realtime transport: secure WebSocket or WebRTC data channel for snapshots and events; sequence numbers, timestamps, interpolation, prediction and reconciliation.
4. Server health endpoint: same-origin or CORS-approved endpoint for latency probes and service availability.
5. Voice: WebRTC audio with signaling through authenticated server, STUN and TURN relay for restrictive networks.
6. Abuse controls: mute, block, report, rate limits, moderation and auditable server-side enforcement.

## Voice privacy invariants
- Mic default is OFF until the player explicitly enables it and grants OS/browser microphone permission.
- If a player's mic is OFF, no audio packets are sent; every teammate sees explicit OFF status.
- Users can mute and block each other individually. Block is stronger than mute and must also prevent voice invitation/direct audio.
- Teammate voice is permitted only when the speaker mic is ON and the listener has not muted/blocked them.
- Enemy/cross-team voice is OFF by default and requires mutual per-player consent. Each player can deny every opponent independently.
- Permission denied, disconnected, muted, blocked, mic OFF and speaking are distinct UI states.
- Do not request microphone permission until a secure authenticated voice session is ready.
- Do not rely on client-only checks for security; server signaling must enforce membership/consent and reject unauthorized subscriptions.

## Network HUD requirements
Show explicit state: OFFLINE, CONNECTING, ONLINE or DEGRADED. When online, show measured ping, jitter and packet-loss percentage. Do not display a fake ping in local/bot mode. Optional FPS stays independently user-toggleable.

## Acceptance tests
- Unknown player voice is denied.
- Mic OFF prevents playback and transmission.
- Teammate mic ON can be heard unless muted/blocked.
- Enemy voice requires mutual consent.
- Mute/block affect only the selected player.
- Disconnect and permission denial do not leave a stale speaking icon.
- Network quality uses real probe samples and degrades on sustained latency/loss.
- Server validates all authoritative gameplay actions.
