# SimPack Part 2: builder brief
Produced by Jack Orville Rose Jr

The owner's words: "ADD A PART 2 TO ALL SIMS WITH THE SAME AMOUNT OF CONTENT BUT NEW AND DIFFERENT". He picked "New places and stories: new maps, people, events and script". You build Part 2 of ONE sim. Read `GUIDE.md` first (engine, quality bar, rules, test harness), then this. Ignore CONTENT-paused.md.

## What Part 2 is
- A separate sim in `games/<id>2/` with its own `game.js` (`id: '<id>2'`). It is picked with a Part 2 button on the same front page entry. `games/index.js`, `main.js` and `core/` are done already: do not edit them.
- **Never edit Part 1** (`games/<id>/`). Reuse it by importing: `import { Stove } from '../<id>/stove.js'`. Copy a file into your folder only when you must change it inside. Shared physics, tools and hands are fine to reuse; that is what makes this possible. What the player sees and reads must be new.
- **Same amount of content, all new.** `/home/claude/wb/part1/<id>.md` lists everything in Part 1 with counts. Match every count (within 5%, never fewer in the headline ones named in your brief): modes, places, events, goals, upgrades and unlocks, collections, people, visits, stories, script lines. No item, name, line of text, place, person or event may be repeated from Part 1. A renamed or recoloured copy of a Part 1 thing does not count as new.
- **A new place you can see at a glance.** The first picture must not be mistakable for Part 1: new map or room, new light, new weather, new landmarks.
- At least two **new things to do** with your hands or your judgement that Part 1 does not have, and a new main danger or tension.
- A **story that carries through** the nights (people, notes, a mystery or a goal) with an ending. Part 1 and Part 2 can nod to each other once or twice.
- The same session length and modes as Part 1, saves, three stars or scores, controller, touch.
- Its own storage: any `store` key, `gameOpt` that holds progress, or `best` key must not collide with Part 1 (search the Part 1 code for `store.get`, `setGameOpt`).

## Writing
Plain, short, warm, a little funny, specific. No key names in text. No em dashes. No real brands, companies, people, lyrics, or copyrighted names. Invent every name. British or American spelling as in the Part 1 file. All people are adults unless there is a plain family reason.

## Work order (you have limited room, so be economical)
1. Skim Part 1's files to learn how it is built (`wc -c`, then read the parts you need; lines are long, use `cut -c` or read by ranges). Do not read everything.
2. Write the content first: data files (people, places, events, recipes, finds, script) in your folder, with real counts. Do not write a long plan document.
3. Build the new place and get the main mode playable from start to end. Look at pictures early.
4. `poster.jpg`: a 1920x1080 picture of the sim without HUD, 150 to 450 KB, the most beautiful true view in it (`--size 1920x1080`, `a.shot('x', {hud:false})`, then convert).
5. **First release** as soon as the main mode plays from start to end and most of the content is in: `/home/claude/tools/release <id>2 "what is in it"`. The publisher tests it and puts it on the owner's site. He wants to see progress, so release early, then again after each real step. Only release a state that works; keep working freely in your folder in between. Never touch git.
6. Fill in the rest of the content, then test: play the main mode to the end in the harness, each other mode at least past its start, save and load, one pad run, one touch run, and a run where the player does nothing. Fix what you find.
7. Final release.

## Rules for the machine
2 CPU cores and 7 GB shared by up to seven builders. Use `/home/claude/tools/shot` only (it waits its turn). Prefer `a.step` (fast, no drawing) and few pictures at 1280x720; join several checks in one script. Test scripts go in `/home/claude/tools/t_<id>2/`, pictures land in `/home/claude/shots/<id>2/`. Do not start servers or background jobs that stay running. Do not start other agents. Folder under 4 MB. Kill only processes you started, by id.

## counts.json
Put `games/<id>2/counts.json` in your folder: `{ "part1": {"recipes": 8, ...}, "part2": {"recipes": 8, ...}, "newThings": ["..."], "ending": "..." }`, counted by a script from your data files, not by hand. The owner's workbook will be made from your data, so keep content in plain exported data (arrays and objects), not buried in code.

## Report (under 200 words)
What the player does and where, the counts, what you tested and saw pass, and anything unfinished or not as good as you wanted. Be honest. No file lists.
