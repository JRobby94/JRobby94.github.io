// Portfolio site + free in-browser chatbot. No API keys, no server, no cost.
// All content comes from data/portfolio.json.
(async function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clean = (s) => String(s).replace(/\s*\(?needsInput:[^)]*\)?/g, "").trim();

  let D;
  try { D = await (await fetch("data/portfolio.json", { cache: "no-cache" })).json(); }
  catch (e) { document.body.insertAdjacentHTML("afterbegin", "<p style='padding:20px;color:#f87171'>Couldn't load data/portfolio.json. If you opened the file directly, run a local server (see README).</p>"); return; }
  const P = D.profile;
  D.projects = D.projects.filter((p) => !p.hidden); // hidden projects never reach the page or the chatbot

  // ---------- Render ----------
  $("name").textContent = P.name;
  $("headline").textContent = P.headline;
  $("tagline").textContent = P.tagline;
  $("availability").textContent = "● " + P.availability;
  $("summary").textContent = P.summary;
  $("location").textContent = P.location;
  $("emailBtn").href = "mailto:" + P.email + "?subject=" + encodeURIComponent("Project inquiry from your portfolio");
  $("githubBtn").href = P.github;
  $("upworkBtn").href = P.upwork;
  $("year").textContent = new Date().getFullYear();
  $("why").innerHTML = D.whyMe.map((w) => `<li><strong>${esc(w.title)}</strong><span>${esc(clean(w.text))}</span></li>`).join("");
  $("servicesList").innerHTML = D.services.map((s) => `<li>${esc(s)}</li>`).join("");
  $("skillsList").innerHTML = D.skills.map((g) => `<div class="skill-group"><h4>${esc(g.group)}</h4><div class="tags">${g.items.map((i) => `<span class="tag">${esc(i)}</span>`).join("")}</div></div>`).join("");
  const C = D.certifications;
  $("certList").innerHTML = C.items.map((c) => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener"><span class="seal" aria-hidden="true">✓</span><span><strong>${esc(c.name)}</strong><span class="muted">${esc(C.issuer)} completion badge, ${esc(c.issued)}</span><span class="more">Verify badge →</span></span></a></li>`).join("");
  $("certNote").textContent = C.note;
  $("howList").innerHTML = D.howIWork.map((h) => `<li>${esc(h)}</li>`).join("");
  // Timeline entries still marked needsInput are hidden on the live site until filled in.
  const tl = D.timeline.filter((t) => !t.needsInput);
  $("timeline").innerHTML = tl.length ? tl.map((t) => `<li><div class="when">${esc(t.when)}</div><strong>${esc(t.what)}</strong><div class="muted">${esc(t.detail)}</div></li>`).join("")
    : `<li><span class="muted">Timeline coming soon.</span></li>`;

  const cats = ["All", ...new Set(D.projects.flatMap((p) => p.categories))];
  let active = "All";
  function renderFilters() {
    $("filters").innerHTML = cats.map((c) => `<button class="${c === active ? "on" : ""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  }
  function renderGrid() {
    const list = D.projects.filter((p) => active === "All" || p.categories.includes(active));
    $("grid").innerHTML = list.map((p) => `
      <article class="card ${p.featured && active === "All" ? "featured" : ""}" tabindex="0" data-id="${p.id}">
        ${p.images ? `<img class="thumb" src="${esc(p.thumb || p.images[0].src)}" alt="${esc(p.images[0].alt)}" loading="lazy">` : ""}
        <div>${p.featured ? '<span class="badge star">★ Featured</span>' : ""}<span class="badge status">${esc(p.status)}</span></div>
        <h3>${esc(p.title)}</h3>
        <p class="sub">${esc(p.subtitle)}</p>
        <p>${esc(p.summary)}</p>
        <div class="tags">${p.stack.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</div>
        <span class="more">View details →</span>
      </article>`).join("");
  }
  renderFilters(); renderGrid();
  $("filters").onclick = (e) => { if (e.target.dataset.c) { active = e.target.dataset.c; renderFilters(); renderGrid(); } };

  function openProject(id) {
    const p = D.projects.find((x) => x.id === id); if (!p) return;
    $("modalBody").innerHTML = `
      <span class="badge status">${esc(p.status)}</span>
      <h3>${esc(p.title)}</h3><p class="muted">${esc(p.subtitle)}</p>
      ${p.images ? `<div class="gallery">${p.images.map((i) => `<figure><img src="${esc(i.src)}" alt="${esc(i.alt)}" loading="lazy"><figcaption>${esc(i.alt)}</figcaption></figure>`).join("")}</div>` : ""}
      <h4>The problem</h4><p>${esc(p.problem)}</p>
      <h4>What I built</h4><ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
      ${p.tools ? `<h4>Tools exposed to Claude</h4><div class="tags">${p.tools.map((t) => `<code class="tag">${esc(t)}</code>`).join("")}</div>` : ""}
      <h4>Stack</h4><div class="tags">${p.stack.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</div>
      ${p.link ? `<p style="margin-top:20px"><a class="btn btn-sm" href="${esc(p.link)}" target="_blank" rel="noopener">${p.link.includes("upwork") ? "View on Upwork" : "View code"}</a></p>` : ""}`;
    $("modal").showModal();
  }
  $("grid").onclick = (e) => { const c = e.target.closest(".card"); if (c) openProject(c.dataset.id); };
  $("grid").onkeydown = (e) => { if (e.key === "Enter") { const c = e.target.closest(".card"); if (c) openProject(c.dataset.id); } };
  $("modalClose").onclick = () => $("modal").close();
  $("modal").onclick = (e) => { if (e.target === $("modal")) $("modal").close(); };

  // ---------- Chatbot (in-browser, answers only from portfolio.json) ----------
  const STOP = new Set("a an the is are was were do does did has have had he his him jacob jake robinson you your i me my can could would will what which who how about any some of to in on for with and or it this that there be any tell show list know".split(" "));
  const SYN = { bot: "trading", bots: "trading", stock: "trading", stocks: "trading", crypto: "trading", backtest: "backtesting", backtests: "backtesting",
    ai: "ai", llm: "ai", llms: "ai", claude: "ai", gpt: "ai", chatbot: "ai", mcp: "mcp", rag: "rag", database: "sql", databases: "sql", postgres: "postgresql",
    api: "api", apis: "api", frontend: "react", ui: "react", desktop: "tauri", deploy: "deployment", deployed: "deployment", hosting: "deployment",
    pdf: "pdf", pdfs: "pdf", machine: "ml", learning: "ml", ml: "ml", reports: "report", seo: "seo", test: "testing", tests: "testing", tested: "testing", secure: "security", safety: "security", injection: "security" };
  const norm = (w) => SYN[w] || (w.length > 4 ? w.replace(/(ations?|ates?|ated|ating|ions?|ing|ies|es|ed|s|y|e)$/, "") : w);
  const toks = (s) => String(s).toLowerCase().replace(/[^a-z0-9+#.\s]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)).map(norm).filter((w) => w.length > 1);

  // Build searchable chunks
  const chunks = [];
  D.projects.forEach((p) => {
    const head = `${p.title} (${p.status}): `;
    chunks.push({ text: head + p.summary, extra: [p.subtitle, ...p.stack, ...p.categories].join(" "), project: p, weight: p.featured ? 1.2 : 1 });
    p.highlights.forEach((h) => chunks.push({ text: `${p.title}: ${h}`, extra: p.stack.join(" ") + " " + p.categories.join(" "), project: p, weight: 1 }));
  });
  D.skills.forEach((g) => chunks.push({ text: `${g.group}: ${g.items.join(", ")}.`, extra: g.group, weight: 0.9 }));
  D.howIWork.forEach((h) => chunks.push({ text: h, extra: "process workflow approach", weight: 0.8 }));
  D.whyMe.forEach((w) => chunks.push({ text: `${w.title}: ${clean(w.text)}`, extra: "experience background business owner", weight: 0.9 }));
  chunks.push({ text: P.summary, extra: "summary background experience self-taught", weight: 0.8 });
  chunks.forEach((c) => { c.set = new Set(toks(c.text)); c.extraSet = new Set(toks(c.extra || "")); if (c.project) c.titleSet = new Set(toks(c.project.title)); });

  const contactLine = `You can reach Jacob at ${P.email}, or hire him through Upwork (link at the bottom of the page).`;
  const intents = [
    { re: /\b(contact|email|reach|hire|phone|call|get in touch)\b/i, a: () => contactLine },
    { re: /\bupwork\b/i, a: () => `Jacob is on Upwork (identity verified): ${P.upwork}` },
    { re: /\b(certs?|certified|certifications?|badges?|credentials?|academy)\b/i, a: () => `Jacob has earned these ${C.issuer} completion badges:\n` + C.items.map((c) => `• ${c.name} (${c.issued})`).join("\n") + `\n${C.note} Verify links are in the Certifications section.` },
    { re: /\b(rate|rates|price|pricing|cost|charge|hourly|budget|quote)\b/i, a: () => `Rates aren't listed on the site; they depend on the project. ${contactLine}` },
    { re: /\b(available|availability|freelance|contract|full[- ]?time|remote|relocat)/i, a: () => `${P.availability} Based in ${P.location}. ${contactLine}` },
    { re: /\b(all|list|what) (of )?(his |the )?projects?\b|\bportfolio\b|\bwhat has he built\b/i,
      a: () => "Here's what's on the portfolio:\n" + D.projects.map((p) => `• ${p.title} (${p.status}): ${p.subtitle}`).join("\n") + "\nClick any project card for details." },
    { re: /\b(skills?|tech stack|technologies|languages|tools does)\b/i, a: () => D.skills.map((g) => `• ${g.group}: ${g.items.join(", ")}`).join("\n") },
    { re: /\b(hi|hello|hey|yo)\b/i, a: () => "Hi! Ask me anything about Jacob's projects, skills, or availability." },
  ];

  function answer(q) {
    for (const it of intents) if (it.re.test(q)) return it.a();
    // "Does he know X?" style: direct skill match
    const allSkills = D.skills.flatMap((g) => g.items.map((i) => ({ i, g: g.group })));
    const qt = toks(q);
    if (!qt.length) return "Could you rephrase that? Try asking about a project, a technology, or availability.";
    const scored = chunks.map((c) => {
      let s = 0; qt.forEach((t) => { if (c.set.has(t)) s += 1; else if (c.extraSet.has(t)) s += 0.6; if (c.titleSet && c.titleSet.has(t)) s += 0.5; });
      return { c, s: (s / Math.sqrt(qt.length)) * c.weight };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
    if (!scored.length || scored[0].s < 0.5) {
      return `I can only answer from what's on this portfolio, and I don't see that here. ${contactLine}`;
    }
    const top = scored.slice(0, 4).filter((x) => x.s >= scored[0].s * 0.6);
    const lines = [...new Set(top.map((x) => x.c.text))];
    const proj = top.find((x) => x.c.project)?.c.project;
    const skillHit = allSkills.filter((s) => qt.some((t) => toks(s.i).includes(t)));
    let out = "";
    if (skillHit.length && /\b(know|use|experience|work with|familiar)\b/i.test(q)) out += `Yes, ${skillHit.map((s) => s.i).join(", ")} ${skillHit.length > 1 ? "are" : "is"} on his skills list.\n`;
    out += lines.map((l) => "• " + l).join("\n");
    if (proj) out += `\n\nWant more? Open the "${proj.title}" card in Projects.`;
    return out;
  }

  const log = $("chatLog");
  function add(text, who) { const d = document.createElement("div"); d.className = "msg " + who; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; }
  function openChat() { $("chat").hidden = false; $("chatFab").hidden = true; if (!log.children.length) add("Hi! I can answer questions about Jacob's projects, skills, and availability, using only what's on this site.", "bot"); $("chatInput").focus(); }
  $("chatFab").onclick = openChat; $("openChatHero").onclick = openChat;
  $("chatClose").onclick = () => { $("chat").hidden = true; $("chatFab").hidden = false; };
  const sugg = ["What is Ledgerly?", "What certifications does he have?", "Has he built trading bots?", "Is he available for contracts?"];
  $("chips").innerHTML = sugg.map((s) => `<button type="button">${esc(s)}</button>`).join("");
  $("chips").onclick = (e) => { if (e.target.tagName === "BUTTON") ask(e.target.textContent); };
  function ask(q) { q = q.trim().slice(0, 500); if (!q) return; add(q, "user"); setTimeout(() => add(answer(q), "bot"), 250); }
  $("chatForm").onsubmit = (e) => { e.preventDefault(); ask($("chatInput").value); $("chatInput").value = ""; };

  window.__portfolioAnswer = answer; // for testing
})();
