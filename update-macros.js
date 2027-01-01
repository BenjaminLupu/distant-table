// Updates Distant Table from GitHub (Game Master only): downloads install-macros.js from the main
// branch and runs it, unless this version is already installed. It runs with the rights of the
// Game Master whatever the repository contains: point it to a repository that you trust.

const REPOSITORY = "BenjaminLupu/distant-table";
const BRANCH = "main";

if (!game.user.isGM) return ui.notifications.warn(t("update.gm_only"));

// GitHub keeps the file of a branch in cache for 5 minutes, but the file of a commit never changes: the
// last commit is asked first (an answer kept 1 minute at most; 60 requests per hour without an account).
// Without that answer, the file of the branch is taken.
let ref = BRANCH;
try {
  const commit = await fetch(`https://api.github.com/repos/${REPOSITORY}/commits/${BRANCH}`,
    { cache: "no-store", headers: { Accept: "application/vnd.github.sha" } });
  if (!commit.ok) throw new Error(`HTTP ${commit.status}`);
  ref = (await commit.text()).trim();
} catch (error) {
  console.warn("Custom | The last commit is unknown: the installer may be a few minutes old", error);
}

let source;
try {
  const response = await fetch(`https://raw.githubusercontent.com/${REPOSITORY}/${ref}/install-macros.js`, { cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  source = await response.text();
} catch (error) {
  console.error("Custom | The installer could not be downloaded", error);
  return ui.notifications.error(t("update.download_failed"));
}

// The version is the generation date in the header of install-macros.js. The installer records it,
// with the list of its macros, on our folder, only when everything has been installed.
const version = source.match(/Generated on ([^\r\n]+)/)?.[1].trim();
const folder = game.folders.find(f => f.type === "Macro" && f.getFlag("world", "distantTable"));
const installed = folder?.getFlag("world", "installed");
const upToDate = !!version && installed?.version === version
  && installed.macroKeys.every(key => game.macros.some(m => m.getFlag("world", "macroKey") === key));

if (upToDate) {
  const reinstall = await foundry.applications.api.DialogV2.confirm({
    window: { title: t("update.title") },
    content: `<p>${t("update.up_to_date", { version })}</p><p>${t("update.reinstall")}</p>`
  });
  if (!reinstall) return;
}

new Function(source)();
