# Distant Table: Savage Worlds macros for Foundry VTT

*[Version française](README.fr.md)*

**Distant Table** is a set of macros for playing **Savage Worlds (SWADE)** on **Foundry VTT**: a dice palette for trait
rolls and any other roll, private messages between players, Bennies and handouts. Rolls and Bennies are shown as parchment
cards in the chat, in the language of each player (English or French).

The macros are developed with Foundry v14, on The Forge, with the
[SWADE system](https://gitlab.com/peginc/swade).

## Intent

These macros are deliberately **light on assistance and automation**. There is nothing wrong with
automating a game, but I noticed that my players became less creative with the rules, and ended up
knowing them less well, because they had become passive.

The macros aim to reproduce what happens around a real table: rolling the dice, working out the
modifiers by hand, receiving and spending Bennies, passing private notes to each other, showing each
other a card or a letter. The rest of
our way of playing Foundry follows the same idea:

- **Initiative** is handled by the system (dealing the cards).
- We only **move tokens**: we do not pick targets, and we do not let the system decide whether an attack
  hits, roll the damage or apply it.
- We use Foundry's built-in **ping** to point at a place on the screen.
- We use **SimpleFog** instead of Foundry's own fog of war and visibility management.

If you want the opposite, a table where the system does the counting for you, these macros are probably
not what you are looking for.

## What you need

| | |
|---|---|
| Foundry VTT | v13 or v14 |
| System | Savage Worlds Adventure Edition (SWADE) |
| [Macro Runner](https://foundryvtt.com/packages/macro-runner) | Runs `start-session` when the world starts (see [Installation](#installation)) |
| [Dice So Nice](https://foundryvtt.com/packages/dice-so-nice) | Optional: 3D dice, the special effect on a double 1, the Benny animation |

## Installation

1. In Foundry, as Game Master, create a **script** macro, paste this code in it and execute it. It downloads
   [`install-macros.js`](install-macros.js) from this repository and runs it; you can delete it afterwards.

   ```js
   const url = "https://raw.githubusercontent.com/BenjaminLupu/distant-table/main/install-macros.js";
   const response = await fetch(url, { cache: "no-store" });
   if (!response.ok) return ui.notifications.error(`Download failed: HTTP ${response.status}`);
   new Function(await response.text())();
   ```

   This code runs, with your rights of Game Master, whatever the repository contains when you execute it. If you
   prefer to read it first, or if the download fails, paste the content of
   [`install-macros.js`](install-macros.js) in the macro instead.
2. Refresh the page (F5).
3. Set up **Macro Runner** so that it runs the `start-session` macro at startup (Macro Runner
   settings, *Global Startup Macros*). The name must be exactly `start-session`.

The installer creates the macros, groups them in a **Distant Table** folder of the Macro Directory, gives them
their icons, and puts them in the hotbar of **every**
user of the world, connected or not:

| Slot | Macro | For |
|:---:|---|---|
| 1 | Roll the dice (dice palette) | Everybody |
| 2 | Spend a Benny | Everybody |
| 3 | Private message | Everybody |
| 4 | Handouts | Everybody |
| 5 | Give Bennies to players | Game Master only |
| | `start-session` (no slot) | Runs at startup |
| | `distant-table-updater` (no slot) | Game Master only |

<p align="center"><img src="screenshots/foundry-hotbar.png" alt="The hotbar after the installation: the dice palette, Spend a Benny, Private message, Handouts and, for the GM, Give Bennies." width="520"></p>

You can run `install-macros.js` again at any time to update the macros: it never renames a macro you
renamed. It also removes the trait roll macros that an earlier version installed. To remove everything, execute [`uninstall-macros.js`](uninstall-macros.js). Refresh the page
(F5) after each installation.

### Updating

Once the macros are installed, no more copy and paste: the `distant-table-updater` macro, in the Distant Table
folder (Game Master only), downloads the latest `install-macros.js` of this repository and runs it. If that
version is already installed, it says so and offers to install it again. A change pushed to GitHub is
seen within a minute.

It runs with the rights of the Game Master whatever the `main` branch of the repository contains. If you make
your own copy of the repository, change the name of the repository at the top of [`update-macros.js`](update-macros.js).

> **Tip.** The SWADE system posts its own chat message when a Benny is spent or given. To avoid a
> duplicate of the cards below, turn off the SWADE world setting that notifies Bennies in the chat
> (`notifyBennies`).

## The macros

> The screenshots use the French interface of Foundry; the cards and windows follow the language of each player.

### Roll the dice (dice palette)

The one window for every roll: choose how many dice of each size (d4, d6, d8, d10, d12), and
optionally the **Wild Die** (a d6).

- Every die is rolled on its own, with its own line and its own explosions (an exploded die shows
  `8💥 + 3 = 11`).
- **One die and the Wild Die** make a **trait roll**: the better one is kept.
- The Wild Die can only be added when there is **one** die. With several dice, one die without the
  Wild Die, or the Wild Die alone, the roll is a **free roll**: the dice are added up, the modifier is
  added once, and the target number is 0 by default (no result shown until you set one).

<p align="center"><img src="screenshots/dice-palette.png" alt="The dice palette" width="600"></p>

#### The trait roll card

<p align="center"><img src="screenshots/trait-roll.png" alt="A trait roll: the card as it appears, before the final roll" width="300"></p>

Under the total, the person who rolled (and the GM) can set a **Modifier** (−6 to +6) and a
**Target Number** (4 by default) with the − and + buttons, then click **Final roll**. The card then shows
the modified dice, **Success** or **Failure** (green or red), and one **raise** for each full 4 points
above the target number. The button becomes **Adjust**, to change the values again.

<p align="center"><img src="screenshots/roll-adjustments.png" alt="The card after Final roll: modified dice, result, raise, and the Adjust button" width="300"></p>

- A die never goes below 1, whatever the modifier (`5 − 6 → 1`).
- **Double 1**: if both dice show 1, the total is replaced by a 💀 (critical failure). The card cannot be
  adjusted, and Dice So Nice plays its *Dark* effect on the dice.

### Private message

Send a private message to another connected player (or to the GM). It arrives as a card with a **Reply**
button. The cursor goes straight to the text field, both when writing and when replying. The recipient,
and only the recipient, hears a short sound.

<p align="center"><img src="screenshots/get-private-message.png" alt="A private message received, with its Reply button" width="330"> <img src="screenshots/reply-private-message.png" alt="The window to reply" width="560"></p>

### Spend a Benny

One click spends a Benny of your assigned character (the GM spends the GM's own Bennies) with the SWADE
system: the Benny count, the Dice So Nice animation and the SWADE rules are all handled by the system.
A card tells everybody who spent one and **how many Bennies are left**, in bold when there is one left and
in red when there is none.

<p align="center"><img src="screenshots/spend-benny.png" alt="A Benny spent, with the number of Bennies left" width="300"></p>

If you **own several characters**, a small window asks which character spends the Benny (a character
with no Benny left is greyed out; your assigned character is chosen by default).

### Give Bennies to players (Game Master only)

A window with the avatars of the characters of the **connected players**. Click the characters who get a
Benny, click a player's name to choose all of their characters, or click **All**, then **Give**. Each
chosen character gets one Benny, and one chat card lists who got one.

<p align="center"><img src="screenshots/give-benny.png" alt="Give Bennies to players: the characters to pick, and the All tile" width="560"></p>

The characters offered are the ones a connected player **owns** (a player can own several). Give the
players the *Owner* permission on their characters in Foundry.

### Handouts

A playing card, a letter, a portrait, a map: something to show to the table, and that the players can then show
to each other. Nothing is written in the chat.

**Getting ready.** The installer creates a **Handouts** journal, seen by the GM only. Add one *image* page per
handout: the name of the page is its title, and the order of the pages is the order in the window, for the GM as for
the players. You can rename the journal. An image with a transparent background
(a cut-out card) stays cut out on screen.

**Broadcast.** Open the window and click a handout to pick it, or check several (the box appears under the mouse) to
show them at once, then:

- **Display** (or a double click) opens it on your screen only;
- pick connected players (or **All**), then **Broadcast** opens it for them and for you. A player can also
  broadcast to the GM.

<p align="center"><img src="screenshots/handouts-casting.png" alt="The handout window as a player sees it: their handouts on the left, the recipients on the right" width="600"></p>

The handout floats on screen, without a frame; under the mouse, the name and avatar of who broadcasts it appear
under it (the name of their character for a GM who has one). Each user moves it, enlarges or reduces it (**magnifiers**) and closes
it on their own screen. The buttons appear when the mouse is over it; on an image that is not being broadcast, one of
them reopens the window to broadcast it.

**One broadcaster at a time.** While somebody broadcasts an image, nobody else can broadcast it, the GM included (they
can stop that broadcast first). The window says who broadcasts it, and in a multiple selection the images taken this
way are left out. Whoever broadcasts it can add recipients from the window.

Several images on screen, NPCs included, stand **on one row**, halfway up the screen, in the order they were shown; a
single one is in the middle. They shrink if the width is not enough. An image that you have moved or resized stays
where it is.

**Focus.** Under the mouse, the target button gives the focus to a broadcast: it grows and comes to the front, and the
other broadcast images darken, for everyone who receives it. The GM can do it on any broadcast, a player on their own.
There is only one at a time; a second click removes the focus. The same button is in the window, on the thumbnails of
the broadcasts in progress.

In the window, a handout being broadcast has a badge, and the users who already see it are greyed out. Clicking
the badge stops that broadcast (the GM any of them, a player their own). A
broadcast **ends by itself** when no connected user has it on screen any more. It can also be stopped from the
image, or everything at once with **Stop all broadcasts** (the GM stops everything, a player their own).

**Collections.** A player keeps every handout that was broadcast to them: their window lists them, and they can
display them again or broadcast them in turn. They cannot add one themselves.

**Hand out** (GM only). This second tab manages the collections: pick a player, connected or not, or **All**,
then click a handout to give it without showing it, or to take it back. The player is told at once, or when they
next connect. A handout taken back closes on their screen and they no longer broadcast it. With **All**, a badge
such as *1/3* says that only some players have it.

<p align="center"><img src="screenshots/handouts-distributing.png" alt="The Hand out tab: All and the players, connected or not" width="460"></p>

**NPCs** (GM only). This third tab shows the non-player characters the table meets. Drag actors onto it from the Actors
directory: the list is kept, and a cross that appears over an NPC takes it off the list without touching the actor.
Click an NPC to pick it, or check several, then **Display** or **Broadcast** as with handouts. The portrait and the
name come from the actor: an NPC is shown as a **card**, taller than wide, with their name, as tall as a
handout. The portrait fills the card: it is cropped if needed, keeping the top.

The window of the GM opens again on the tab used last. The *Broadcast* and *NPCs* tabs show in brackets how many of
their images are being broadcast.

A broadcast NPC belongs to the **active scene**: it leaves the screen when you activate another one and comes back
with it, until you stop its broadcast (**Stop all broadcasts** also stops those of the other scenes). It does not
go into the players' collections, and they cannot broadcast it.

### `start-session`

Runs when the world starts. It draws the cards of the chat, wires the **Reply** button, displays the handouts
being broadcast, registers the Dice So Nice colors of the dice, and plays the sounds.

## Sounds (experimental)

Two short sounds are installed with the macros, in `worlds/<your world>/macro-sounds/`:

- a **coin** when a character gains a Benny, heard by everybody;
- a **whisper** when a private message arrives, heard by its recipient only.

Each sound has an on/off constant at the top of its block in [`start-session.js`](start-session.js)
(`LUCKY_COIN_SOUND`, `PRIVATE_MESSAGE_SOUND`).

## Dice So Nice

Two things are handled by the macros: the colors of each die size, and the *Dark* effect on a double 1.

## Languages

The cards and windows use the language of each player's Foundry: English (default) or French. The names of
the macros (the tooltips of the hotbar) are fixed when they are created, in the language of the GM who
installs them, as is the name of the handout journal. To add a language, see [`lang/README.md`](lang/README.md).

## Credits

These macros were written with the help of [Claude Code](https://claude.com/claude-code), Anthropic's
coding assistant, and tested by the author in Foundry.

## For developers

How it all works, and the choices behind it: see the **[developer guide](docs/DEVELOPERS.md)**.

`install-macros.js` and `uninstall-macros.js` are **generated**: do not edit them by hand.

| Folder or file | What it is |
|---|---|
| `custom-roll.js`, `private-message.js`, `spend-benny.js`, `show-image.js` (handouts), `give-bennies-to-players.js`, `start-session.js`, `update-macros.js` (update) | The macro sources |
| `build/build.py` | The build: the table of macros (slot, icon, GM only), the installer and uninstaller |
| `lang/` | The translations, one JSON file per language |
| `icons/`, `sounds/` | The icons (SVG) and the sounds, embedded in the installer |

After any change, run:

```bash
python build/build.py
```

then run `install-macros.js` in Foundry again and refresh the page. `python build/build.py --check` checks
that the generated files and the embedded icons are up to date. `python build/build.py --dump <folder>`
writes the compiled macros, which is useful for testing them outside Foundry.
