// Achievement Log — a personal dashboard for tracking engineering achievements.
// Data is saved in the browser's localStorage (versioned schema). Export / Import
// moves it between devices. Works offline as an installable PWA when served over HTTPS.
(() => {
  "use strict";

  // ---------- constants ----------
  const STORAGE_KEY = "achievement-log-v1";
  const THEME_KEY = "achievement-log-theme";
  const SCHEMA_VERSION = 2;
  const CATS = ["Internship / Job", "Project", "Hackathon / Competition", "Award / Scholarship", "Certification / Course", "Open Source", "Research / Publication", "Leadership / Club", "Talk / Workshop"];
  const COLORS = { "Internship / Job": "#5f9fa0", "Project": "#6f8ba6", "Hackathon / Competition": "#8580b3", "Award / Scholarship": "#c99b3e", "Certification / Course": "#6f9e8e", "Open Source": "#4f6476", "Research / Publication": "#9d7fa8", "Leadership / Club": "#7a97b0", "Talk / Workshop": "#8a9aa8" };
  const SHORT = { "Internship / Job": "Internship", "Project": "Projects", "Hackathon / Competition": "Hackathons", "Award / Scholarship": "Awards", "Certification / Course": "Certs", "Open Source": "Open source", "Research / Publication": "Research", "Leadership / Club": "Leadership", "Talk / Workshop": "Talks" };
  const ICON = {
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 6l-2 12"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    star: '<path d="m12 4 2.4 5 5.6.6-4.2 3.8 1.2 5.5L12 16l-5 2.9 1.2-5.5L4 9.6 9.6 9z"/>'
  };

  // Readiness checks: what makes an entry "portfolio ready".
  const CHECKS = [
    { label: "a longer impact statement", gap: "need a longer impact statement", test: (a) => (a.impact || "").length >= 40 },
    { label: "numbers in the impact", gap: "have no numbers in the impact", test: (a) => /\d/.test(a.impact || "") },
    { label: "at least 3 skills", gap: "list fewer than 3 skills", test: (a) => (a.skills || []).length >= 3 },
    { label: "a proof link", gap: "have no proof link", test: (a) => /^https?:\/\//.test(a.link || "") },
    { label: "a date", gap: "have no date", test: (a) => !!a.date },
    { label: "a detailed story", gap: "need a fuller story", test: (a) => (a.details || "").length >= 40 },
    { label: "the items in “Still to add”", gap: "still have items in “Still to add”", test: (a) => !(a.todo || "").trim() }
  ];

  // ---------- helpers ----------
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ic = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
  const safeLink = (u) => (typeof u === "string" && /^https?:\/\//.test(u) ? u : "");
  const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
  const score = (a) => Math.round((CHECKS.filter((c) => c.test(a)).length / CHECKS.length) * 100);
  const scoreClass = (n) => (n >= 80 ? "high" : n >= 50 ? "mid" : "low");

  function fmtDate(d) {
    if (!d) return "No date";
    const [y, m] = d.split("-");
    const mm = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m - 1];
    return mm ? `${mm} ${y}` : y;
  }

  // Make sure every record has the right fields and types (protects against bad imports).
  function normalize(a) {
    const str = (v, max = 5000) => (typeof v === "string" ? v.slice(0, max) : "");
    return {
      id: str(a.id, 100) || newId(),
      title: str(a.title, 200),
      category: CATS.includes(a.category) ? a.category : "Project",
      date: /^\d{4}-\d{2}-\d{2}$/.test(a.date || "") ? a.date : "",
      org: str(a.org, 200),
      status: a.status === "In progress" ? "In progress" : "Done",
      impact: str(a.impact),
      skills: Array.isArray(a.skills) ? a.skills.map((s) => str(s, 60).trim()).filter(Boolean).slice(0, 40) : [],
      link: str(a.link, 500),
      details: str(a.details, 20000),
      todo: str(a.todo, 500),
      onPortfolio: !!a.onPortfolio,
      updatedAt: typeof a.updatedAt === "number" ? a.updatedAt : Date.now()
    };
  }

  // ---------- storage (versioned) ----------
  function loadItems() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // v1 stored a bare array; v2 stores { version, items, savedAt }.
        const list = Array.isArray(parsed) ? parsed : parsed.items;
        if (Array.isArray(list)) return list.filter((a) => a && a.title).map(normalize);
      }
    } catch (e) { /* unavailable or corrupt: fall back to seed */ }
    return (window.SEED_ACHIEVEMENTS || []).map(normalize);
  }
  function saveItems() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: SCHEMA_VERSION, savedAt: new Date().toISOString(), items })); }
    catch (e) { toast("Couldn't save in this browser"); }
  }

  // ---------- state ----------
  let items = loadItems();
  let cat = "All";
  let skill = "";
  let viewMode = "list";
  let confirmDel = null;
  let editing = null;
  const deleted = []; // undo stack
  const open = new Set();

  $("f_category").innerHTML = CATS.map((c) => `<option>${esc(c)}</option>`).join("");
  const hour = new Date().getHours();
  $("greet").textContent = hour < 12 ? "Good morning!" : hour < 17 ? "Good afternoon!" : "Good evening!";

  // ---------- toast with optional action ----------
  function toast(msg, actionLabel, action) {
    const t = $("toast"), btn = $("toastAct");
    $("toastMsg").textContent = msg;
    btn.hidden = !actionLabel;
    btn.textContent = actionLabel || "";
    btn.onclick = action ? () => { action(); t.classList.remove("show"); } : null;
    t.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove("show"), actionLabel ? 6000 : 2200);
  }

  // ---------- theme ----------
  const THEMES = ["auto", "light", "dark"];
  let theme = "auto";
  try { theme = localStorage.getItem(THEME_KEY) || "auto"; } catch (e) { /* ignore */ }
  function applyTheme() {
    if (theme === "auto") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    $("themeBtn").textContent = "Theme: " + theme[0].toUpperCase() + theme.slice(1);
  }
  $("themeBtn").addEventListener("click", () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
    applyTheme();
  });
  applyTheme();

  // ---------- filtering + sorting ----------
  function view() {
    const q = $("q").value.trim().toLowerCase();
    const st = $("status").value;
    let list = items.filter((a) => cat === "All" || a.category === cat);
    if (skill) list = list.filter((a) => a.skills.some((s) => s.toLowerCase() === skill.toLowerCase()));
    if (st === "star") list = list.filter((a) => a.onPortfolio);
    else if (st === "incomplete") list = list.filter((a) => score(a) < 80);
    else if (st !== "all") list = list.filter((a) => a.status === st);
    if (q) list = list.filter((a) => [a.title, a.org, a.impact, a.details, a.skills.join(" "), a.category].join(" ").toLowerCase().includes(q));
    const s = $("sort").value;
    list.sort((a, b) => {
      if (s === "az") return a.title.localeCompare(b.title);
      if (s === "ready") return score(a) - score(b);
      const da = a.date, dbb = b.date;
      if (!da && !dbb) return b.updatedAt - a.updatedAt;
      if (!da) return 1;
      if (!dbb) return -1;
      return s === "old" ? da.localeCompare(dbb) : dbb.localeCompare(da);
    });
    return list;
  }

  // ---------- rendering ----------
  function renderOverview() {
    const n = items.length;
    const proj = items.filter((a) => a.category === "Project").length;
    const prog = items.filter((a) => a.status === "In progress").length;
    const port = items.filter((a) => a.onPortfolio).length;
    const tiles = [
      ["s1", "trophy", "Total logged", n, "across every category"],
      ["s2", "code", "Projects", proj, "built or in the works"],
      ["s3", "clock", "In progress", prog, "still being built"],
      ["s4", "star", "On portfolio", port, "starred to show off"]
    ];
    $("stats").innerHTML = tiles.map((t) => `<div class="stat ${t[0]}"><div class="ic">${ic(t[1])}</div><span>${t[2]}</span><b>${t[3]}</b><small>${t[4]}</small></div>`).join("");
    $("greetSub").textContent = n ? `You've logged ${n} achievement${n === 1 ? "" : "s"}. ${prog ? prog + " still in progress. " : ""}Keep going.` : "Your log is empty. Add your first win below.";

    // Portfolio readiness: average score of starred entries (or all, if none starred).
    const base = port ? items.filter((a) => a.onPortfolio) : items;
    const avg = base.length ? Math.round(base.reduce((t, a) => t + score(a), 0) / base.length) : 0;
    $("readyTxt").textContent = base.length ? avg + "%" : "–";
    $("readyFill").style.width = avg + "%";
    const gaps = CHECKS.map((c) => ({ c, k: base.filter((a) => !c.test(a)).length })).sort((x, y) => y.k - x.k);
    $("readyHint").textContent = gaps[0] && gaps[0].k ? `Biggest gap: ${gaps[0].k} ${port ? "starred " : ""}entr${gaps[0].k === 1 ? "y" : "ies"} ${gaps[0].c.gap}.` : base.length ? "Every entry is portfolio-ready." : "";

    const used = CATS.filter((c) => items.some((a) => a.category === c));
    const max = Math.max(1, ...used.map((c) => items.filter((a) => a.category === c).length));
    $("bars").innerHTML = used.length
      ? used.map((c) => {
          const k = items.filter((a) => a.category === c).length;
          return `<div><b>${k}</b><span class="col"><i style="height:${Math.round((k / max) * 100)}%;background:${COLORS[c]}"></i></span><em>${esc(SHORT[c])}</em></div>`;
        }).join("")
      : `<p class="empty">No data yet</p>`;

    const sk = {};
    items.forEach((a) => a.skills.forEach((s) => { sk[s] = (sk[s] || 0) + 1; }));
    const top = Object.entries(sk).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const smax = top[0]?.[1] || 1;
    const pal = ["#5f9fa0", "#6f8ba6", "#8580b3", "#7fb6b4", "#9fb4c7"];
    $("skillrows").innerHTML = top.length
      ? top.map(([s, k], i) => `<div><button type="button" data-skill="${esc(s)}" title="Show achievements using ${esc(s)}">${esc(s)}</button><b>${k}</b><span class="track"><i style="width:${Math.round((k / smax) * 100)}%;background:${pal[i]}"></i></span></div>`).join("")
      : `<p class="empty">Add skills to see them here</p>`;

    const present = ["All", ...used];
    if (!present.includes(cat)) cat = "All";
    $("nav").innerHTML = present.map((c) => {
      const k = c === "All" ? n : items.filter((a) => a.category === c).length;
      return `<button type="button" data-cat="${esc(c)}" aria-pressed="${c === cat}"><span>${esc(c === "All" ? "All achievements" : c)}</span><span>${k}</span></button>`;
    }).join("");

    $("active").innerHTML = skill ? `<button type="button" data-clear-skill="1" aria-label="Clear skill filter">Skill: ${esc(skill)} ✕</button>` : "";
    document.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === viewMode)));
  }

  function entryHTML(a) {
    const id = esc(a.id), isOpen = open.has(a.id), link = safeLink(a.link), sc = score(a);
    const color = COLORS[a.category] || "#6f8ba6", ini = esc((SHORT[a.category] || "?").slice(0, 2));
    const missing = CHECKS.filter((c) => !c.test(a)).map((c) => c.label);
    return `<li class="entry">
      <div class="top">
        <div class="badge" style="background:${color}">${ini}</div>
        <div style="flex:1"><h4 data-toggle="${id}" tabindex="0" role="button" aria-expanded="${isOpen}">${esc(a.title)}</h4>
        <div class="meta"><span>${esc(a.category)}</span><span>${esc(fmtDate(a.date))}</span>${a.org ? `<span>${esc(a.org)}</span>` : ""}${a.status === "In progress" ? `<span class="prog">In progress</span>` : ""}<span class="score ${scoreClass(sc)}" title="Portfolio readiness">${sc}% ready</span></div></div>
        <button type="button" class="star" data-star="${id}" aria-pressed="${a.onPortfolio}" aria-label="Show on portfolio" title="${a.onPortfolio ? "On portfolio" : "Add to portfolio"}">★</button>
      </div>
      ${a.impact ? `<p class="impact">${esc(a.impact)}</p>` : ""}
      ${isOpen ? `<div class="more">
        ${a.skills.length ? `<h5>Skills &amp; tech</h5><div class="skills">${a.skills.map((s) => `<button type="button" data-skill="${esc(s)}">${esc(s)}</button>`).join("")}</div>` : ""}
        ${a.details ? `<h5>Details</h5><p class="details">${esc(a.details)}</p>` : ""}
        ${link ? `<h5>Link / proof</h5><a href="${esc(link)}" target="_blank" rel="noopener">${esc(link)}</a>` : ""}
        ${a.todo ? `<div class="todo"><b>Still to add:</b> ${esc(a.todo)}</div>` : ""}
        ${missing.length ? `<div class="todo"><b>To reach 100%, add:</b> ${esc(missing.join(" · "))}</div>` : ""}
      </div>` : ""}
      <div class="acts">
        <button type="button" class="btn" data-toggle="${id}">${isOpen ? "Show less" : "Show details"}</button>
        ${confirmDel === a.id
          ? `<button type="button" class="btn primary" data-del-yes="${id}">Yes, delete</button><button type="button" class="btn" data-del-no="1">Keep it</button>`
          : `<button type="button" class="btn" data-edit="${id}">Edit</button><button type="button" class="btn" data-dup="${id}">Duplicate</button><button type="button" class="btn" data-del="${id}">Delete</button>`}
      </div></li>`;
  }

  function render() {
    renderOverview();
    const list = view();
    if (!items.length) { $("log").innerHTML = `<li class="empty">No achievements yet. Add your first one: a project, an internship, a hackathon.</li>`; return; }
    if (!list.length) { $("log").innerHTML = `<li class="empty">Nothing matches these filters.</li>`; return; }
    if (viewMode === "timeline") {
      // Group by year, newest first; undated entries go last.
      const groups = {};
      list.forEach((a) => { const y = a.date ? a.date.slice(0, 4) : "Undated"; (groups[y] = groups[y] || []).push(a); });
      const years = Object.keys(groups).sort((x, y) => (x === "Undated" ? 1 : y === "Undated" ? -1 : y.localeCompare(x)));
      $("log").innerHTML = years.map((y) => `<li class="year">${esc(y)} · ${groups[y].length}</li>` + groups[y].map(entryHTML).join("")).join("");
    } else {
      $("log").innerHTML = list.map(entryHTML).join("");
    }
  }

  // ---------- form ----------
  function openForm(a, isCopy) {
    editing = a && !isCopy ? a.id : null;
    $("formTitle").textContent = editing ? "Edit achievement" : isCopy ? "Duplicate achievement" : "Add achievement";
    $("f_title").value = a ? a.title + (isCopy ? " (copy)" : "") : "";
    $("f_category").value = a?.category || "Project";
    $("f_date").value = a?.date || "";
    $("f_org").value = a?.org || "";
    $("f_status").value = a?.status || "Done";
    $("f_impact").value = a?.impact || "";
    $("f_skills").value = (a?.skills || []).join(", ");
    $("f_link").value = a?.link || "";
    $("f_details").value = a?.details || "";
    $("f_todo").value = a?.todo || "";
    $("f_port").checked = !!a?.onPortfolio;
    $("sheet").classList.add("open");
    $("sheet").setAttribute("aria-hidden", "false");
    $("f_title").focus();
  }
  function closeForm() {
    $("sheet").classList.remove("open");
    $("sheet").setAttribute("aria-hidden", "true");
    editing = null;
  }
  function save(e) {
    e.preventDefault();
    const data = normalize({
      id: editing || newId(), title: $("f_title").value.trim(), category: $("f_category").value, date: $("f_date").value,
      org: $("f_org").value.trim(), status: $("f_status").value, impact: $("f_impact").value.trim(),
      skills: $("f_skills").value.split(","), link: $("f_link").value.trim(), details: $("f_details").value.trim(),
      todo: $("f_todo").value.trim(), onPortfolio: $("f_port").checked, updatedAt: Date.now()
    });
    if (!data.title) { $("f_title").focus(); return; }
    if (editing) items = items.map((a) => (a.id === editing ? data : a));
    else items.push(data);
    saveItems();
    closeForm();
    render();
    toast(`Saved · ${score(data)}% portfolio-ready`);
  }

  // ---------- delete + undo ----------
  function remove(id) {
    const idx = items.findIndex((a) => a.id === id);
    if (idx < 0) return;
    deleted.push({ item: items[idx], idx });
    items.splice(idx, 1);
    confirmDel = null;
    saveItems();
    render();
    toast("Deleted", "Undo", undo);
  }
  function undo() {
    const last = deleted.pop();
    if (!last) { toast("Nothing to undo"); return; }
    items.splice(Math.min(last.idx, items.length), 0, last.item);
    saveItems();
    render();
    toast("Restored");
  }

  // ---------- portfolio tools ----------
  const starred = () => items.filter((a) => a.onPortfolio);

  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { toast("Couldn't copy here"); }
  }

  function download(filename, text, type) {
    const blob = new Blob([text], { type });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function portfolioPage(list) {
    const cards = list.map((a) => {
      const link = safeLink(a.link);
      return `<article><p class="k">${esc(a.category)} · ${esc(fmtDate(a.date))}</p><h2>${esc(a.title)}</h2>${a.org ? `<p class="o">${esc(a.org)}</p>` : ""}<p>${esc(a.impact)}</p>${a.skills.length ? `<ul>${a.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}${link ? `<a href="${esc(link)}">View proof →</a>` : ""}</article>`;
    }).join("\n");
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My Portfolio</title>
<style>body{margin:0;font:16px/1.6 system-ui,sans-serif;background:#e3ebf1;color:#2b3a4a}main{max-width:900px;margin:0 auto;padding:48px 20px}h1{font-size:40px;margin:0 0 8px}header p{color:#5d6f80;margin:0 0 32px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}article{background:#fff;border-radius:18px;padding:20px;box-shadow:0 8px 24px rgba(43,58,74,.12)}
.k{margin:0;font-size:13px;color:#3d7f86;font-weight:600}h2{font-size:19px;margin:4px 0}.o{color:#5d6f80;margin:0 0 8px;font-size:14px}ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:6px}li{background:#e3ebf1;border-radius:8px;padding:2px 8px;font-size:13px}a{color:#3d7f86;font-weight:600}</style></head>
<body><main><header><h1>My Work</h1><p>${list.length} selected achievements · generated ${esc(new Date().toLocaleDateString())}</p></header><div class="grid">
${cards}
</div></main></body></html>`;
  }

  $("copyBtn").addEventListener("click", () => {
    const list = starred();
    if (!list.length) { toast("Star some achievements first"); return; }
    copy(list.map((a) => `${a.title}\n${a.category} · ${fmtDate(a.date)}${a.org ? " · " + a.org : ""}\n${a.impact}${a.skills.length ? "\nSkills: " + a.skills.join(", ") : ""}${a.link ? "\n" + a.link : ""}`).join("\n\n"), `Copied ${list.length} achievements`);
  });
  $("bulletsBtn").addEventListener("click", () => {
    const list = starred();
    if (!list.length) { toast("Star some achievements first"); return; }
    copy(list.map((a) => `• ${a.title}: ${a.impact.replace(/\s+/g, " ").trim()}${a.skills.length ? ` (${a.skills.slice(0, 4).join(", ")})` : ""}`).join("\n"), `Copied ${list.length} resume bullets`);
  });
  $("pageBtn").addEventListener("click", () => {
    const list = starred();
    if (!list.length) { toast("Star some achievements first"); return; }
    download("portfolio.html", portfolioPage(list), "text/html");
    toast("Portfolio page downloaded");
  });
  $("exportBtn").addEventListener("click", () => {
    download(`achievements-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: SCHEMA_VERSION, exportedAt: new Date().toISOString(), items }, null, 2), "application/json");
  });
  $("importFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const list = Array.isArray(data) ? data : data.items; // accepts v1 and v2 exports
      if (!Array.isArray(list)) throw new Error("not a list");
      const before = items;
      items = list.filter((a) => a && typeof a.title === "string" && a.title.trim()).map(normalize);
      saveItems(); render();
      toast(`Imported ${items.length} achievements`, "Undo", () => { items = before; saveItems(); render(); });
    } catch { toast("That file isn't a valid achievements backup"); }
    e.target.value = "";
  });

  // ---------- events ----------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button,[data-toggle]");
    if (!t || t.closest("#toast")) return;
    const d = t.dataset;
    if (d.cat) { cat = d.cat; render(); return; }
    if (d.view) { viewMode = d.view; render(); return; }
    if (d.skill) { skill = d.skill; render(); $("log").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (d.clearSkill) { skill = ""; render(); return; }
    if (d.toggle) { open.has(d.toggle) ? open.delete(d.toggle) : open.add(d.toggle); render(); return; }
    if (d.edit) { openForm(items.find((a) => a.id === d.edit)); return; }
    if (d.dup) { openForm(items.find((a) => a.id === d.dup), true); return; }
    if (d.del) { confirmDel = d.del; render(); return; }
    if (d.delNo) { confirmDel = null; render(); return; }
    if (d.delYes) { remove(d.delYes); return; }
    if (d.star) {
      items = items.map((a) => (a.id === d.star ? { ...a, onPortfolio: !a.onPortfolio, updatedAt: Date.now() } : a));
      saveItems(); render();
    }
  });

  // Keyboard shortcuts (ignored while typing in a field).
  document.addEventListener("keydown", (e) => {
    const typing = e.target.matches("input,textarea,select");
    if (e.key === "Escape" && $("sheet").classList.contains("open")) { closeForm(); return; }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("h4[data-toggle]")) { e.preventDefault(); e.target.click(); return; }
    if (typing || $("sheet").classList.contains("open")) return;
    if (e.key === "/") { e.preventDefault(); $("q").focus(); }
    else if (e.key.toLowerCase() === "n" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); openForm(null); }
    else if (e.key.toLowerCase() === "z" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undo(); }
  });

  for (const id of ["addBtn", "addHero", "addSide"]) $(id).addEventListener("click", () => openForm(null));
  $("cancelBtn").addEventListener("click", closeForm);
  $("sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") closeForm(); });
  $("form").addEventListener("submit", save);
  $("q").addEventListener("input", render);
  $("sort").addEventListener("change", render);
  $("status").addEventListener("change", render);

  // Keep several open tabs in sync: re-read when another tab saves.
  window.addEventListener("storage", (e) => { if (e.key === STORAGE_KEY) { items = loadItems(); render(); } });

  // Offline support: register the service worker when served over HTTPS or localhost.
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline mode unavailable */ });
  }

  render();
})();
