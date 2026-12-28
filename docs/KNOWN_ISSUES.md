# Known issues and verified limitations

1. No Android folder or APK is currently delivered in the repository.
2. Visual rendering, touch multi-pointer feel, audio and IndexedDB storage have not been manually verified on a physical Android phone.
3. Performance on the target low-end Android device (including sustained FPS, GPU memory and thermal throttling) is unmeasured.
4. The project is currently a local/bot simulation, not a live online battle-royale service. Authoritative server, matchmaking, realtime replication and reconnect are not implemented.
5. Voice policy code exists on the feature branch, but microphone capture, WebRTC audio, signaling, STUN/TURN and server-side consent enforcement are not connected.
6. Network diagnostic calculations exist, but no real server health endpoint is configured and no live ping is shown.
7. The current minimap/full-map overlay is schematic. The 250% expansion, 30–40% reserve and separate 40% island have not been implemented because the scale reference needs owner confirmation.
8. The articulated humanoid is procedural geometry, not a production high-poly weighted character. Finger/toe details and procedural gait need visual inspection; tactical boots cover much of the toe geometry.
9. Final character animation clips, hand/foot IK, weapon reload/aim/recoil animation, complete vehicle physics and several 3D AI/loot visuals remain outstanding.
10. The audio registry deliberately marks expected audio events missing until actual audio files are extracted, mapped and verified.
11. The GitHub Actions CI workflow has been added. After correcting the no-lockfile npm cache setting, GitHub Actions has passed typecheck, unit tests and production build on the current code changes. Physical Android/device verification remains outstanding.
12. A full quality gate requires typecheck, tests, production build, browser visual review and real Android device testing.
