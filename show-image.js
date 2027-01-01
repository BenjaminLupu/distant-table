/* Handouts (images to show). For the Game Master and the players.

   A window, in the spirit of the dice palette (custom-roll.js), to pick images and who sees them:
   - the Game Master picks in the image pages of the journal that install-macros.js creates ("Handouts"
     / "Aides de jeu", found by its flag, so it can be renamed);
   - a player picks in their collection: the images they were shown.
   A click picks an image alone; the box in its corner adds it to the others, to show several at once.
   "Display" opens the image on this screen only; "Broadcast" opens it for the chosen users and for the
   sender. "Stop all broadcasts" takes back everything this user shows (the GM: what everybody
   shows). The window closes once an image is viewed or shown. An image that is shown has a "cast"
   badge, which stops that broadcast when clicked, and a target badge, which gives it the focus (both
   for whoever may stop it); the users who already see it cannot be chosen, and what somebody else
   broadcasts cannot be broadcast. Two columns, each with its own scroll bar: the images, and the
   recipients with the buttons.
   The Game Master has a second tab, "Hand out" / "Distribuer": pick a player, connected or not, and click a
   handout to put it in their collection without showing it, or to take it back ("All": every
   player at once; a number on a handout says how many of them have it). In both tabs, a
   double click on a handout displays it.
   The Game Master also has a third tab, "NPCs" / "PNJ" (the last tab used is the one that opens next
   time, flags.world.showImagesTab): they drag actors onto it from the Actors directory
   (the list is kept in their flags, flags.world.npcList), check one or several, and display or
   broadcast their portraits. An NPC stays on screen only while the scene where it was broadcast is the
   active one, and does not go into the collections (see start-session.js).

   The image itself, its moves and who keeps it are handled by start-session.js (see its "SHOWN
   IMAGES" block), which this window calls through game.showImages. Nothing is written in the chat. */

(async () => {
  const images = game.showImages;
  if (!images) {
    ui.notifications.warn(t("show.not_ready"));
    return;
  }

  // Asked from the button of an image on screen: that image is already chosen
  const pending = images.pending;
  images.pending = null;
  if (images.palette?.isOpen()) {
    images.palette.select(pending);
    return;
  }

  const isGM = game.user.isGM;
  const library = isGM ? game.journal.find(journal => journal.getFlag("world", "imageLibrary")) : null;
  if (isGM && !library) {
    ui.notifications.warn(t("show.no_library"));
    return;
  }

  const escape = (text) => foundry.utils.escapeHTML(String(text));

  // Foundry's HTML sanitizer strips inline <svg> elements from the content of a DialogV2, so the
  // "All" icon goes in a plain <img> tag as a data URI (same technique as custom-roll.js).
  const svgToDataUri = (svg) => `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;

  // Icon embedded directly in the code (see icons/select-all-characters.svg in the project), the
  // same as in give-bennies-to-players.js. build.py checks that it stays identical to the file.
  const SELECT_ALL_ICON_SVG = `<svg width="100%" height="100%" viewBox="0 0 1254 1254" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" xmlns:affinity="https://www.affinity.studio/" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:2;"><g id="Background"><path d="M85.11,0l1083.779,-0c1.902,0.811 1.623,1.226 3.712,1.583c31.217,5.34 58.506,30.738 68.082,49.487c13.733,26.889 10.563,31.721 12.086,36.313c0.196,0.59 1.034,0.812 1.229,1.402l-0,1077.656c-0.208,0.596 -1.096,0.776 -1.304,1.371c-0.811,2.328 0.175,11.725 -9.919,30.692c-28.333,53.24 -71.654,52.626 -76.195,54.108c-0.617,0.201 -0.749,1.186 -1.366,1.387l-1075.207,0c-0.61,-0.198 -0.765,-1.148 -1.376,-1.346c-0.93,-0.302 -1.114,0.977 -12.112,-1.642c-45.956,-10.943 -71.213,-53.871 -74.973,-80.849c-0.284,-2.037 -0.731,-1.758 -1.547,-3.721l0,-1077.656c0.207,-0.587 1.018,-0.822 1.225,-1.408c3.191,-9.051 -0.782,-10.407 11.973,-35.156c16.1,-31.237 48.17,-46.292 65.841,-50.101c4.375,-0.943 4.415,-0.673 4.781,-0.801c0.939,-0.328 0.293,-0.97 1.291,-1.319Z" style="fill:#e6f6fd;"/><path d="M822.806,807.576c3.001,41.158 1.062,57.889 -19.04,66.985c-6.809,3.081 -7.116,2.65 -152.886,2.768c-174.678,0.142 -174.639,0.83 -189.788,-0.175c-17.384,-1.153 -30.547,-15.546 -30.748,-32.784c-0.151,-12.924 -9.221,-92.326 66.499,-141.659c20.058,-13.068 51.425,-23.58 57.478,-20.335c30.211,16.196 71.348,24.087 111.115,13.271c24.886,-6.768 33.823,-15.074 38.114,-14.227c37.965,7.499 108.372,39.374 119.256,126.156Z" style="fill:#014183;"/><path d="M630.082,436.018c142.097,7.024 159.284,194.898 35.572,237.133c-71.148,24.289 -158.561,-24.222 -160.736,-112.888c-1.689,-68.851 57.352,-126.311 125.164,-124.245Z" style="fill:#014083;"/><path d="M866.353,631.834c55.628,4.321 67.719,-18.763 80.767,-15.934c45.398,9.842 96.216,51.556 97.572,119.478c0.828,41.493 -1.615,45.363 -3.699,48.665c-10.316,16.342 -18.531,14.324 -70.491,14.258c-126.297,-0.161 -127.596,0.732 -128.381,-1.761c-2.833,-8.99 -3.577,-44.864 -45.29,-88.324c-24.685,-25.718 -55.926,-36.688 -56.068,-38.951c-0.294,-4.674 14.001,-20.453 15.447,-22.049c19.51,-21.535 55.783,-33.394 59.859,-31.482c16.578,7.775 21.313,12.343 50.285,16.099Z" style="fill:#014183;"/><path d="M413.725,786.905c-0.799,4.072 -1.537,11.146 -4.035,11.278c-0.083,0.004 -171.671,0.491 -176.418,-0.254c-29.809,-4.675 -24.016,-42.57 -24.016,-42.958c0.005,-11.122 -6.991,-72.603 48.083,-115.649c25.817,-20.178 52.662,-24.767 55.299,-23.43c10.592,5.369 52.457,29.693 109.023,7.486c11.194,-4.394 14.531,-9.118 20.888,-7.416c6.747,1.806 50.939,13.637 70.158,51.971c1.773,3.536 -1.987,1.954 -24.404,15.324c-46.328,27.632 -63.774,71.211 -66.848,78.891c-3.27,8.168 -3.42,8.081 -7.729,24.756Z" style="fill:#014083;"/><path d="M878.658,413.974c105.231,5.164 137.468,133.322 47.461,186.191c-44.055,25.877 -129.592,11.043 -145.831,-70.439c-6.727,-33.756 8.42,-111.053 98.37,-115.752Z" style="fill:#014083;"/><path d="M377.798,414.019c115.344,7.023 130.459,153.681 31.957,191.836c-75.406,29.208 -166.721,-47.095 -123.215,-137.151c25.239,-52.243 82.753,-54.37 91.258,-54.684Z" style="fill:#014083;"/><path d="M1058.67,397.752c-30.101,-3.348 -24.772,-20.948 -25.091,-57.924c-0.366,-42.359 0.658,-95.447 -0.585,-96.773c-1.69,-1.803 -119.381,-0.328 -142.103,-0.845c-24.369,-0.555 -32.052,-36.14 -9.559,-47.635c3.925,-2.006 4.144,-2.261 129.582,-2.13c30.82,0.032 57.81,-4.51 70.05,22.364c3.374,7.407 3.353,7.688 3.277,122.572c-0.026,39.812 4.177,59.038 -25.572,60.373Z" style="fill:#0699fd;"/><path d="M194.098,397.714c-2.562,-0.235 -23.356,-2.143 -24.215,-21.171c-0.178,-3.952 -0.105,-146.005 -0.08,-146.921c0.571,-20.619 16.916,-36.751 37.765,-37.201c0.349,-0.008 153.711,-0.011 155.536,0.019c23.636,0.392 32.585,34.067 9.921,47.211c-5.309,3.079 -5.76,2.577 -142.185,2.592c-7.088,0.001 -10.494,-2.546 -10.434,4.518c0.408,48.273 0.138,92.384 0.089,100.417c-0.168,27.528 4.071,48.925 -26.397,50.537Z" style="fill:#0699fd;"/><path d="M1036.421,860.172c0.902,-1.347 7.201,-10.754 16.094,-12.314c9.547,-1.674 17.072,0.708 19.26,2.007c14.495,8.599 12.437,21.67 12.474,26.344c0.088,11.07 0.797,100.692 -0.03,138.377c-0.392,17.864 -14.506,34.497 -34.164,36.213c-2.58,0.225 -157.717,0.192 -160.342,0.051c-29.439,-1.577 -28.14,-46.156 0.011,-49.16c3.857,-0.412 122.761,-0.139 133.436,-0.114c7.256,0.017 10.484,1.908 10.436,-5.364c-0.045,-6.857 -0.462,-70.77 -0.008,-85.716c0.809,-26.611 -2.578,-36.994 2.832,-50.326Z" style="fill:#0699fd;"/><path d="M169.772,883.555c0.028,-4.569 -4.104,-30.307 18.168,-35.674c21.799,-5.253 29.687,12.298 30.808,14.791c3.594,7.996 0.93,98.916 1.755,136.034c0.113,5.079 3.568,2.479 137.693,2.882c34.498,0.104 33.529,37.029 15.594,46.687c-5.515,2.97 -5.897,2.693 -130.706,2.64c-30.424,-0.013 -57.159,4.305 -69.511,-20.558c-4.436,-8.929 -3.769,-9.403 -3.802,-146.802Z" style="fill:#079afd;"/><path d="M458.452,342.418c-35.081,-43.64 -35.61,-43.117 -38.471,-47.048c-5.211,-7.158 -3.644,-23.364 9.212,-29.091c13.082,-5.828 21.831,0.508 37.466,21.297c3.576,4.755 47.607,58.715 47.693,58.828c12.588,16.567 -7.312,39.397 -26.125,29.721c-3.199,-1.646 -4.47,-2.299 -29.775,-33.706Z" style="fill:#0698fd;"/><path d="M763.23,316.305c0.652,-0.831 4.515,-5.758 8.242,-10.307c23.81,-29.067 23.83,-28.943 25.884,-31.475c20.297,-25.017 46.757,0.366 36.085,20.049c-1.184,2.183 -60.886,74.967 -60.906,74.991c-13.657,16.027 -29.393,6.95 -34.319,-0.583c-9.966,-15.239 3.99,-26.078 25.014,-52.675Z" style="fill:#0698fd;"/><path d="M626.384,207.22c2.157,0.195 18.544,1.676 20.638,17.521c0.931,7.046 0.289,84.475 0.228,91.82c-0.157,18.87 -19.015,22.653 -26.929,19.428c-16.234,-6.613 -13.623,-13.938 -13.704,-64.738c-0.08,-49.68 -3.028,-60.525 19.768,-64.032Z" style="fill:#0699fd;"/><path d="M626.37,1056.646c-1.996,-0.221 -16.934,-1.877 -18.994,-16.42c-1.065,-7.52 -0.24,-76.539 -0.161,-83.194c0.239,-19.985 26.225,-26.904 36.953,-9.464c1.837,2.986 3.096,5.033 2.41,43.753c-0.801,45.18 6.021,62.947 -20.208,65.325Z" style="fill:#0799fd;"/><path d="M747.384,959.678c-15,-18.694 -15.246,-18.436 -16.491,-20.101c-5.404,-7.226 -4.41,-21.035 4.86,-27.292c19.187,-12.951 32.969,11.719 36.834,16.202c4.524,5.247 34.017,41.292 36.963,44.892c22.191,27.12 -9.727,43.277 -24.993,31.157c-5.085,-4.037 -34.292,-41.194 -37.172,-44.858Z" style="fill:#0799fd;"/><path d="M437.008,990.09c1.193,-12.166 3.608,-11.452 34.347,-49.797c2.961,-3.694 2.99,-3.616 19.777,-24.125c14.739,-18.006 41.53,-0.826 34.036,18.963c-2.329,6.15 -3.02,5.824 -51.218,64.291c-12.433,15.082 -33.539,13.157 -36.941,-9.331Z" style="fill:#0799fd;"/></g></svg>`;

  // "Cast" and "stop casting", the same as on the images on screen (start-session.js)
  const CAST_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;vertical-align:middle;"><path d="M3 8V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M3 12a8 8 0 0 1 8 8M3 16a4 4 0 0 1 4 4M3 20h.01"/></svg>`;
  const UNCAST_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;vertical-align:middle;"><path d="M3 8V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M3 12a8 8 0 0 1 8 8M3 16a4 4 0 0 1 4 4M3 20h.01"/><path d="M3 3l18 18"/></svg>`;

  const chosen = new Set();            // paths of the chosen images
  let extra = pending ?? null;         // an image taken from the screen that is not in the list
  const recipients = new Set();        // user ids
  // "broadcast", or for the Game Master "collections" or "npc": the one they used last
  const TABS = ["broadcast", "collections", "npc"];
  const lastTab = isGM ? game.user.getFlag("world", "showImagesTab") : null;
  let tab = TABS.includes(lastTab) ? lastTab : "broadcast";
  const checked = new Set();           // actor ids: the NPCs chosen in their tab
  let collector = null;                // the player whose collection is shown in that tab, or all
  const EVERYBODY = "*";
  // Double clicks are followed by hand: the first click redraws the column (Broadcast) or must not
  // change the collection yet (Hand out)
  const DOUBLE_CLICK_MS = 400;
  let lastClick = { key: null, time: 0 };   // Broadcast and NPCs
  const waiting = new Map();                // Hand out: player and image -> the change to come

  // The images that can be picked: the journal pages (GM), or the collection (player), both in the
  // order of the journal
  const libraryImages = () => library.pages.filter(page => page.type === "image" && page.src)
    .sort((a, b) => a.sort - b.sort)
    .map(page => ({ src: page.src, title: page.name }));
  // A player cannot open the journal, but their client receives it: its order is read from there.
  // What is not in the journal any more goes last, in the order it was received.
  const inJournalOrder = (list) => {
    const journal = game.journal.find(entry => entry.getFlag("world", "imageLibrary"));
    const ranks = new Map(journal?.pages.map(page => [page.src, page.sort]));
    const rank = (image) => ranks.get(image.src) ?? Number.MAX_SAFE_INTEGER;
    return [...list].sort((a, b) => rank(a) - rank(b));
  };
  const available = () => {
    const list = isGM ? libraryImages() : inJournalOrder(images.collection());
    // A player cannot show any more what was taken back from them (it left their screen)
    const added = extra && !extra.actor && (isGM || images.isOnScreen(extra.src)) && !list.some(image => image.src === extra.src);
    return added ? [extra, ...list] : list;
  };

  // The NPCs that the Game Master dropped in the window, with the name and portrait of their actor
  const npcIds = () => game.user.getFlag("world", "npcList") ?? [];
  const npcImage = (actor) => ({ src: actor.img, title: actor.name, actor: actor.id });
  const saveNpcs = (ids) => game.user.setFlag("world", "npcList", ids.filter(id => game.actors.get(id)));
  const npcs = () => {
    const ids = npcIds();
    // An NPC taken from the screen that is not in the list any more is shown first
    if (extra?.actor && !ids.includes(extra.actor)) ids.unshift(extra.actor);
    return ids.map(id => game.actors.get(id)).filter(Boolean).map(npcImage);
  };

  // What "Display" and "Broadcast" act on
  const picked = () => {
    if (tab === "npc") return npcs().filter(image => checked.has(image.actor));
    return available().filter(image => chosen.has(image.src));
  };

  // Only the users who are connected, named as on the images (see images.look): for a player, the
  // Game Master is one of them
  const connected = () => game.users
    .filter(user => user.id !== game.user.id && user.active)
    .sort((a, b) => images.look(a).name.localeCompare(images.look(b).name));

  const BUTTON_STYLE = "width:auto;padding:0 24px;";
  // After the label of a tab: " (x)", how many of its images are being broadcast (see renderTabs)
  const TAB_COUNT = `<span class="show-tab-count" style="white-space:pre;"></span>`;
  // Tabs rather than buttons: they stand on a line that stops under the one in front. No
  // background is painted, so that this works with a light theme as with a dark one.
  const TAB_LINE = "rgba(127,127,127,0.6)";
  const TAB_STYLE = "flex:none;width:auto;height:34px;margin:0;padding:0 22px;background:transparent;box-shadow:none;transition:none;border-style:solid;border-width:3px 1px 1px;border-radius:8px 8px 0 0;cursor:pointer;";
  const dialog = new foundry.applications.api.DialogV2({
    window: { title: t("show.title") },
    content: `
      <div class="show-image" style="width:680px;max-width:85vw;display:flex;flex-direction:column;gap:6px;">
        ${!isGM ? "" : `<div style="display:flex;align-items:flex-end;">
          <span style="flex:none;width:12px;border-bottom:1px solid ${TAB_LINE};"></span>
          <button type="button" class="show-tab" data-tab="broadcast" style="${TAB_STYLE}">${escape(t("show.tab_broadcast"))}${TAB_COUNT}</button>
          <button type="button" class="show-tab" data-tab="collections" style="${TAB_STYLE}">${escape(t("show.tab_collections"))}</button>
          <button type="button" class="show-tab" data-tab="npc" style="${TAB_STYLE}">${escape(t("show.tab_npc"))}${TAB_COUNT}</button>
          <span style="flex:1;border-bottom:1px solid ${TAB_LINE};"></span>
        </div>`}
        <div class="show-hint" style="min-height:1.3em;padding:0 4px;text-align:center;font-size:0.85rem;font-style:italic;opacity:0.75;"></div>
        <div class="show-pane-broadcast" style="display:flex;flex-direction:column;gap:6px;">
        <div style="display:flex;gap:12px;height:min(440px,55vh);">
          <div class="show-source" style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">
            <div class="show-list-title" style="text-align:center;font-weight:bold;"></div>
            <div class="show-list" style="flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,92px);gap:12px;justify-content:center;align-content:start;align-items:start;padding:8px 4px;"></div>
            <div style="display:flex;justify-content:center;">
              <button type="button" class="show-view" style="${BUTTON_STYLE}"><i class="fa-solid fa-eye"></i> ${escape(t("show.view"))}</button>
            </div>
          </div>
          <div style="width:230px;flex:none;display:flex;flex-direction:column;gap:6px;border-left:1px solid rgba(127,127,127,0.5);padding-left:12px;">
            <div style="text-align:center;font-weight:bold;">${escape(t("show.recipients"))}</div>
            <div class="show-recipients" style="flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:4px;padding:6px;"></div>
            <div style="display:flex;justify-content:center;">
              <button type="button" class="show-send" style="${BUTTON_STYLE}"><span class="show-send-label">${escape(t("show.button"))}</span></button>
            </div>
          </div>
        </div>
        <div class="show-stop-row" style="display:none;justify-content:center;border-top:1px solid rgba(127,127,127,0.5);padding-top:6px;">
          <button type="button" class="show-stop" style="${BUTTON_STYLE}">${escape(t("show.stop_all"))}</button>
        </div>
        </div>
        ${!isGM ? "" : `<div class="show-pane-collections" style="display:none;gap:12px;height:min(440px,55vh);">
          <div style="width:230px;flex:none;display:flex;flex-direction:column;gap:6px;border-right:1px solid rgba(127,127,127,0.5);padding-right:12px;">
            <div style="text-align:center;font-weight:bold;">${escape(t("show.players"))}</div>
            <div class="show-players" style="flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:4px;padding:6px;"></div>
          </div>
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">
            <div style="text-align:center;font-weight:bold;">${escape(t("show.images"))}</div>
            <div class="show-owned" style="flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,92px);gap:12px;justify-content:center;align-content:start;align-items:start;padding:8px 4px;"></div>
          </div>
        </div>`}
      </div>
    `,
    buttons: [{ action: "close", label: t("show.close"), default: true }]
  });

  await dialog.render({ force: true });
  const root = dialog.element;
  const find = (selector) => root.querySelector(selector);
  find(".show-send").insertAdjacentHTML("afterbegin", `${CAST_ICON} `);
  find(".show-stop").insertAdjacentHTML("afterbegin", `${UNCAST_ICON} `);
  const closeButton = find(".form-footer button");
  // No transition: Foundry animates its buttons, so this one would be seen shrinking
  if (closeButton) closeButton.style.cssText += "transition:none;animation:none;flex:0 0 auto;width:auto;padding:0 24px;margin:0 auto;";

  // Borders: orange under the mouse, cyan when selected (same as the other windows)
  const HOVER_BORDER_COLOR = "var(--color-border-highlight, #ff6400)";
  const SELECTED_BORDER_COLOR = "#26c6da";
  const paintBorder = (el, selected, hovered) => {
    const color = hovered ? HOVER_BORDER_COLOR : (selected ? SELECTED_BORDER_COLOR : null);
    el.style.borderColor = color ?? "transparent";
    el.style.boxShadow = color ? `0 0 6px ${color}` : "none";
  };
  const clickable = (el, isSelected, onClick) => {
    paintBorder(el, isSelected(), false);
    el.addEventListener("mouseenter", () => paintBorder(el, isSelected(), true));
    el.addEventListener("mouseleave", () => paintBorder(el, isSelected(), false));
    el.addEventListener("click", onClick);
  };

  const TILE_BORDER = "box-sizing:border-box;border-radius:6px;border:2px solid transparent;transition:border-color 0.15s ease, box-shadow 0.15s ease;";
  const BADGE = `<span class="show-badge" title="${escape(t("show.current"))}" style="position:absolute;top:-4px;right:-4px;display:flex;padding:3px;border-radius:50%;background:#f6ecd7;border:1px solid #8b5e3c;color:#3b2f20;pointer-events:none;">${CAST_ICON}</span>`;
  // The focus, in the corner under the stop badge; lit on the image that has it
  const focusBadge = (key) => {
    const on = images.isFocused(key);
    const label = escape(on ? t("show.unfocus") : t("show.focus"));
    return `<button type="button" class="show-focus-one" data-key="${escape(key)}" title="${label}" aria-label="${label}" aria-pressed="${on}" style="position:absolute;bottom:-4px;right:-4px;width:26px;height:26px;min-height:0;margin:0;padding:0;display:flex;align-items:center;justify-content:center;border-radius:50%;background:${on ? "#26c6da" : "#f6ecd7"};border:1px solid #8b5e3c;color:${on ? "#06343a" : "#3b2f20"};cursor:pointer;"><i class="fa-solid fa-bullseye" style="margin:0;"></i></button>`;
  };
  // On what is being broadcast: a badge, which is a button to stop it for whoever may, with the focus
  const castBadge = (key) => {
    if (!images.canStop(key)) return images.isShown(key) ? BADGE : "";
    return focusBadge(key) + `<button type="button" class="show-badge show-stop-one" data-key="${escape(key)}" title="${escape(t("show.withdraw"))}" aria-label="${escape(t("show.withdraw"))}" style="position:absolute;top:-4px;right:-4px;width:auto;height:auto;min-height:0;margin:0;padding:3px;display:flex;border-radius:50%;background:#f6ecd7;border:1px solid #8b5e3c;color:#3b2f20;cursor:pointer;">${CAST_ICON}</button>`;
  };
  const wireBadges = () => {
    root.querySelectorAll(".show-stop-one").forEach(el => {
      el.addEventListener("mouseenter", () => { el.innerHTML = UNCAST_ICON; });
      el.addEventListener("mouseleave", () => { el.innerHTML = CAST_ICON; });
      el.addEventListener("click", () => images.stop(el.dataset.key));
    });
    root.querySelectorAll(".show-focus-one").forEach(el => {
      el.addEventListener("click", () => images.toggleFocus(el.dataset.key));
    });
  };
  // Small round buttons in the corners of a tile: to check it, and to take an NPC off the list
  const CORNER_STYLE = "position:absolute;width:22px;height:22px;min-height:0;margin:0;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;border:1px solid #8b5e3c;";
  const checkButton = (on) => `<button type="button" class="show-check" title="${escape(t("show.check"))}" aria-label="${escape(t("show.check"))}" aria-pressed="${on}" style="${CORNER_STYLE}bottom:-4px;left:-4px;background:${on ? "#26c6da" : "#f6ecd7"};color:#06343a;visibility:${on ? "visible" : "hidden"};">${on ? `<i class="fa-solid fa-check" style="margin:0;"></i>` : ""}</button>`;
  const imageTile = (image, badge, tileClass = "show-thumb", check = "") => `
    <div class="show-tile" style="display:flex;flex-direction:column;align-items:center;gap:4px;width:92px;">
      <div style="position:relative;display:flex;">
        <img class="${tileClass}" data-src="${escape(image.src)}" data-key="${escape(image.src)}" src="${escape(image.src)}" alt="${escape(image.title)}" title="${escape(image.title)}" style="width:80px;height:80px;object-fit:contain;cursor:pointer;${TILE_BORDER}" />
        ${badge}
        ${check}
      </div>
      <div style="font-size:0.95rem;font-weight:bold;text-align:center;overflow-wrap:anywhere;line-height:1.15;">${escape(image.title)}</div>
    </div>`;
  const OWNED_BADGE = `<span class="show-owned-badge" style="position:absolute;top:-4px;right:-4px;display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#26c6da;color:#06343a;pointer-events:none;"><i class="fa-solid fa-check" style="margin:0;"></i></span>`;
  const partBadge = (text) => `<span class="show-part-badge" style="position:absolute;top:-4px;right:-4px;padding:1px 6px;border-radius:999px;background:#f6ecd7;border:1px solid #8b5e3c;color:#3b2f20;font-size:0.8rem;font-weight:bold;pointer-events:none;">${text}</span>`;
  // One line per recipient: it stays readable with many players
  const userRow = (rowClass, data, src, fit, label, sublabel = "", dimmed = false) => `
    <div class="${rowClass}" ${data} title="${escape(label)}" style="flex:none;display:flex;align-items:center;gap:8px;padding:3px;cursor:${dimmed ? "default" : "pointer"};${TILE_BORDER}${dimmed ? "opacity:0.4;filter:grayscale(1);" : ""}">
      <img src="${escape(src)}" alt="" style="width:40px;height:40px;flex:none;object-fit:${fit};border:none;border-radius:4px;" />
      <div style="min-width:0;overflow-wrap:anywhere;line-height:1.15;">
        <div style="font-size:0.95rem;font-weight:bold;">${escape(label)}</div>
        ${sublabel ? `<div style="font-size:0.8rem;opacity:0.75;">${escape(sublabel)}</div>` : ""}
      </div>
    </div>`;

  const npcTile = (image) => `
    <div class="show-tile show-npc-tile" data-actor="${escape(image.actor)}" style="display:flex;flex-direction:column;align-items:center;gap:4px;width:92px;">
      <div style="position:relative;display:flex;">
        <img class="show-npc" data-key="${escape(image.actor)}" src="${escape(image.src)}" alt="${escape(image.title)}" title="${escape(image.title)}" style="width:80px;height:80px;object-fit:contain;cursor:pointer;${TILE_BORDER}" />
        ${castBadge(images.keyOf(image))}
        <button type="button" class="show-npc-remove" title="${escape(t("show.npc_remove"))}" aria-label="${escape(t("show.npc_remove"))}" style="${CORNER_STYLE}top:-4px;left:-4px;background:#f6ecd7;color:#3b2f20;visibility:hidden;"><i class="fa-solid fa-xmark" style="margin:0;"></i></button>
        ${checkButton(checked.has(image.actor))}
      </div>
      <div style="font-size:0.95rem;font-weight:bold;text-align:center;overflow-wrap:anywhere;line-height:1.15;">${escape(image.title)}</div>
    </div>`;

  // A click on a thumbnail picks it alone (twice: displays it); its box adds it to the others, or
  // takes it off
  const wireChoice = (thumbnails, set) => root.querySelectorAll(thumbnails).forEach(el => {
    const { key } = el.dataset;
    clickable(el, () => set.has(key), () => {
      const again = lastClick.key === key && Date.now() - lastClick.time < DOUBLE_CLICK_MS;
      lastClick = { key, time: Date.now() };
      set.clear();
      set.add(key);
      if (again) display(picked()); else render();
    });
    const tile = el.closest(".show-tile");
    const check = tile.querySelector(".show-check");
    tile.addEventListener("mouseenter", () => { check.style.visibility = "visible"; });
    tile.addEventListener("mouseleave", () => { if (!set.has(key)) check.style.visibility = "hidden"; });
    check.addEventListener("click", () => {
      if (set.has(key)) set.delete(key); else set.add(key);
      render();
    });
  });

  const renderNpcs = () => {
    const list = npcs();
    for (const id of checked) if (!list.some(image => image.actor === id)) checked.delete(id);
    find(".show-list").innerHTML = list.length
      ? list.map(npcTile).join("")
      : `<div style="grid-column:1/-1;padding:16px;text-align:center;opacity:0.75;">${escape(t("show.npc_empty"))}</div>`;
    wireChoice(".show-npc", checked);
    root.querySelectorAll(".show-npc-tile").forEach(tile => {
      const id = tile.dataset.actor;
      const remove = tile.querySelector(".show-npc-remove");
      tile.addEventListener("mouseenter", () => { remove.style.visibility = "visible"; });
      tile.addEventListener("mouseleave", () => { remove.style.visibility = "hidden"; });
      remove.addEventListener("click", async () => {
        checked.delete(id);
        if (extra?.actor === id) extra = null;
        await saveNpcs(npcIds().filter(other => other !== id));
        render();
      });
    });
  };

  const renderImages = () => {
    find(".show-list-title").textContent = tab === "npc" ? t("show.npcs") : t("show.images");
    if (tab === "npc") {
      renderNpcs();
      return;
    }
    const list = available();
    for (const src of chosen) if (!list.some(image => image.src === src)) chosen.delete(src);
    find(".show-list").innerHTML = list.length
      ? list.map(image => imageTile(image, castBadge(image.src), "show-thumb", checkButton(chosen.has(image.src)))).join("")
      : `<div style="grid-column:1/-1;padding:16px;text-align:center;opacity:0.75;">${escape(isGM ? t("show.empty_library", { name: library.name }) : t("show.empty_collection"))}</div>`;
    wireChoice(".show-thumb", chosen);
  };

  // What "Broadcast" acts on: not what somebody else is broadcasting
  const sendable = () => picked().filter(image => !images.sharedBy(images.keyOf(image)));

  // Who can be chosen: the connected players who are not already looking at everything to be sent
  const seeing = () => {
    const list = sendable().length ? sendable() : picked();
    const [first, ...others] = list.map(image => images.viewers(images.keyOf(image)));
    return new Set([...(first ?? [])].filter(id => others.every(ids => ids.has(id))));
  };
  const selectable = () => {
    const already = seeing();
    return connected().filter(user => !already.has(user.id));
  };

  const renderRecipients = () => {
    const already = seeing();
    const free = selectable();
    const isFree = (id) => free.some(user => user.id === id);
    for (const id of recipients) if (!isFree(id)) recipients.delete(id);

    const all = connected().length
      ? userRow("show-all", "", svgToDataUri(SELECT_ALL_ICON_SVG), "contain", t("give.all"), "", !free.length)
      : "";
    find(".show-recipients").innerHTML = !connected().length
      ? `<div style="text-align:center;opacity:0.75;">${escape(t("show.nobody"))}</div>`
      : all + connected().map(user => {
        const sees = already.has(user.id);
        const who = images.look(user);
        return userRow("show-user", `data-user-id="${escape(user.id)}"`, who.avatar, "cover", who.name, sees ? t("show.sees_it") : "", sees);
      }).join("");

    const everybody = () => free.length > 0 && free.every(user => recipients.has(user.id));
    const allEl = find(".show-all");
    if (allEl && free.length) clickable(allEl, everybody, () => {
      if (everybody()) recipients.clear();
      else free.forEach(user => recipients.add(user.id));
      render();
    });
    root.querySelectorAll(".show-user").forEach(el => {
      const id = el.dataset.userId;
      if (!isFree(id)) return;   // already sees it
      clickable(el, () => recipients.has(id), () => {
        if (recipients.has(id)) recipients.delete(id); else recipients.add(id);
        render();
      });
    });
  };

  // Only there when there is something to stop
  const renderStop = () => {
    find(".show-stop-row").style.display = images.canStopAll() ? "flex" : "none";
  };

  // Collections (Game Master): every player, connected or not, then what the chosen one has
  const players = () => game.users.filter(user => !user.isGM)
    .sort((a, b) => images.look(a).name.localeCompare(images.look(b).name));

  const renderCollections = () => {
    find(".show-players").innerHTML = players().length
      ? userRow("show-player", `data-user-id="${EVERYBODY}"`, svgToDataUri(SELECT_ALL_ICON_SVG), "contain", t("give.all"))
      + players().map(user => {
        const who = images.look(user);
        return userRow("show-player", `data-user-id="${escape(user.id)}"`, who.avatar, "cover", who.name, user.active ? "" : t("show.offline"));
      }).join("")
      : `<div style="text-align:center;opacity:0.75;">${escape(t("show.no_player"))}</div>`;
    root.querySelectorAll(".show-player").forEach(el => clickable(el, () => el.dataset.userId === collector, () => {
      collector = el.dataset.userId;
      render();
    }));

    if (!collector) {
      find(".show-owned").innerHTML = "";
      return;
    }
    const ids = collector === EVERYBODY ? players().map(user => user.id) : [collector];
    const owns = (id, src) => images.collection(id).some(image => image.src === src);
    const owners = (src) => ids.filter(id => owns(id, src)).length;
    const has = (src) => owners(src) === ids.length;
    const badge = (src) => {
      if (has(src)) return OWNED_BADGE;
      return owners(src) ? partBadge(`${owners(src)}/${ids.length}`) : "";
    };
    // Also what the player has but is not in the journal any more, so that it can be taken back
    const list = libraryImages();
    for (const image of ids.flatMap(id => images.collection(id))) {
      if (!list.some(other => other.src === image.src)) list.push(image);
    }
    find(".show-owned").innerHTML = list.length
      ? list.map(image => imageTile(image, badge(image.src), "show-collect")).join("")
      : `<div style="grid-column:1/-1;padding:16px;text-align:center;opacity:0.75;">${escape(t("show.empty_library", { name: library.name }))}</div>`;
    root.querySelectorAll(".show-collect").forEach(el => {
      const { src } = el.dataset;
      clickable(el, () => has(src), () => {
        const image = list.find(other => other.src === src);
        const key = `${collector} ${src}`;
        if (waiting.has(key)) {   // second click: display, and leave the collection as it was
          clearTimeout(waiting.get(key));
          waiting.delete(key);
          display([image]);
          return;
        }
        waiting.set(key, setTimeout(() => {
          waiting.delete(key);
          const missing = ids.filter(id => !owns(id, src));
          if (missing.length) missing.forEach(userId => images.give({ userId, src, title: image.title }));
          else ids.forEach(userId => images.takeBack({ userId, src }));
        }, DOUBLE_CLICK_MS));
      });
    });
  };

  // Which tab is in front
  const renderTabs = () => {
    if (!isGM) return;
    const shown = images.countShown();
    const counts = { broadcast: shown.handouts, npc: shown.npcs };
    root.querySelectorAll(".show-tab").forEach(el => {
      const count = el.querySelector(".show-tab-count");
      const n = counts[el.dataset.tab];
      if (count) count.textContent = n ? ` (${n})` : "";
      const selected = el.dataset.tab === tab;
      // In front: framed on three sides and open below; behind: only the line under it
      el.style.borderColor = selected
        ? `${SELECTED_BORDER_COLOR} ${TAB_LINE} transparent ${TAB_LINE}`
        : `transparent transparent ${TAB_LINE} transparent`;
      el.style.fontWeight = selected ? "bold" : "normal";
      el.style.opacity = selected ? "1" : "0.65";
      el.setAttribute("aria-pressed", String(selected));
    });
    find(".show-pane-broadcast").style.display = tab === "collections" ? "none" : "flex";
    find(".show-pane-collections").style.display = tab === "collections" ? "flex" : "none";
  };

  // The hint and the buttons follow what is chosen
  const renderState = () => {
    const chosenNow = picked();
    const toSend = tab === "collections" ? [] : sendable();
    let hint;
    if (tab === "collections") {
      const player = game.users.get(collector);
      if (collector === EVERYBODY) hint = t("show.hint_collection_all");
      else hint = player ? t("show.hint_collection", { name: images.look(player).name }) : t("show.hint_player");
    } else if (!chosenNow.length) hint = tab === "npc" ? t("show.hint_pick_npc") : t("show.hint_pick");
    else if (!toSend.length) {
      hint = t("show.hint_taken", { name: images.look(images.sharedBy(images.keyOf(chosenNow[0]))).name });
    } else if (toSend.length < chosenNow.length) {
      const left = chosenNow.filter(image => images.sharedBy(images.keyOf(image))).map(image => image.title);
      hint = t("show.hint_left_out", { titles: left.join(", ") });
    } else if (recipients.size) hint = t("show.hint_count", { n: recipients.size });
    else hint = connected().length && !selectable().length ? t("show.hint_all_see") : t("show.hint_recipients");
    find(".show-hint").textContent = hint;
    find(".show-view").disabled = !chosenNow.length;
    find(".show-send").disabled = !toSend.length || !recipients.size;
    find(".show-send-label").textContent = toSend.length > 1
      ? t("show.button_count", { n: toSend.length }) : t("show.button");
  };

  // Redrawing keeps each column where it was scrolled to
  const render = () => {
    const scrolled = [".show-list", ".show-recipients", ".show-players", ".show-owned"]
      .map(find).filter(Boolean).map(column => [column, column.scrollTop]);
    renderTabs();
    renderImages();
    wireBadges();
    renderRecipients();
    renderStop();
    if (isGM) renderCollections();
    renderState();
    scrolled.forEach(([column, top]) => { column.scrollTop = top; });
  };

  const revealChosen = () => [...root.querySelectorAll(tab === "npc" ? ".show-npc" : ".show-thumb")]
    .find(el => (tab === "npc" ? checked : chosen).has(el.dataset.key))
    ?.scrollIntoView({ block: "nearest" });

  // Chooses the image or the NPC taken from the screen, in its tab
  const choose = (image) => {
    extra = image;
    if (image.actor) {
      tab = "npc";
      checked.clear();
      checked.add(image.actor);
    } else {
      tab = "broadcast";
      chosen.clear();
      chosen.add(image.src);
    }
  };

  // The window closes once an image is viewed or shown, so that it does not hide it
  const closeWindow = () => {
    stopListening();
    images.palette = null;
    dialog.close();
  };
  root.querySelectorAll(".show-tab").forEach(el => el.addEventListener("click", () => {
    tab = el.dataset.tab;
    game.user.setFlag("world", "showImagesTab", tab);
    render();
  }));
  find(".show-stop").addEventListener("click", () => images.stopAll());
  const display = (list) => {
    if (!list.length) return;
    closeWindow();
    list.forEach(image => images.view(image));
  };
  find(".show-view").addEventListener("click", () => display(picked()));
  find(".show-send").addEventListener("click", async () => {
    const list = sendable();
    if (!list.length || !recipients.size) return;
    const to = [...recipients];
    closeWindow();
    for (const image of list) await images.show({ ...image, recipients: to });
  });

  // Actors dragged from the Actors directory onto the list of the NPC tab
  const source = find(".show-source");
  source.addEventListener("dragover", event => {
    if (tab === "npc") event.preventDefault();   // allows the drop
  });
  source.addEventListener("drop", async event => {
    if (tab !== "npc") return;
    event.preventDefault();
    let data = null;
    try {
      data = JSON.parse(event.dataTransfer.getData("text/plain"));
    } catch (_error) { /* not a document of Foundry */ }
    if (data?.type !== "Actor" || !data.uuid) return;
    const [kind, id, ...more] = data.uuid.split(".");
    if (kind !== "Actor" || more.length || !game.actors.get(id)) {
      ui.notifications.warn(t("show.npc_world_only"));
      return;
    }
    if (!npcIds().includes(id)) await saveNpcs([...npcIds(), id]);
    render();
  });

  // This window shares the stacking order of the images: the last one touched is in front
  const toFront = () => { root.style.zIndex = images.nextZ(); };
  root.addEventListener("pointerdown", toFront);

  // Kept up to date while open: what is shown or received, who is connected, the journal pages
  const HOOKS = ["updateUser", "userConnected", "createJournalEntryPage", "updateJournalEntryPage", "deleteJournalEntryPage",
    "updateActor", "deleteActor", "updateScene"];
  let hookIds = [];
  const stopListening = () => {
    hookIds.forEach(([hook, id]) => Hooks.off(hook, id));
    hookIds = [];
  };
  hookIds = HOOKS.map(hook => [hook, Hooks.on(hook, () => {
    if (root.isConnected) render(); else stopListening();
  })]);
  dialog.addEventListener?.("close", () => {
    stopListening();
    images.palette = null;
  }, { once: true });

  images.palette = {
    isOpen: () => root.isConnected,
    toFront,
    select: (image) => {
      if (image) {
        choose(image);
        render();
        revealChosen();
      }
      toFront();
    }
  };

  if (pending) choose(pending);
  render();
  revealChosen();
  toFront();
})();
