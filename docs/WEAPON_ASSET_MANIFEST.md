# COX'S LAND — 35-Firearm Asset Manifest

Status legend: **Specification ready** = a distinct design brief exists in `src/systems/gameplay/weaponPresentation.ts`; **3D asset pending** = no final licensed production model has been integrated/verified yet.

| ID | Firearm | Class | Model | Textures/materials | Animation/audio |
|---|---|---|---|---|---|
| wpn-p1 | Desert Eagle | Pistol | 3D asset pending | PBR authoring pending | Pending |
| wpn-p2 | Glock 17 | Pistol | 3D asset pending | PBR authoring pending | Pending |
| wpn-p3 | P1911 | Pistol | 3D asset pending | PBR authoring pending | Pending |
| wpn-p4 | P18C | Pistol | 3D asset pending | PBR authoring pending | Pending |
| wpn-p5 | P92 | Pistol | 3D asset pending | PBR authoring pending | Pending |
| wpn-p7 | R1895 | Pistol | 3D asset pending | PBR authoring pending | Pending |
| wpn-r1 | M416 | Rifle | 3D asset pending | PBR authoring pending | Pending |
| wpn-r2 | AKM | Rifle | 3D asset pending | PBR authoring pending | Pending |
| wpn-r3 | SCAR-L | Rifle | 3D asset pending | PBR authoring pending | Pending |
| wpn-r4 | AUG | Rifle | 3D asset pending | PBR authoring pending | Pending |
| wpn-r5 | G36C | Rifle | 3D asset pending | PBR authoring pending | Pending |
| wpn-r6 | QBZ-95 | Rifle | 3D asset pending | PBR authoring pending | Pending |
| wpn-r7 | M16A4 | Rifle | 3D asset pending | PBR authoring pending | Pending |
| wpn-r8 | Groza | Rifle | 3D asset pending | PBR authoring pending | Pending |
| wpn-r9 | ACE32 | Rifle | 3D asset pending | PBR authoring pending | Pending |
| wpn-s1 | Mini-14 | DMR | 3D asset pending | PBR authoring pending | Pending |
| wpn-s2 | Kar98k | Sniper | 3D asset pending | PBR authoring pending | Pending |
| wpn-s3 | AWM | Sniper | 3D asset pending | PBR authoring pending | Pending |
| wpn-s4 | M24 | Sniper | 3D asset pending | PBR authoring pending | Pending |
| wpn-s5 | SLR | DMR | 3D asset pending | PBR authoring pending | Pending |
| wpn-s6 | SKS | DMR | 3D asset pending | PBR authoring pending | Pending |
| wpn-sg1 | S1897 | Shotgun | 3D asset pending | PBR authoring pending | Pending |
| wpn-sg2 | S12K | Shotgun | 3D asset pending | PBR authoring pending | Pending |
| wpn-sg3 | DBS | Shotgun | 3D asset pending | PBR authoring pending | Pending |
| wpn-sg4 | M1014 | Shotgun | 3D asset pending | PBR authoring pending | Pending |
| wpn-sg5 | S686 | Shotgun | 3D asset pending | PBR authoring pending | Pending |
| wpn-c4 | UMP45 | SMG | 3D asset pending | PBR authoring pending | Pending |
| wpn-c5 | Vector | SMG | 3D asset pending | PBR authoring pending | Pending |
| wpn-c6 | MP5 | SMG | 3D asset pending | PBR authoring pending | Pending |
| wpn-c7 | P90 | SMG/PDW | 3D asset pending | PBR authoring pending | Pending |
| wpn-c8 | PP-19 Bizon | SMG | 3D asset pending | PBR authoring pending | Pending |
| wpn-c9 | MP7 | SMG/PDW | 3D asset pending | PBR authoring pending | Pending |
| wpn-sp2 | DP-28 | LMG | 3D asset pending | PBR authoring pending | Pending |
| wpn-sp3 | M249 | LMG | 3D asset pending | PBR authoring pending | Pending |
| wpn-sp4 | MG3 | LMG | 3D asset pending | PBR authoring pending | Pending |

## Required final asset production checklist
- Original or explicitly licensed GLB/GLTF model; record creator, source URL, license, attribution and commercial-use permission.
- Distinct silhouette and correctly proportioned separate components; no generic mesh renamed 35 times.
- PBR base-color, normal, roughness and metalness maps; correct material separation for metal, polymer, rubber and wood.
- High-detail close inspection model plus optimized gameplay LODs and collision proxy.
- First-person/third-person hand socket alignment; separate magazine, bolt/slide, trigger and moving parts where animation requires them.
- Weapon-specific idle, equip, fire, reload, sprint-lower, switch and ADS animation hooks.
- Weapon-specific fire, tail, reload, dry-fire, equip, casing and impact audio IDs; spatial attenuation and indoor/outdoor treatment.
- Asset import validation, memory budget, mobile texture/mipmap settings and visual Preview review.

**Important:** The source now contains detailed visual design specifications for every firearm, but the final production 3D models, PBR texture assets, animations and individual audio recordings are not yet integrated. Do not mark any asset as complete until it exists in the repository, has its license recorded, and is visually verified in-game.


## Handling and audio-event integration contracts
All 35 firearms now have typed per-weapon handling data in `src/systems/gameplay/weaponHandlingProfiles.ts`: fire mode, ADS FOV target, abstract recoil/recovery, spread multipliers, equip duration, fire/reload animation event IDs, and fire/reload/dry-fire sound event IDs. These IDs are hooks only; actual animation clips and audio files are not present yet.