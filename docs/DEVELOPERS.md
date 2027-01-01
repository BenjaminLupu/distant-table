# Developer guide

*[Version française](DEVELOPERS.fr.md)* · *[Back to the README](../README.md)*

How the macros work, and why they are built this way. Read the [README](../README.md) first: it explains
what the macros do and the intent behind them (little automation, a table that stays active).

- [Overview](#overview)
- [The build](#the-build)
- [Translations](#translations)
- [Chat cards](#chat-cards)
- [Handouts](#handouts)
- [Design choices](#design-choices)
- [Testing](#testing)
- [Known limits](#known-limits)

## Overview

| File | Role |
|---|---|
| `custom-roll.js` | The dice palette: every roll (trait rolls and free rolls), posted as data |
| `private-message.js` | Private messages between players |
| `spend-benny.js` | Spends a Benny (a palette if the player owns several characters) |
| `show-image.js` | The handout window: broadcast, hand out |
| `give-bennies-to-players.js` | Game Master only: gives Bennies to characters |
| `start-session.js` | Runs at startup: draws the cards, wires the buttons, displays the handouts, Dice So Nice colors, sounds |
| `update-macros.js` | Game Master only: downloads the installer from GitHub and runs it |
| `install-macros.js`, `uninstall-macros.js` | **Generated**: install and remove everything in one click |
| `build/` | The build script and the templates of the two generated files |
| `lang/` | The translations |
| `icons/`, `sounds/` | The icons (SVG) and the sounds, embedded in the installer |

The macros are plain Foundry **script macros**: no module of our own, nothing to install on the server. A
Game Master pastes `install-macros.js` in a macro and runs it. Everything else lives in the world's
macros.

The main idea: **the macros that roll or post do not draw anything**. They store *what happened* in the
flags of a chat message, and `start-session.js` draws the card from those flags, on every client, every
time the message is rendered. That is what makes a card adjustable afterwards, and translatable in the
language of each reader (see [Chat cards](#chat-cards)).

## The build

`python build/build.py` generates `install-macros.js` and `uninstall-macros.js`. **Never edit them by
hand**: edit the sources, the `MACROS` table, or the templates in `build/*.template.js`, then run the build.

**Why a build at all?** A Foundry macro is one self-contained script stored in the world: it cannot import
another file or read the local disk. So the installer has to *contain* the code of every macro, their
icons and their sounds, as strings. Doing this by hand was error-prone, hence the script.

### The `MACROS` table

One entry per installed macro (`build/build.py`):

- `key`: technical identifier, stored in `flags.world.macroKey`. It is how the installer finds a macro again
  on the next run. Renaming a key orphans the macro already in a world.
- `name`: the default display name (a translation key, or a fixed string). It is only applied when the macro
  is **created**: the installer never renames an existing macro, so a name you changed by hand is kept.
- `slot`: the hotbar slot, or none.
- `source`, `icon`, `refresh` (the page must be refreshed after an update), and `gm_only`.

`gm_only` macros get the default ownership *None* (players cannot even see them), and their hotbar slot, if
they have one, is given to the Game Masters only. The uninstaller clears such a slot only for the Game Masters, so that it never touches the
hotbars of the players.

### What the installer does

First, it deletes the macros that earlier versions installed (`OBSOLETE_MACRO_KEYS` in `build.py`) and
empties their hotbar slots. It also removes our macros that have a slot from the slots 1 to 9 before assigning
them again, so that a macro that has moved does not appear twice; anything else a user put there is left alone,
including our macros without a slot.

Then, for every macro: create or update the Macro document, write its icon as a real `.svg` file with
`FilePicker.upload`, and assign the hotbar slot to **every** user of the world, connected or not (a GM may
modify any user). Two details come from constraints of Foundry:

- **Icons must be files.** A document's `img` needs a path with a valid extension: a base64 data URI is
  rejected. The file name contains a hash of the SVG, so an unchanged icon is reused, not uploaded again
  (Foundry offers no way to delete old ones from a script).
- **Sounds** are embedded in base64 and written the same way in `worlds/<world>/macro-sounds/` (list in
  `SOUNDS` of `build.py`). An existing file is reused, never replaced.

The macros are filed in the **Distant Table** macro folder (the name of the collection), found by its flag
`world.distantTable`: it can be renamed. A macro already filed elsewhere stays there. The uninstaller only
deletes the folder if it is empty.

Last, it creates the **handout journal** if no journal has the flag `world.imageLibrary` (default ownership
*None*). A journal that already has the default name is adopted. The uninstaller never deletes it: it holds the
work of the Game Master.

### The update

`update-macros.js` downloads `install-macros.js` and runs it (the repository and the branch are at the top of the
file). GitHub keeps the address of a branch in cache for 5 minutes: the macro first asks the API for the last commit
(cached 1 minute, 60 requests per hour without an account), then downloads the file of that commit. Without an answer,
it takes the one of the branch. The **version** is the generation date written at the top of the file. The installer stores it, with
the list of its macros, in the flag `world.installed` of the Distant Table folder. It removes that flag when it
starts and only writes it at the end, if every file was uploaded: a failed installation is therefore done again.
The update is only "already up to date" if the version is the same **and** every macro of the list exists; it then
offers to install again.

The versions are compared for equality, not order: if you installed by hand a build that is not pushed yet, the
update brings back the version of GitHub.

### Checks

`python build/build.py --check` exits with an error if a generated file is out of date, or if an icon
embedded in a source is not identical to `icons/*.svg`. The icons are also embedded *in* some sources
(`custom-roll.js`, `start-session.js`, `give-bennies-to-players.js`, `show-image.js`), because a macro cannot read `icons/`;
the check catches an icon that was swapped in one place only.

The generated files start with `Generated on dd/mm/yyyy hh:mm:ss`. That is the time of the last real
change: an up-to-date file is never rewritten, so a run that changes nothing leaves no diff.

`python build/build.py --dump <folder>` writes each macro as it is installed (with its translations). It is
useful for testing a macro outside Foundry.

## Translations

Texts live in `lang/<code>.json`: a flat object, `"key": "text"`, the format of Foundry's own `lang` files.
`en.json` is the reference and the fallback. `{name}` is replaced by a value, and plurals use `key.one` and
`key.other` (picked with `Intl.PluralRules`, from the value `n`). See [`lang/README.md`](../lang/README.md)
to add a language.

**How the texts reach a macro.** The sources call `t("card.success", { … })` with the key written **in
full, as a string literal**. The build looks for those calls, and puts at the top of each compiled macro
only the texts that macro uses, plus the `t()` function. So the macros depend on nothing else, and there is
no file to install in Foundry. The price: **the sources do not run on their own** (`t` only exists after the
build), which is why `--dump` exists.

**Which language.** `game.i18n.lang` of each client, then its base language (`fr-CA` gives `fr`), then
English. A key that cannot be found is shown as is. The cards, the titles of the private messages and the
**Reply** button are redrawn at display time, in the language of the reader. What is fixed when it is
created stays in the language of its author: the fallback text of a message, the HTML of a private message
that was sent, and the **names of the macros**.

That last point is a known limit: the tooltips of the hotbar are the names of the Macro documents, which
Foundry does not translate. They are set at creation and never renamed, so macros installed in French keep
their French names. Renaming them on reinstall, or rewriting the tooltips when the hotbar is drawn (fragile,
it depends on the HTML of Foundry v14), were considered and dropped.

The build checks every run: an unknown or non-literal key, or a `{value}` that differs from English, is an
**error**; an untranslated text or an unused key is a warning.

## Chat cards

Foundry's HTML sanitizer strips what a message could use to run code: no inline `<svg>`, no `<style>`, no
scripts, no event handlers. So:

- the icons are base64 data URIs in a plain `<img>`;
- the buttons and the hover effects are wired **in JavaScript**, by the `renderChatMessageHTML` hook of
  `start-session.js`, after the card is drawn.

### Data, not HTML

The macros post a message whose content is only a plain-text fallback (shown if `start-session.js` is not
running). The roll itself is in the flags:

| Flag (`flags.world.…`) | Posted by | Content |
|---|---|---|
| `traitRoll` | palette (Wild Die + one die) | `dice` (`type`, `faces`, `results`: first roll then explosions), `modifier`, `difficulty`, `final` |
| `freeRoll` | palette (any other roll) | same, without the trait/wild logic |
| `bennyCard` | `spend-benny.js` | `name`, `avatar`, `remaining` |
| `bennyGiveCard` | `give-bennies-to-players.js` | `name`, `recipients` (`name`, `avatar`) |
| `whisperReply` | `private-message.js` and the **Reply** button | `replyTo`: the id of the sender |

`start-session.js` draws each card from its flag. Storing data has three consequences: a card can be
**adjusted after the roll** (change the flags, Foundry re-renders the message on every client), it is drawn
in **the language of each reader**, and a card is never out of sync with its numbers.

### The roll card

- **Before "Final roll"** (`final` false): the raw roll: the dice, the best die as the total, no modifier,
  no result. The **−** and **+** buttons only change values kept in memory on the client of the person
  setting them (`pendingSettings`): nothing is sent to the others yet.
- **"Final roll"** writes `modifier`, `difficulty` and `final: true` with `message.update`. The card is then
  redrawn everywhere, with the modifier on **each** die of a trait roll (the best one is the total), the
  result, the raises, and the colors. The button becomes **Adjust**.
- **Only the author and the GM** can adjust a card.
- **A die never goes below 1**, whatever the modifier: `max(1, sum + modifier)`. When the floor applies,
  the line reads `5 − 6 → 1` (an arrow: `= 1` would be wrong arithmetic).
- **Double 1**: if both first results are 1, the card is a raw roll with a 💀, forever: no modifier, no
  difficulty, no button, no result, even for an old card that had already been made final.
- The **free roll** adds every die, applies the modifier once, and has no raises. The difficulty is 0 by
  default, which means "no difficulty": no result is shown.

### Showing the card again in the notifications

With the chat sidebar collapsed, Foundry shows the card of a new message for about 5 seconds, then hides
it. When someone applies **Final roll** or **Adjust**, each client compares the applied values with the last
ones it drew (`appliedSeen`, a signature `modifier|difficulty|final`). If they changed (never at the first
render of a message, and never when the card is redrawn with the same values: no loop), then:

- if a **visible** card of that message is already in `#chat-notifications`, it is **redrawn in place**;
- otherwise `ui.chat.notify(message, { newMessage: true })` shows it again.

Two facts, established by reading `ui.chat.notify` and the page in the console, explain the code: a card
that has expired **stays in the page with `display: none`** (so test the visibility, not the presence), and
calling `notify` while a card is still visible would stack a second one.

## Handouts

In the code, the handouts keep their first name, images: `show-image.js`, `game.showImages`, the `show.*` keys.
`show-image.js` is only the window. Everything else is in the `SHOWN IMAGES` block of `start-session.js`: what
is on screen, and the functions of `game.showImages` that the window calls.

### Flags, no socket

Everything is written in the flags of the users (`flags.world.…`), and every client redraws itself on the
`updateUser` hook:

| Flag | On the user | Content |
|---|---|---|
| `shownImages` | who broadcasts | `id`, `src`, `title`, `recipients`, `at` |
| `imageCollection` | a player | `src`, `title`: what they keep |
| `closedShows` | everybody | the `id` of the broadcasts they closed |
| `npcList` | the GM | the ids of the actors in their *NPCs* tab |
| `imageFocus` | who broadcasts | `key`, `ids`, `seq`: their last choice of focus |
| `showImagesTab` | the GM | the tab used last |
| `newHandouts` | a player | `id`, `src`, `title`: given by the GM, not announced yet |

A broadcast **NPC** adds two fields to `shownImages`: `actor` (the actor's id) and `scene`. It only counts while
that scene is the active one (`inScene`), and `updateScene` redraws on the change. What is on screen is identified
by a **key** (`keyOf`): the actor for an NPC, the image path for a handout. Two NPCs with the same portrait stay
distinct, and taking a handout back from a collection leaves an NPC with the same image alone. An NPC does not go
into the collections, and only the GM has the button to broadcast it again.

The **focus** follows the same rule: everyone writes their last choice on themselves, and the highest `seq` wins
(`focusedKey`), hence one focus at a time. It only holds while one of the broadcasts it was given to (`ids`) is still
on screen: an image broadcast again later comes back without it.

**One broadcaster** per image (`sharedBy`): the window disables the broadcast and `show` refuses it. The rule is
checked by the client that broadcasts, as there is no server: two broadcasts started at the same instant would both
go through.

A player can only write on themselves, the GM on everybody. Several rules come from that:

- **End of a broadcast.** A broadcast that was closed at least once, and that no connected user has on screen
  any more, is erased by whoever broadcast it, or by a GM if they are gone. Being disconnected, or F5, ends
  nothing by itself.
- **Taking a handout back.** The player is first removed from the recipients, then from their collection: the
  other way round, their client would put it back.
- **Telling.** `newHandouts` stays as long as the player has not come: they are told when they next connect,
  then the list is emptied.

### Choices

- **A display of our own**, not Foundry's image window: no frame, so a cut-out image stays cut out, and each
  user moves and sizes it. It appears at 32% of the height of the screen; an NPC card (a 5/7 portrait, cropped) has the same height, its border and name included.
- **One row**, worked out by each client (`layout`) from what it has on screen, in the order of the broadcasts.
  Nothing is shared: an image that was moved or zoomed (`moved`) leaves the row on that screen only.
- **Magnifier buttons**, not the mouse wheel: the wheel did not zoom the scene, but it had to be aimed at the
  image, which is hard when the image is cut out.
- **Double click.** It is followed by hand, since the first click redraws the column. In *Hand out*, a single
  click waits 0.4 s before changing the collection.
- **Order.** The order of the journal pages, for everybody. A player cannot open the journal, but their client
  receives it: the window reads the rank of the pages there. An image that is not in it any more goes last.
- **Names.** A player goes by their own name; a GM by the name of their character, if they have one.

## Design choices

### Bennies belong to the SWADE system

`spend-benny.js` and `give-bennies-to-players.js` call the system's own methods (`User#spendBenny`,
`Actor#spendBenny`, `Actor#getBenny`), read in the system's source code. The count, the Dice So Nice
animation, the hooks (`swadeSpendBenny`, `swadeGetBenny`) and the *hard choices* rule then work as in the
system, and stay right if the system changes. The macros only add the **card**.

The system also posts its own message when the world setting `notifyBennies` is on. A macro can neither
remove nor replace it, so the table turns that setting off by hand. The installer does not do it on its
own: that setting belongs to the Game Master.

**Which characters.** A player spends the Bennies of their assigned character; the GM spends the GM's own.
A player who owns **several** characters gets a small palette. The GM's list of characters to give Bennies
to is made of the ones a connected player **owns explicitly** (never through the default ownership). A
character is listed once, so it never gets two Bennies.

### The double 1 is triggered by the code

The *Dark* effect used to be a Dice So Nice rule (`total == 1`). It also fired on the **Benny die** (`1dB`
in the SWADE system: a die with **2 faces**, so a 1 half of the time) and on any free roll that totals 1,
and Dice So Nice cannot exclude a kind of die from a rule (conditions combine only with "or"). Now the
macros put `options.sfx = { specialEffect: "PlayAnimationDark" }` on both dice of a roll whose total is 1,
just before `showForRoll`. It is a documented Dice So Nice feature, and the effect plays whatever the
players' own settings are.

### The palette

It is the only way to roll. An earlier version also had one macro per trait die (d4 to d12, each with the
Wild Die); players mixed up the two, especially for a roll without the Wild Die, so those macros were
removed. The Wild Die is not selected by default, for the same reason.

The formula has **one term per die** (`1d6x + 1d6x`, not `2d6x`), so every die has its own line and its own
explosions. The Wild Die is only allowed with **one** other die (or alone), since SWADE has no trait roll
with several dice. The window enforces it: with two dice or more, the Wild Die is greyed out. With the Wild
Die on, clicking a die *replaces* the die.

### Game Master only

`give-bennies-to-players.js` is installed for everybody, but with the ownership *None* for the players, and
in the hotbar of the Game Masters only. It also refuses to run for a player.

### Sounds

Each client decides for itself, from a Foundry event:

- the **coin** plays on the SWADE hook `swadeGetBenny`, on the client that gives the Benny, and is **pushed**
  to the others (`AudioHelper.play(…, true)`). Bennies given one after the other (a distribution) play it
  once (2 s cooldown);
- the **whisper** plays on `createChatMessage`, **locally**, on the client of the recipient only. Nothing is
  pushed, so nobody else hears it. The `sound` field of a chat message was not used: in v14, `_onCreate` does
  not play it.

The path of a sound is the one `FilePicker.browse` lists (on a hosting service, it may differ from the plain
path), otherwise the plain path. Each sound has an on/off constant at the top of its block in
`start-session.js`, and a line in `SOUNDS` in `build.py` to stop uploading it. A script cannot delete an
uploaded file: remove it by hand.

### Running at startup

`start-session.js` is run by the **Macro Runner** module, which looks the macro up by its **exact name**:
`start-session`. An earlier version renamed the macro at every install, which broke the launch (the **Reply**
button did nothing). Hence the rules that the default name is `start-session`, and that the installer never
renames. The hooks are protected by guards (`game._whisperReplyHooked`, `game._traitRollCardHooked`, …),
so a reinstall takes effect at the **next page load**: refresh (F5). `console.log(game._whisperReplyHooked)`
must print `true`.

### Focus

Foundry can give the focus to a button while a dialog is rendered. The windows for writing a private message
and for replying therefore call `focus()` on the text field after `await dialog.render()`, on top of the
`autofocus` attribute.

## Testing

**Forcing the dice**, in the Foundry console, to get a double 1 without waiting for it:

```js
window._randomOrigine ??= CONFIG.Dice.randomUniform;
CONFIG.Dice.randomUniform = () => 0.999;   // every die shows 1
// to restore: CONFIG.Dice.randomUniform = window._randomOrigine;  (or F5)
```

Do not use `0.001`: Foundry computes `1 − random`, so it gives the **maximum**, and the exploding dice loop
until Foundry stops them (*Maximum recursion depth for exploding dice roll exceeded*).

**Uncertain APIs.** When a Foundry API is unclear, read it in the console, for example
`foundry.audio.AudioHelper.play.toString()`, instead of guessing. The signatures of `AudioHelper.play` and
`ui.chat.notify`, and the `_onCreate` of a chat message, were settled that way.

## Known limits

What a mock cannot prove, and was not checked in a real Foundry:

- **Sounds**: the real playback, the push of the coin to the other players, and the paths on The Forge.
- **Double 1**: the *Dark* effect on the screen of the **other** players (it worked in the author's console).
- **Cards**: that a **player** is allowed to `message.update` their own message. If Foundry refuses, the
  player gets a warning ("This card cannot be modified.").
- **Notifications**: the automatic reappearance is only simulated; part of the flicker on a click may come
  from Foundry's own redraw.
- **Give Bennies**: whether a `DialogV2` button callback that returns `false` keeps the window open (used when
  nothing is selected). The palette of **Spend a Benny** avoids the question by disabling its button.
- **Upgrade**: the removal of the old trait roll macros and the move of the hotbar slots.
- **Free roll**: it has no floor: with a negative modifier, the total can be negative.
- **Names**: the tooltips of the hotbar are not translated (see [Translations](#translations)).
- **Secrets**: the flags can be read by every client. A player who has a handout can tell, from the badge and
  the greyed names, that it is being broadcast to others.
- **Handouts**: trying them takes a second connected account. The notification of a player who was away was
  only simulated on a mock.
- **API**: the SWADE API was read on the `develop` branch of the system (`SwadeActor.ts`, `SwadeUser.ts`);
  a different version may differ.
- **Icon**: the icon of *Give Bennies to players* is `icons/gives-bennies-to-players.svg` (with an extra "s"
  in the file name), used as is in the `MACROS` table.
