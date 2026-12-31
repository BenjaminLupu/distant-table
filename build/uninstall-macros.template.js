/* Generated on __GENERATED_AT__
   GENERATED FILE: do not edit. Edit build/uninstall-macros.template.js (or the MACROS
   table in build/build.py), then run: python build/build.py

   Macro: cleans up everything install-macros.js installs.
   - Removes hotbar slots __SLOT_RANGE__ from EVERY user in the world (whether currently
     connected or not), without touching the rest of their personal hotbar; the slots
     that only the Game Masters get (__GM_SLOT_RANGE__) are only removed from the GMs
   - Deletes the __MACRO_COUNT__ macros installed by install-macros.js (start-session has
     no hotbar slot to remove — only its Macro document gets deleted), and the
     ones that earlier versions installed (see OBSOLETE_MACRO_KEYS below), then their
     "Distant Table" folder if nothing else is left in it
   - Also does a final one-time cleanup of the old simple-roll-* macros
     (slots 11-15), which were replaced by the custom-roll palette and are no
     longer reinstalled by install-macros.js at all (see LEGACY_* below)
   Asks for confirmation first, since this is destructive and irreversible.

   Macros are looked up by their technical identifier (flags.world.macroKey),
   never by their display name (freely renameable, so not a reliable lookup
   key) — see install-macros.js for the full rationale behind this split.

   NOTE: the icon SVG files generated under worlds/<world>/macro-icons/ are NOT
   deleted: Foundry v13 exposes no public file-deletion method (verified via
   Object.getOwnPropertyNames(FilePicker): browse/configurePath/createDirectory/
   upload all exist, but no delete). They are harmless leftovers and can be
   removed by hand from Foundry's file manager if desired. install-macros.js
   now reuses an existing file instead of recreating one on every reinstall, so
   they no longer accumulate over time. */

__I18N__

// Technical identifiers of the macros currently installed by install-macros.js
// (generated from the MACROS table in build/build.py, same source as install-macros.js)
const INSTALLED_MACRO_KEYS = [
__INSTALLED_MACRO_KEYS__
];

// Macros that earlier versions installed and that no longer exist (generated, same source)
const OBSOLETE_MACRO_KEYS = [
__OBSOLETE_MACRO_KEYS__
];

// Hotbar slots used by install-macros.js (generated, same source)
const INSTALLED_SLOTS = [__INSTALLED_SLOTS__];

// Hotbar slots that only the Game Masters get (install-macros.js gives them to the GMs only): they are
// cleared for the GMs only, so that what a player put in that slot is never touched.
const GM_ONLY_SLOTS = [__GM_ONLY_SLOTS__];

// Old simple-roll-* macros (replaced by the custom-roll palette): install-macros.js
// no longer installs these, but we clean them up here one last time if they're still around.
const LEGACY_MACRO_KEYS = ["macro-1d4", "macro-1d6", "macro-1d8", "macro-1d10", "macro-1d12"];
const LEGACY_SLOTS = [11, 12, 13, 14, 15];

(async () => {
  const confirmed = await foundry.applications.api.DialogV2.confirm({
    window: { title: t("uninstall.title") },
    content: `
      <p>${t("uninstall.intro")}</p>
      <ul>
        <li>${t("uninstall.slots", { range: "__SLOT_RANGE__" })}</li>
        <li>${t("uninstall.gm_slots", { range: "__GM_SLOT_RANGE__" })}</li>
        <li>${t("uninstall.macros")}</li>
      </ul>
      <p>${t("uninstall.irreversible")}</p>
    `
  });
  if (!confirmed) return;

  const allKeys = [...INSTALLED_MACRO_KEYS, ...OBSOLETE_MACRO_KEYS, ...LEGACY_MACRO_KEYS];
  const ourIds = new Set(game.macros.filter(m => allKeys.includes(m.getFlag("world", "macroKey"))).map(m => m.id));

  // --- 1. Remove the installed slots from every user's hotbar, and our macros wherever they are
  // (a world installed by an earlier version has them in other slots) ---
  // Rebuild each user's hotbar without the installed slots, then replace the whole field
  // ("recursive: false"): the "hotbar.-=N" deletion syntax is rejected by the hotbar field's
  // validator on this version of Foundry.
  for (const user of game.users) {
    const slotsToClear = [...INSTALLED_SLOTS, ...LEGACY_SLOTS, ...(user.isGM ? GM_ONLY_SLOTS : [])];
    const filteredHotbar = Object.fromEntries(
      Object.entries(user.hotbar).filter(([slot, id]) => !slotsToClear.includes(Number(slot)) && !ourIds.has(id))
    );
    if (Object.keys(filteredHotbar).length !== Object.keys(user.hotbar).length) {
      await user.update({ hotbar: filteredHotbar }, { recursive: false });
    }
  }

  // --- 2. Delete the macros installed by install-macros.js (+ the ones of earlier versions) ---
  let deletedMacroCount = 0;
  for (const macroKey of allKeys) {
    const macro = game.macros.find(m => m.getFlag("world", "macroKey") === macroKey);
    if (!macro) continue;
    await macro.delete();
    deletedMacroCount++;
  }

  // Their folder, unless the user put something else in it
  for (const folder of game.folders.filter(f => f.type === "Macro" && f.getFlag("world", "distantTable"))) {
    const used = game.macros.some(m => m.folder?.id === folder.id) || game.folders.some(f => f.folder?.id === folder.id);
    if (!used) await folder.delete();
  }

  ui.hotbar.render(true);
  ui.notifications.info(t("uninstall.done", { users: game.users.size, macros: deletedMacroCount }));
  // start-session registers its hooks only once per session (game._whisperReplyHooked):
  // deleting the macro here does not remove hooks already active in the current session.
  ui.notifications.warn(t("uninstall.refresh"));
})();
