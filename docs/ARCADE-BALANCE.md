# VOID combat balance

The repeating cycle is three assaults followed by one boss-only encounter. Assaults start with 4 enemies, then add 2 each time (4, 6, 8, 10...). Active populations cap at 40 for phone performance; health, speed and pressure continue scaling.

Base shots deal 12 damage at 4.17 shots/second: 50 theoretical DPS before missed shots or overdrive. Early minions have 20/24/28 HP, needing 2/2/3 hits. The first boss has 3,500 HP, a theoretical 70-second fight without upgrades. Later boss health follows 3500 × (1 + 0.55n + 0.12n²), where n is the completed boss count. This avoids runaway exponential health while preserving escalation.

Power adds 6 damage per rank; rapid fire adds 20% rate per rank, capped at five. Critical adds 10% triple-damage chance per rank. Spread, homing, piercing, ricochet and blasts improve hit coverage, with per-projectile hit tracking preventing repeated damage to the same target. Stasis slows movement without stopping bosses. Turrets add separate firing points.

Each stage grants exactly two distinct shop offers. Prices grow 35% of base per purchased rank, rounded to 25 points. Buying reduces net score and may create debt; skipping is free. Repairs restore rank-count lives up to hull capacity; hull caps at six lives. Shield duration starts at ten seconds, gains two per rank, and caps at rank V. Life siphon requires kills and cannot heal beyond capacity. Blood surge and bounty remain available after permanent upgrades cap, preserving two offers.

Enemy projectile speed caps at 300, boss shots at 330, and boss firing acceleration at 2×. Damage grants 2.2 seconds of invulnerability and clears hostile shots; every stage starts with at least two seconds of protection. Warnings precede beam and charge attacks.

These figures are verified with simulation assertions. They still need human playtesting for subjective difficulty and long-run build diversity.

Automatic ten-kill overdrive has been removed. The ship keeps its single base shot until a purchased Splitfang or Blood surge upgrade explicitly changes its weapons.

Minion counts are finite budgets for the entire level, not each entry group. Missed enemies leave permanently, award no score, and never recycle. Bosses one through five are solo; boss six introduces two finite escorts, then two more every two boss encounters, capped at eight.
