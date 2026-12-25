const DEMOS = [
  {
    title: "01 · Split Diff, Multi-Target Auto-Attach & 1-Click Undo",
    src: "assets/videos/01-split-multitarget-undo.webm",
    poster: "assets/videos/01-poster.png",
    desc: "AMirror auto-detects your running local dev server, renders a high-contrast Before/After Split view, lets you pin multiple elements across both sides of the divider (auto-syncing them directly into Antigravity chat), inspect inline line-level code diffs, and Undo cleanly in one click.",
    tags: ["Auto-Watch", "Multi-Target Pins", "Auto-Attach to Chat", "1-Click Undo"],
  },
  {
    title: "02 · Full-Window Live Split Workbench & Full-Stack Shadow Sandbox",
    src: "assets/videos/02-live-shadow-workbench.webm",
    poster: "assets/videos/02-poster.png",
    desc: "Keep your original site completely untouched on the left while selecting multiple elements on the right mirror, proposing coordinated UI + backend edits, and testing them live inside a disposable shadow server with an in-memory DB and real-time API Inspector.",
    tags: ["Zero-Touch Proxy", "WebSocket HMR", "Shadow :memory: DB", "Live API Inspector"],
  },
  {
    title: "03 · Closed-Loop Verify UI (100✓) & Hosted Visual PR Evidence Card",
    src: "assets/videos/03-verify-ui-pr-card.webm",
    poster: "assets/videos/03-poster.png",
    desc: "Verify Desktop & Mobile health in one click (catching console errors, 4xx/5xx requests, horizontal overflow, and broken media), switch responsive viewports instantly, and export an interactive Before/After Visual PR Evidence Card hosted on Cloudflare R2.",
    tags: ["vcr_verify_ui", "Desktop + Mobile", "PR Evidence Card", "Cloudflare R2"],
  },
];

const videoEl = document.getElementById("demoVideo");
const titleEl = document.getElementById("videoTitle");
const descEl = document.getElementById("videoDesc");
const tagsEl = document.getElementById("videoTags");
const playToggle = document.getElementById("playToggle");
const replayBtn = document.getElementById("replayBtn");
const speedBtn = document.getElementById("speedBtn");
const fsBtn = document.getElementById("fsBtn");

let activeDemo = 0;
const speeds = [1, 1.25, 1.5];
let speedIdx = 0;

function selectDemo(idx) {
  activeDemo = idx;
  const item = DEMOS[idx];
  document.querySelectorAll(".demo-tab, .thumb-card").forEach((el) => {
    const isMatch = Number(el.dataset.demo) === idx;
    el.classList.toggle("active", isMatch);
    if (el.getAttribute("role") === "tab") {
      el.setAttribute("aria-selected", String(isMatch));
    }
  });
  titleEl.textContent = item.title;
  descEl.textContent = item.desc;
  tagsEl.innerHTML = item.tags.map((t) => `<span>${t}</span>`).join("");
  videoEl.poster = item.poster;
  videoEl.src = item.src;
  videoEl.playbackRate = speeds[speedIdx];
  videoEl.play().catch(() => {});
  playToggle.textContent = "⏸ Pause";
}

document.querySelectorAll(".demo-tab, .thumb-card").forEach((btn) => {
  btn.addEventListener("click", () => selectDemo(Number(btn.dataset.demo)));
});

playToggle.addEventListener("click", () => {
  if (videoEl.paused) {
    videoEl.play().catch(() => {});
    playToggle.textContent = "⏸ Pause";
  } else {
    videoEl.pause();
    playToggle.textContent = "▶ Play";
  }
});

videoEl.addEventListener("play", () => { playToggle.textContent = "⏸ Pause"; });
videoEl.addEventListener("pause", () => { playToggle.textContent = "▶ Play"; });

replayBtn.addEventListener("click", () => {
  videoEl.currentTime = 0;
  videoEl.play().catch(() => {});
});

speedBtn.addEventListener("click", () => {
  speedIdx = (speedIdx + 1) % speeds.length;
  videoEl.playbackRate = speeds[speedIdx];
  speedBtn.textContent = `${speeds[speedIdx]}×`;
});

fsBtn.addEventListener("click", () => {
  if (videoEl.requestFullscreen) videoEl.requestFullscreen();
});

// Interactive Split Slider Playground
const pgStage = document.getElementById("pgStage");
const pgBefore = document.getElementById("pgBeforeClip");
const pgDivider = document.getElementById("pgDivider");
const pgChatPill = document.getElementById("pgChatPill");
let splitPct = 50;

function setSplit(pct) {
  splitPct = Math.max(5, Math.min(95, Math.round(pct)));
  pgDivider.style.left = `${splitPct}%`;
  pgDivider.setAttribute("aria-valuenow", String(splitPct));
  pgBefore.style.clipPath = `inset(0 ${100 - splitPct}% 0 0)`;
}

function dragFromClientX(clientX) {
  const rect = pgStage.getBoundingClientRect();
  setSplit(((clientX - rect.left) / rect.width) * 100);
}

pgDivider.addEventListener("pointerdown", (e) => {
  pgDivider.setPointerCapture(e.pointerId);
  dragFromClientX(e.clientX);
});
pgDivider.addEventListener("pointermove", (e) => {
  if (pgDivider.hasPointerCapture(e.pointerId)) dragFromClientX(e.clientX);
});
pgDivider.addEventListener("dblclick", () => setSplit(50));
pgDivider.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") { e.preventDefault(); setSplit(splitPct - 5); }
  if (e.key === "ArrowRight") { e.preventDefault(); setSplit(splitPct + 5); }
});

const activePins = new Set(["1", "2"]);
function syncPins() {
  document.querySelectorAll("[data-toggle-pin]").forEach((btn) => {
    btn.classList.toggle("active", activePins.has(btn.dataset.togglePin));
  });
  document.querySelectorAll(".pg-target").forEach((el) => {
    el.classList.toggle("selected", activePins.has(el.dataset.pin));
  });
  const count = activePins.size;
  pgChatPill.textContent =
    count === 0
      ? "Click chips below to attach targets"
      : count === 1
        ? "✦ AMirror: 1 target synced to chat"
        : `✦ AMirror: ${count} targets synced to chat`;
}

document.querySelectorAll("[data-toggle-pin]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.togglePin;
    if (activePins.has(id)) activePins.delete(id);
    else activePins.add(id);
    syncPins();
  });
});
syncPins();

// Multi-Host Install Tabs
const INSTALL_SNIPPETS = {
  antigravity: {
    code: `git clone https://github.com/soliluqoy/amirror.git
cd amirror
npm install
npm run build
powershell -ExecutionPolicy Bypass -File scripts/install-antigravity.ps1`,
    note: "Installs the native Antigravity Side Pane & Sidebar MCP App, lifecycle hooks, and skill into ~/.gemini/config/plugins/amirror. Pass -NoHooks for hook-free mode.",
  },
  claude: {
    code: `git clone https://github.com/soliluqoy/amirror.git
cd amirror && npm install && npm run build
node scripts/amirror-cli.mjs init --host claude`,
    note: "Prints the exact `claude mcp add amirror` command wired to your local build with zero hardcoded paths.",
  },
  codex: {
    code: `git clone https://github.com/soliluqoy/amirror.git
cd amirror && npm install && npm run build
powershell -ExecutionPolicy Bypass -File scripts/install-desktop.ps1`,
    note: "Stages a self-contained runtime snapshot and registers AMirror in your local Codex Desktop plugin marketplace.",
  },
  cursor: {
    code: `git clone https://github.com/soliluqoy/amirror.git
cd amirror && npm install && npm run build
node scripts/amirror-cli.mjs init --host cursor`,
    note: "Generates the portable mcpServers JSON snippet ready to paste into ~/.cursor/mcp.json.",
  },
  cli: {
    code: `# Launch the zero-touch Full-Stack Split Workbench
node scripts/amirror-cli.mjs live . --url http://127.0.0.1:5173

# Run closed-loop Desktop + Mobile UI Verification (CI-ready)
node scripts/amirror-cli.mjs verify . --url http://127.0.0.1:5173

# Export & publish a live Visual PR Evidence Card to Cloudflare R2
node scripts/amirror-cli.mjs pr-card . --publish`,
    note: "Use AMirror directly from any terminal or CI pipeline, with live PR Cards hosted on Cloudflare Workers + R2.",
  },
};

const installCodeEl = document.getElementById("installCode");
const installNoteEl = document.getElementById("installNote");

document.querySelectorAll(".itabs").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".itabs").forEach((t) => t.classList.toggle("active", t === tab));
    const data = INSTALL_SNIPPETS[tab.dataset.host];
    installCodeEl.textContent = data.code;
    installNoteEl.textContent = data.note;
  });
});

// Copy Buttons
document.querySelectorAll(".copy-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const target = document.getElementById(btn.dataset.copy);
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target.textContent.trim());
      btn.textContent = "✓ Copied";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("copied");
      }, 1600);
    } catch {
      btn.textContent = "Select & Copy";
    }
  });
});
