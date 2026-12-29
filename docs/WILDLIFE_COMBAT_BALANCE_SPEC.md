# COX'S LAND — Wildlife Combat Balance & Species Abilities

**Added:** 2026-12-29  
**Branch:** `feature/environment-first-22-2026-12-29`  
**Purpose:** Record the user's requested species-specific combat balance and abilities.

## Core balance rule

Reference hit counts below mean clean body hits from a reference assault rifle. They are tuning targets, not universal health values. Actual damage must be scaled by the weapon's damage, range, armor/penetration rules and hit location. Do not make every animal share the same HP or movement profile.

| Animal | Reference rifle hits | Hit difficulty | Core gameplay |
|---|---:|---|---|
| Striped hyena | 18–24 | High | Toughest animal; aggressive scavenger; pack pressure |
| Adult elephant | 3–4 | Low | Low durability by request, but dangerous defensive charge |
| Medium elephant | 3–4 | Medium-low | Follows herd; alarm and retreat |
| Elephant calf | 2–3 | Low | Stays near adults; hides behind adult |
| Deer | 1–2 | Extreme | Very fast, zigzag evasions; dies quickly once hit |
| Horse | 10–14 | Very high | Difficult to hit and kill; startle and herd flight |
| Parrot | 4–6 | Extreme | Small flying target; rapid turns and canopy cover |
| Shalik | 3–5 | Very high | Ground pecking, flock scatter and short flight |
| Crow | 4–6 | Very high | Alarm caw warns flock; fast takeoff |
| Kite | 5–7 | Extreme | Soars at altitude, circles and dives away |
| Elai moyna | 3–5 | Very high | Flock scatter, perch and hide |
| Monkey | 3–5 | High | Climbs and leaps through canopy |
| Fox | 2–3 | Medium-high | Cautious, quick dash and burrow/cover hiding |
| Bear | 10–14 | Medium | Defensive, warning posture and charge if cornered |
| Tiger / tigress | 10–14 | High | Stealth stalk, cover ambush and readable pounce |

## Hyena signature mechanic

1. A real enemy elimination must create a remains record through the existing death/remains pipeline.
2. Unburied remains produce a scent/attraction signal. Hyenas investigate and scavenge.
3. Proper burial suppresses ordinary scent attraction.
4. Hyenas must not automatically attack from nowhere. Give a warning growl/posture, then chase and attack if the player approaches, attacks or blocks them.
5. Hyenas use pack coordination/flanking but bounded damage, cooldowns and escape opportunities.
6. Hyenas should be the hardest wildlife animal to kill (18–24 clean reference-rifle hits).
7. Do not make hyenas flee from the player after they have entered an aggressive/scavenging encounter. Preserve fair warning and counterplay.

**Existing-code warning:** `survivalTools.ts` currently contains abstract remains, shovel burial and a night hyena loop. That loop currently flees from nearby living players and only investigates/scavenges remains; it does not yet implement the aggressive chase/attack behavior above. The new combat profile does not by itself connect hit damage, AI, animation or player health.

## Additional species abilities

- Deer: herd alert, zigzag flee, burst sprint, abrupt direction changes and cover seeking.
- Horses: startle response, herd flight, sprint/evasion; bonding/mounting only after calming and trust.
- Elephants: herd protection, trunk/ear warning display, calf shielding and defensive charge with wind-up.
- Birds: flock burst takeoff, species-specific flight, rapid turns, altitude variation, perching and canopy cover. Crows warn nearby birds.
- Monkeys: tree climbing, branch leaping, alarm calls and group retreat.
- Foxes: sniff/forage, quick dash and hide.
- Bears: forage, warning posture, defensive charge only when cornered; adapted to mountain/snow habitat.
- Tigers: stealth stalking, cover ambush, warning snarl and short explosive pounce; rare territorial encounters.

## Code added

- `src/systems/gameplay/animalCombatProfiles.ts`: typed species-specific reference hit counts, hit difficulty, aggression and ability contracts.
- `tests/animal-combat-profiles.test.ts`: validates coverage and key balance constraints.

## Implementation boundary

The new file is a balance/configuration foundation only. It is not yet wired into the live animal entity, weapon ballistics, damage resolution, animal AI, animation, audio or player-health pipeline. The existing generic bird visuals are not full species-specific birds. Fish and crab systems remain separate future work. Do not claim the new combat behavior is playable until those integrations and in-game tests are complete.

## Next implementation order

1. Connect animal hit/damage handling to `animalCombatProfiles.ts` and the existing weapon damage resolver.
2. Extend the existing `survivalTools.ts` remains/burial/hyena loop (do not create a duplicate manager) with scent tracking, warning, aggressive chase and attack events; connect attack events to the real player health system.
3. Implement species-specific movement/evasion and flock/herd/cover behaviors.
4. Add animation/audio cues and habitat-aware spawning.
5. Test reference weapon hit counts, burial suppression, hyena attack cooldown/counterplay, and mobile performance in actual gameplay.
