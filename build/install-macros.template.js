/* Generated on __GENERATED_AT__
   GENERATED FILE: do not edit. Edit build/install-macros.template.js (or the macro
   sources / the MACROS table in build/build.py), then run: python build/build.py

   Install macro: creates (or updates, if it already exists) each of the
   macros listed in the MACROS table of build/build.py as a
   Foundry Macro document, assigns it its SVG icon (from the icons/ folder) if
   it has one, then assigns it to the same hotbar slot for EVERY user in the
   world (whether currently connected or not) if a slot is defined, with
   "OBSERVER" permission (can view/execute, cannot modify or delete) so that
   every player can use them, not just the installing GM.

   The trait-roll-* macros have been removed (the custom-roll palette makes
   every roll): the ones that an earlier version installed are deleted and
   their hotbar slots emptied (see OBSOLETE_MACRO_KEYS below). So are the
   slots that our macros used before they were moved.

   start-session has neither a hotbar slot nor an icon (slot/icon are null in
   MACROS below): it's a session-startup script (whisper hooks, die
   colorsets), not a macro players click on. Since its hooks are protected by
   a guard flag (game._whisperReplyHooked) that prevents double-registration,
   reinstalling it only takes effect on the NEXT session load: the Foundry
   window must be refreshed afterward for the updated code to take effect.

   The display name (and therefore the hotbar tooltip text, which comes from
   the Macro document's "name" field) is kept separate from the technical
   identifier used to find/update the macro from one run to the next: that
   identifier is stored in flags.world.macroKey rather than in "name", so the
   display name can be freely customized without breaking "does this macro
   already exist" detection. For the same reason the name in MACROS is only a
   default: it is applied when the macro is created, and an existing macro is
   never renamed on reinstall (only its code and permissions are refreshed), so
   a customized name (e.g. the one Macro Runner uses to launch start-session at
   startup) survives updates.

   Each macro's code and each icon's SVG are embedded directly in this file (a
   Foundry macro script runs inside the browser, with no access to the local
   filesystem: it cannot read custom-roll.js or icons/custom-roll.svg from
   disk).

   Hotbar slots: custom-roll in 1, spend-benny in 2, private-message in 3,
   give-bennies-to-players in 5 (Game Masters only: the players do not even
   see that macro), show-image in 4, start-session and update-macros with no slot.

   Icons: the SVG file given for each macro in the MACROS table, none for
   start-session and update-macros.

   The installer also creates the handout journal (the images to show), if there is none, and
   groups the macros in a "Distant Table" folder of the Macro Directory (Distant Table is the name
   of this collection of macros). When everything is installed, it records on that folder its
   version (its generation date) and its macros: update-macros (Game Masters only), which
   downloads this file from GitHub and runs it, reads them to know whether it is up to date.

   Macro (hotbar) icon assignment technique: see Tests/test-svg-icon.js. A
   Foundry document's "img" field requires a file path with a valid extension
   (a base64 data URI is rejected): so we actually write a real .svg file via
   FilePicker.upload, then point "img" at that file. The file name is derived
   from the technical identifier plus a deterministic hash of the SVG content
   (stable as long as the icon doesn't change, unique otherwise), and an
   already-existing file is reused rather than uploading a new one each time
   (Foundry offers no scriptable way to delete old ones).

   FilePicker is referenced via foundry.applications.apps.FilePicker.implementation
   rather than the global "FilePicker" (deprecated since Foundry v13, to be removed in v15).

   NOTE: conversely, the die icons displayed INSIDE the chat message posted by
   custom-roll (not the macro's own icon) use a base64 data
   URI embedded directly in an <img> tag, since an inline <svg> there gets
   stripped by the HTML sanitizer Foundry applies to chat message content.

   Sounds: the files listed in SOUNDS of build/build.py (folder sounds/) are embedded below in
   base64 and written as real files in worlds/<world>/macro-sounds/ (same technique as the icons,
   an existing file with the same name is reused), so that start-session.js can play them.

   Creating "script"-type macros requires being the Gamemaster (or having
   enabled the "Allow Players to Create Script Macros" setting). */

__I18N__

// Deterministic (non-random) hash of a string, used to derive a stable, unique
// file name from the SVG's content.
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (Math.imul(hash, 31) + str.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

(async () => {
  // Foundry v13: the global "FilePicker" is deprecated in favor of this namespaced path.
  const FilePickerImpl = foundry.applications.apps.FilePicker.implementation;

  const MACROS = [
__MACROS__
  ];

  // Macros that earlier versions installed and that no longer exist
  const OBSOLETE_MACRO_KEYS = [
__OBSOLETE_MACRO_KEYS__
  ];
  // Hotbar slots that earlier versions gave to our macros: what is still there is removed before
  // the slots are assigned again, so that a macro that has moved does not appear twice. Anything
  // else a user put in these slots is left alone.
  const PREVIOUS_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const macroKeyOf = macro => macro.getFlag("world", "macroKey");
  const obsoleteMacros = game.macros.filter(m => OBSOLETE_MACRO_KEYS.includes(macroKeyOf(m)));
  const obsoleteIds = new Set(obsoleteMacros.map(m => m.id));
  // Only the macros that have a slot: one without a slot stays where a user has dragged it
  const currentKeys = MACROS.filter(({ slot }) => slot != null).map(({ macroKey }) => macroKey);
  const currentIds = new Set(game.macros.filter(m => currentKeys.includes(macroKeyOf(m))).map(m => m.id));
  for (const user of game.users) {
    const kept = Object.fromEntries(Object.entries(user.hotbar).filter(([slot, id]) =>
      !obsoleteIds.has(id) && !(currentIds.has(id) && PREVIOUS_SLOTS.includes(Number(slot)))));
    if (Object.keys(kept).length !== Object.keys(user.hotbar).length) {
      await user.update({ hotbar: kept }, { recursive: false });
    }
  }
  for (const macro of obsoleteMacros) {
    console.log(`Custom | Obsolete macro "${macro.name}" deleted`);
    await macro.delete();
  }

  // The journal where the Game Master puts the images to show (show-image.js), one image page per
  // image. It is found by its flag, so it can be renamed; it is never deleted, not even by
  // uninstall-macros.js. Nobody else can see it (default ownership "none").
  if (!game.journal.find(journal => journal.getFlag("world", "imageLibrary"))) {
    const name = t("show.journal_name");
    const existing = game.journal.getName(name);
    if (existing) {
      await existing.setFlag("world", "imageLibrary", true);
    } else {
      await JournalEntry.create({ name, ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE }, flags: { world: { imageLibrary: true } } });
    }
  }

  // Our macros are grouped in this folder of the Macro Directory. It is found by its flag, so it
  // can be renamed; a folder that already has the name is adopted.
  const FOLDER_NAME = "Distant Table";
  const macroFolders = game.folders.filter(f => f.type === "Macro");
  let folder = macroFolders.find(f => f.getFlag("world", "distantTable"));
  if (!folder) {
    folder = macroFolders.find(f => f.name === FOLDER_NAME);
    if (folder) await folder.setFlag("world", "distantTable", true);
    else folder = await Folder.create({ name: FOLDER_NAME, type: "Macro", flags: { world: { distantTable: true } } });
  }
  // The version installed, read by update-macros.js. It is only written back at the end, so that an
  // installation that failed is done again.
  const VERSION = "__GENERATED_AT__";
  await folder.unsetFlag("world", "installed");
  let complete = true;

  // Dedicated folder inside the world's data, created if it doesn't already exist
  const targetDir = `worlds/${game.world.id}/macro-icons`;
  try {
    await FilePickerImpl.createDirectory("data", targetDir);
  } catch (_e) {
    // Folder already exists: nothing to do
  }

  // List existing files once, to avoid re-uploading an icon that was already written
  // during a previous run.
  const existingFiles = new Set((await FilePickerImpl.browse("data", targetDir).catch(() => null))?.files ?? []);

  // Sounds: written once as real files in the world's data (a script cannot delete them afterwards)
  const SOUNDS = [
__SOUNDS__
  ];
  if (SOUNDS.length) {
    const soundsDir = `worlds/${game.world.id}/macro-sounds`;
    try {
      await FilePickerImpl.createDirectory("data", soundsDir);
    } catch (_e) {
      // Folder already exists: nothing to do
    }
    const existingSounds = new Set((await FilePickerImpl.browse("data", soundsDir).catch(() => null))?.files ?? []);
    for (const { name, base64 } of SOUNDS) {
      if ([...existingSounds].some(path => path.endsWith(`/${name}`))) continue;
      const bytes = Uint8Array.from(atob(base64), character => character.charCodeAt(0));
      const response = await FilePickerImpl.upload("data", soundsDir, new File([bytes], name, { type: "audio/mpeg" }), {});
      if (!response?.path) {
        complete = false;
        console.warn(`Custom | Failed to upload the sound "${name}" (insufficient permissions?).`);
      }
    }
  }

  let needsRefresh = false;

  for (const { name, macroKey, slot, command, icon, requiresRefresh, gmOnly } of MACROS) {
    // ownership.default set to OBSERVER: gives every player the right to view/execute the
    // macro, without granting the right to modify or delete it (reserved to OWNER). A macro that is
    // only for the Game Master (gmOnly) gets NONE: the players cannot even see it.
    const ownership = {
      default: gmOnly ? CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE : CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER
    };

    // Looked up by technical identifier (flags.world.macroKey), not by "name" (the display
    // name, freely customizable and therefore not a reliable lookup key).
    let macro = game.macros.find(m => m.getFlag("world", "macroKey") === macroKey);
    if (macro) {
      // A macro the user has filed in another folder stays there
      await macro.update({ command, ownership, ...(macro.folder ? {} : { folder: folder.id }) });
    } else {
      macro = await Macro.create({ name, type: "script", command, ownership, folder: folder.id, flags: { world: { macroKey } } });
    }

    // Icon: some macros (e.g. start-session) don't have one.
    if (icon) {
      const fileName = `macro-icon-${macroKey}-${hashString(icon)}.svg`;
      const existingPath = [...existingFiles].find(path => path.endsWith(`/${fileName}`));

      let iconPath = existingPath;
      if (!iconPath) {
        const file = new File([icon], fileName, { type: "image/svg+xml" });
        const response = await FilePickerImpl.upload("data", targetDir, file, {});
        iconPath = response?.path;
        if (!iconPath) {
          complete = false;
          console.warn(`Custom | Failed to upload the icon for "${name}" (insufficient permissions?).`);
        }
      }

      if (iconPath) await macro.update({ img: iconPath });
    }

    // Hotbar slot: some macros (e.g. start-session) don't have one.
    if (slot != null) {
      // Assign the macro to the same hotbar slot for EVERY user in the world, whether
      // connected or not (a GM is allowed to modify any player's User document, "active" or
      // not; game.users lists every account in the world, not just those currently online).
      // A macro that is only for the Game Master is only assigned to the GMs.
      for (const user of game.users) {
        if (gmOnly && !user.isGM) continue;
        await user.assignHotbarMacro(macro, slot);
      }
    }

    if (requiresRefresh) needsRefresh = true;

    console.log(`Custom | Macro "${name}" (${macroKey}) installed${slot != null ? ` in slot ${slot} for ${game.users.size} user(s)` : ""}`);
  }

  if (complete) {
    await folder.setFlag("world", "installed", { version: VERSION, macroKeys: MACROS.map(({ macroKey }) => macroKey) });
  }

  ui.hotbar.render(true);
  ui.notifications.info(t("install.done", { count: MACROS.length }));
  if (needsRefresh) {
    ui.notifications.warn(t("install.refresh"));
  }
})();