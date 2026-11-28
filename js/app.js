/* PhysModel 360 — sahifalar, tillar (uz/ru/en), demolar.
 * Ma’lumotlar: js/data.js (uz) va js/i18n.js (ru, en, interfeys).
 */
(function () {
  const D = window.PM360, I = window.PM360_I18N;
  const app = document.getElementById("app");
  const G = 9.8;
  let lang = "uz";
  let cur = {p: "", a: undefined, s: undefined};
  let searchQ = "";

  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const pad = n => String(n + 1).padStart(2, "0");
  const fmt = (x, d = 2) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");

  /* ---------- tarjima yordamchilari ---------- */
  function T(k, v) {
    let s = (I[lang].ui[k] !== undefined ? I[lang].ui[k] : I.uz.ui[k]) || k;
    if (v) for (const x in v) s = s.split("{" + x + "}").join(v[x]);
    return s;
  }
  const secT = j => lang === "uz" ? D.sections[j].t : I[lang].secs[j].t;
  const secV = j => lang === "uz" ? D.sections[j].v : I[lang].secs[j].v;
  const topT = i => lang === "uz" ? D.topics[i].t : I[lang].tops[i];
  const catN = c => lang === "uz" ? c.n : ((I[lang].cats[c.k] || {}).n || c.n);
  const catV = c => lang === "uz" ? c.v : ((I[lang].cats[c.k] || {}).v || c.v);
  const fN = f => lang === "uz" ? f.n : (I[lang].fn[f.f] || f.n);
  const tl = k => lang === "uz" ? k : (I[lang].tl[k] || k);
  const paras = (i, j) => {
    if (lang === "uz") return (D.topics[i].m && D.topics[i].m[j]) || [];
    const tp = (I[lang].tp || {})[i];
    if (tp && tp.m && tp.m[j]) return tp.m[j];
    return (i === 0 && I[lang].m1[j]) || [];
  };
  const CATS = () => D.categories;
  const catOf = i => D.categories.find(c => c.k === D.topicCat[i]);
  const VIDEO_SEC = D.sections.findIndex(s => s.t === "Videodarslar");

  function questionsFor(m) {
    const set = m && m.questions ? "t" : "g";
    const src = m && m.questions ? m.questions : D.questions;
    return src.map((x, idx) => {
      const tr = lang === "uz" ? x : I[lang].qs[set][idx];
      return {q: tr.q, o: tr.o, a: x.a, topic: tl(x.topic)};
    });
  }
  const formulasFor = m => (m && m.formulas) || D.formulas;

  /* ---------- SAHIFALAR ---------- */
  function home() {
    return `<section class="hero">
      <span class="badge">${T("hero_badge")}</span>
      <h1>${T("hero_a")} <span class="grad">${T("hero_grad")}</span> ${T("hero_b")}</h1>
      <p class="lead">${T("lead")}</p>
      <div class="cta">
        <a class="btn primary" data-go="mavzu/0">${T("cta_start")}</a>
        <a class="btn ghost" data-go="kat/mex">${T("cta_mex")}</a>
      </div>
    </section>
    <div class="sec-head"><h2>${T("sec_title")}</h2><p class="muted">${T("sec_sub")}</p></div>
    <div class="cards">${CATS().map(c => {
      const n = D.topicCat.filter(k => k === c.k).length;
      return `<a class="card" data-go="kat/${c.k}" style="--accent:${c.c}">
        <div class="card-top"><span class="ico">${c.i}</span><span class="pill">${T("cat_count", {n})}</span></div>
        <h3>${esc(catN(c))}</h3><p class="muted">${esc(catV(c))}</p>
        <span class="more">${T("cat_open")}</span></a>`;
    }).join("")}</div>`;
  }

  function category(k) {
    const c = CATS().find(x => x.k === k);
    if (!c) return notFound();
    const idx = D.topics.map((m, i) => i).filter(i => D.topicCat[i] === k);
    return `<a class="back" data-go="">${T("back_home")}</a>
      <h2>${c.i} ${esc(catN(c))}</h2><p class="muted">${esc(catV(c))}</p>${topicList(idx)}`;
  }

  function topicList(idx) {
    if (!idx.length) return `<p class="muted">${T("no_topics")}</p>`;
    return `<ul class="rows">${idx.map(i => {
      const h = D.topics[i].h;
      return `<li><a data-go="mavzu/${i}"><span class="n">${pad(i)}</span>
        <span><strong>${esc(topT(i))}</strong></span>
        <span class="hours">${h ? T("hours", {h}) : T("hours_none")}</span></a></li>`;
    }).join("")}</ul>`;
  }

  function search(q) {
    const s = q.trim().toLowerCase();
    const idx = D.topics.map((m, i) => i).filter(i => topT(i).toLowerCase().includes(s));
    return `<h2>${T("search_h")}</h2><p class="muted">${T("search_count", {q: esc(q), n: idx.length})}</p>${topicList(idx)}`;
  }

  function topic(i) {
    const m = D.topics[i];
    if (!m) return notFound();
    const color = catOf(i).c;
    const tiles = D.sections.map((s, j) => `<a class="card sec" data-go="mavzu/${i}/${j}" style="--accent:${color}">
      <div class="card-top"><span class="ico num">${pad(j)}</span></div>
      <h3>${esc(secT(j))}</h3><p class="muted">${esc(secV(j))}</p>
      <span class="more">${T("open")}</span></a>`).join("");
    return `<a class="back" data-go="kat/${D.topicCat[i]}">← ${esc(catN(catOf(i)))}</a>
      <h2>${esc(topT(i))}</h2>
      <p class="muted">${m.h ? T("hours", {h: m.h}) : T("hours_none")} · ${T("sections_count", {n: D.sections.length})}</p>
      <div class="cards">${tiles}</div>`;
  }

  const INFO_SEC = D.sections.findIndex(s => s.t === "Infografikalar");
  const STEAM_TASK_SEC = D.sections.findIndex(s => s.t === "STEAM topshiriqlari");
  const APP_SEC = D.sections.findIndex(s => s.t === "Amaliy ahamiyati");

  // Boshqa mavzular: data.js dagi apps (SVG chizma + izoh)
  function appsKit(i) {
    const tp = lang === "uz" ? null : (I[lang].tp || {})[i];
    const base = D.topics[i].apps || [];
    const A = base.map((x, k) => (tp && tp.apps && tp.apps[k]) ? {t: tp.apps[k].t, c: tp.apps[k].c, svg: x.svg} : x);
    if (!A.length) return "";
    return `<div class="tiles">${A.map(x => `<div class="tile" style="--accent:#C9A227">
      <svg viewBox="0 0 240 130" width="100%" role="img" aria-label="${esc(x.t)}">${x.svg}</svg>
      <div class="tn">${esc(x.t)}</div>
      <p class="muted small">${esc(x.c)}</p></div>`).join("")}</div>`;
  }

  // Amaliy ahamiyati: sohalar bo‘yicha chizmalar (SVG) va izohlar
  function appKit() {
    const scenes = [
      {k: "1", svg: '<rect x="0" y="100" width="240" height="30" fill="#E4D6B4"/><rect x="50" y="70" width="110" height="28" rx="8" fill="#C9A227"/><rect x="72" y="52" width="60" height="22" rx="6" fill="#D98E04"/><circle cx="80" cy="102" r="10" fill="#3A2E1C"/><circle cx="142" cy="102" r="10" fill="#3A2E1C"/><line x1="180" y1="84" x2="222" y2="84" stroke="#A0522D" stroke-width="3"/><polygon points="222,84 213,79 213,89" fill="#A0522D"/>'},
      {k: "2", svg: '<rect x="0" y="0" width="240" height="130" fill="rgba(201,162,39,.08)"/><line x1="10" y1="110" x2="230" y2="110" stroke="#3A2E1C" stroke-width="2"/><circle cx="120" cy="40" r="8" fill="#3A2E1C"/><line x1="120" y1="48" x2="120" y2="80" stroke="#3A2E1C" stroke-width="4"/><line x1="120" y1="58" x2="140" y2="70" stroke="#3A2E1C" stroke-width="3"/><line x1="120" y1="58" x2="102" y2="70" stroke="#3A2E1C" stroke-width="3"/><line x1="120" y1="80" x2="140" y2="108" stroke="#3A2E1C" stroke-width="3"/><line x1="120" y1="80" x2="104" y2="108" stroke="#3A2E1C" stroke-width="3"/><text x="170" y="30" class="lbl">100 m</text>'},
      {k: "3", svg: '<rect x="70" y="10" width="100" height="110" fill="#FFFCF3" stroke="#3A2E1C" stroke-width="2"/><rect x="95" y="60" width="50" height="40" fill="#C9A227"/><line x1="200" y1="105" x2="200" y2="40" stroke="#A0522D" stroke-width="3"/><polygon points="200,34 193,48 207,48" fill="#A0522D"/>'},
      {k: "4", svg: '<line x1="10" y1="112" x2="230" y2="112" stroke="#3A2E1C" stroke-width="2"/><line x1="10" y1="118" x2="230" y2="118" stroke="#3A2E1C" stroke-width="2"/><rect x="20" y="60" width="160" height="44" rx="6" fill="#C9A227"/><rect x="34" y="68" width="22" height="16" fill="#FFFCF3"/><rect x="64" y="68" width="22" height="16" fill="#FFFCF3"/><rect x="94" y="68" width="22" height="16" fill="#FFFCF3"/><rect x="124" y="68" width="22" height="16" fill="#FFFCF3"/><text x="110" y="50" class="lbl">90 km/h</text>'}];
    return `<div class="tiles">${scenes.map(sc => `<div class="tile" style="--accent:#C9A227">
      <svg viewBox="0 0 240 130" width="100%" role="img" aria-label="${esc(T("app_" + sc.k))}">${sc.svg}</svg>
      <div class="tn">${esc(T("app_" + sc.k))}</div>
      <p class="muted small">${esc(T("app_" + sc.k + "c"))}</p></div>`).join("")}</div>
      <p class="muted">${T("app_video")}</p>`;
  }


  // STEAM topshiriqlari: maket uchun jihozlar (SVG rasmlar)
  function steamKit() {
    const ticks = [12, 20, 28, 36, 44, 52, 60, 68].map(x => `<line x1="${x}" y1="34" x2="${x}" y2="42" stroke="#3A2E1C" stroke-width="1.5"/>`).join("");
    const K = [
      {n: "eq_ramp", svg: '<polygon points="8,70 72,70 72,20" fill="rgba(201,162,39,.15)" stroke="#3A2E1C" stroke-width="3"/>'},
      {n: "eq_cart", svg: '<rect x="20" y="36" width="40" height="16" rx="4" fill="#C9A227"/><rect x="28" y="28" width="18" height="9" rx="2" fill="#D98E04"/><circle cx="28" cy="56" r="5" fill="#3A2E1C"/><circle cx="52" cy="56" r="5" fill="#3A2E1C"/>'},
      {n: "eq_watch", svg: '<circle cx="40" cy="44" r="22" fill="#FFFCF3" stroke="#3A2E1C" stroke-width="3"/><line x1="40" y1="44" x2="40" y2="30" stroke="#D98E04" stroke-width="3" stroke-linecap="round"/><rect x="34" y="12" width="12" height="6" fill="#3A2E1C"/>'},
      {n: "eq_protr", svg: '<path d="M10 66 A30 30 0 0 1 70 66 Z" fill="rgba(201,162,39,.2)" stroke="#3A2E1C" stroke-width="2"/><line x1="40" y1="66" x2="40" y2="30" stroke="#3A2E1C" stroke-width="1.5"/>'},
      {n: "eq_ruler", svg: `<rect x="8" y="34" width="64" height="14" fill="#FFFCF3" stroke="#3A2E1C" stroke-width="2"/>${ticks}`}
    ];
    return `<div class="tiles">${K.map(k => `<div class="tile" style="--accent:#C9A227">
      <svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">${k.svg}</svg>
      <div class="tn">${esc(T(k.n))}</div></div>`).join("")}</div>`;
  }

  const LAB_SEC = D.sections.findIndex(s => s.t === "Virtual laboratoriya");
  const notes = {};   // o‘quvchi xulosalari (sahifa yangilanganda saqlanadi)

  // Infografika: kattaliklar belgilari va grafiklar (kinematika)
  function infographic() {
    const tile = (sym, name, unit, form, c) => `<div class="tile" style="--accent:${c}">
      <div class="sym">${sym}</div><div class="tn">${esc(name)}</div><div class="tu">${esc(unit)}</div><code>${form}</code></div>`;
    const graph = (title, path, xl, yl) => `<figure class="gfx"><figcaption>${esc(title)}</figcaption>
      <svg viewBox="0 0 320 240" role="img" aria-label="${esc(title)}">
        <line x1="50" y1="200" x2="300" y2="200" class="ax"/><line x1="50" y1="200" x2="50" y2="20" class="ax"/>
        <path d="${path}" class="curve"/>
        <text x="298" y="222" class="lbl">${esc(xl)}</text><text x="8" y="16" class="lbl">${esc(yl)}</text>
      </svg></figure>`;
    return `<div class="infog">
      <div class="tiles">
        ${tile("s", T("inf_s"), T("inf_unit_s"), "s = v · t", "#C9A227")}
        ${tile("v", T("inf_v"), T("inf_unit_v"), "v = s / t", "#D98E04")}
        ${tile("a", T("inf_a"), T("inf_unit_a"), "a = (v − v₀) / t", "#A8703A")}
      </div>
      <div class="graphs">
        ${graph(T("inf_gs_u"), "M50 200 L290 40", T("inf_ax_t"), T("inf_ax_s"))}
        ${graph(T("inf_gv_u"), "M50 90 L290 90", T("inf_ax_t"), T("inf_ax_v"))}
        ${graph(T("inf_gs_a"), "M50 200 Q110 200 290 40", T("inf_ax_t"), T("inf_ax_s"))}
        ${graph(T("inf_gv_a"), "M50 200 L290 50", T("inf_ax_t"), T("inf_ax_v"))}
      </div></div>`;
  }

  // Virtual laboratoriya: mavzu, maqsad, jihozlar, tartib (jadval demo ichida)
  function labReport() {
    const L = lang === "uz" ? I.uz.lab0 : (I[lang].lab0 || I.uz.lab0);
    return `<div class="labrep">
      <div class="lrow"><h3>${T("lab_mavzu")}</h3><p>${esc(L.mavzu)}</p></div>
      <div class="lrow"><h3>${T("lab_goal")}</h3><p>${esc(L.maqsad)}</p></div>
      <div class="lrow"><h3>${T("lab_equip")}</h3><ul>${L.jihozlar.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="lrow"><h3>${T("lab_steps")}</h3><ol>${L.tartib.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
      <div class="lrow"><h3>${T("lab_table")}</h3></div>
    </div>`;
  }

  // Xulosa: o‘quvchi o‘zi yozadi
  function conclusionBox(i) {
    return `<div class="lrow"><h3>${T("lab_concl")}</h3>
      <textarea class="concl" data-lab-text rows="5" placeholder="${esc(T("lab_concl_ph"))}">${esc(notes[i] || "")}</textarea>
      <div><button class="primary" data-lab-save="${i}">${T("lab_save")}</button></div>
      <p class="muted" data-lab-msg>${notes[i] ? T("lab_saved") : ""}</p></div>`;
  }

  const PRJ_SEC = D.sections.findIndex(s => s.t === "Loyiha ishlari");

  // Namuna loyihalar: kartochkalar (ochiladi/yopiladi)
  function projectCards(i) {
    const tp = lang === "uz" ? null : ((I[lang].tp || {})[i] || null);
    const P = (tp && tp.projects) || D.topics[i].projects || [];
    if (!P.length) return "";
    return `<div class="pcards">${P.map((p, k) => `<details class="pcard"${k === 0 ? " open" : ""}>
      <summary><span class="pn">${k + 1}</span> ${esc(p.t)}</summary>
      <p><strong>${T("prj_goal")}:</strong> ${esc(p.goal)}</p>
      <h4>${T("lab_equip")}</h4><ul>${p.equip.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <h4>${T("lab_steps")}</h4><ol>${p.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
      <h4>${T("prj_result")}</h4><ul>${p.result.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    </details>`).join("")}</div>`;
  }

  // Loyiha: animatsiya (aravacha 10 m yo‘lda), bosqichlar, jihozlar, natija
  function projectVisual() {
    const P = lang === "uz" ? I.uz.pj : (I[lang].pj || I.uz.pj);
    const steps = P.steps.map((s, k) => `<li class="pstep" style="--d:${k * 2}s"><span class="pn">${k + 1}</span><span>${esc(s)}</span></li>`).join("");
    const kit = P.jihoz.map(x => `<li>${esc(x)}</li>`).join("");
    const out = P.natija.map(x => `<li>${esc(x)}</li>`).join("");
    return `<div class="proj">
      <h3>${T("pj_anim")}</h3>
      <svg class="track" viewBox="0 0 320 110" role="img" aria-label="${T("pj_anim")}">
        <line x1="30" y1="70" x2="290" y2="70" class="ax"/>
        <line x1="30" y1="62" x2="30" y2="78" class="ax"/><line x1="290" y1="62" x2="290" y2="78" class="ax"/>
        <text x="30" y="96" class="lbl">0 m</text><text x="290" y="96" class="lbl" text-anchor="end">10 m</text>
        <g class="cart"><rect x="0" y="46" width="34" height="18" rx="4" fill="#C9A227"/>
          <circle cx="8" cy="68" r="5" fill="#3A2E1C"/><circle cx="26" cy="68" r="5" fill="#3A2E1C"/></g>
      </svg>
      <ol class="steps">${steps}</ol>
      <h3>${T("pj_kit")}</h3><ul class="kit">${kit}</ul>
      <h3>${T("pj_out")}</h3><ul class="kit">${out}</ul>
    </div>`;
  }

  const STEAM_SEC = 0;
  const THEORY_SEC = D.sections.findIndex(s => s.t === "Fizika nazariyasi");
  const ticks = [];   // STEAM bosqichlari belgilari

  function stemChecklist() {
    const P = lang === "uz" ? I.uz.stm : (I[lang].stm || I.uz.stm);
    return `<div class="proj"><h3>${T("stm_title")}</h3>
      <ol class="chk">${P.map((x, k) => `<li><label><input type="checkbox" data-tick="${k}" ${ticks[k] ? "checked" : ""}>
        <span>${esc(x)}</span></label></li>`).join("")}</ol>
      <p class="muted" data-prog>${T("stm_prog", {n: ticks.filter(Boolean).length, t: P.length})}</p></div>`;
  }

  function sectionPage(i, j) {
    const m = D.topics[i], s = D.sections[j];
    if (!m || !s) return notFound();
    const isLab = i === 0 && j === LAB_SEC;
    const body = paras(i, j);
    let text = body.length ? body.map(p => `<p>${esc(p)}</p>`).join("")
      : (isLab || j === THEORY_SEC ? "" : `<p class="muted">${T("no_text")}</p>`);
    if (i === 0 && j === INFO_SEC) text += infographic();
    if (i === 0 && j === STEAM_TASK_SEC) text += steamKit();
    if (j === APP_SEC) text += i === 0 ? appKit() : appsKit(i);
    if (i === 0 && j === PRJ_SEC) text += projectVisual();
    if (j === PRJ_SEC) text += projectCards(i);

    let videos = "";
    if (j === VIDEO_SEC) {
      videos = `<h3>${T("videos_h")}</h3>` + (m.videos && m.videos.length
        ? `<ul class="vids">${m.videos.map(v => `<li><a href="${esc(v.url)}" target="_blank" rel="noopener">▶ ${esc(v.t)}</a></li>`).join("")}</ul>`
        : `<p class="muted">${T("no_videos")}</p>`);
    }
    const kind = s.d === "lab" ? m.lab : s.d;
    const showDemo = kind && (kind === "test" || kind === "comp" || m.demos.includes(kind));
    const mount = showDemo ? `<div class="mount" data-demo="${kind}"></div>` : "";
    const inner = isLab ? labReport() + mount + conclusionBox(i) : text + videos + mount;
    return `<a class="back" data-go="mavzu/${i}">← ${esc(topT(i))}</a>
      <p class="muted">${T("sec_pos", {i: j + 1, n: D.sections.length})}</p>
      <h2>${esc(secT(j))}</h2>
      <p class="lead">${esc(secV(j))}</p>
      <article class="block">${inner}${filesSlot(i, j)}</article>
      <div class="pager">
        ${j > 0 ? `<a class="btn ghost" data-go="mavzu/${i}/${j - 1}">${T("prev")}</a>` : `<span></span>`}
        ${j < D.sections.length - 1 ? `<a class="btn ghost" data-go="mavzu/${i}/${j + 1}">${T("next")}</a>` : `<span></span>`}
      </div>`;
  }

  // O‘qituvchi materiallari uchun joy (har bir bo‘limda). Kalit: "mavzu:bo‘lim"
  function filesSlot(i, j) {
    return `<div class="lrow files" data-files="${i}:${j}"><h3>${T("files_title")}</h3><div data-body></div></div>`;
  }

  function notFound() {
    return `<h2>${T("nf_h")}</h2><p><a data-go="">${T("nf_link")}</a></p>`;
  }

  /* ---------- DEMOLAR ---------- */
  const demos = {
    sim(el) {
      el.innerHTML = `<div class="demo"><h4>${T("sim_title")}</h4>
        <p class="muted">${T("sim_note")}</p>
        <label>${T("sim_h")}: <span class="out" data-hv></span> m
          <input type="range" min="1" max="100" value="20" data-h></label>
        <p>${T("sim_t")}: <span class="out" data-tt></span> s &nbsp; ${T("sim_v")}: <span class="out" data-vv></span> m/s</p>
        <canvas width="600" height="170" aria-label="${T("sim_aria")}"></canvas>
        <button class="primary" data-go-btn>${T("sim_btn")}</button></div>`;
      const inp = $("[data-h]", el), cv = $("canvas", el);
      const upd = () => {
        const h = +inp.value;
        $("[data-hv]", el).textContent = h;
        $("[data-tt]", el).textContent = fmt(Math.sqrt(2 * h / G));
        $("[data-vv]", el).textContent = fmt(Math.sqrt(2 * G * h));
      };
      inp.addEventListener("input", () => { upd(); drawBall(cv, +inp.value, 0); });
      $("[data-go-btn]", el).addEventListener("click", () => animateDrop(cv, +inp.value));
      upd();
      drawBall(cv, +inp.value, 0);
    },

    // O‘quvchi o‘zi model tuzadi: tur, boshlang‘ich qiymatlar, grafik, o‘lchov bilan solishtirish, xulosa
    model(el) {
      el.innerHTML = `<div class="demo"><h4>${T("mdl_title")}</h4>
        <p class="muted">${T("mdl_note")}</p>
        <label>${T("mdl_type")}<select data-type>
          <option value="u">${T("mdl_uniform")}</option><option value="a">${T("mdl_acc")}</option><option value="r">${T("md_ramp")}</option></select></label>
        <label data-vrow>${T("mdl_v0")}<input type="number" value="0" step="any" data-v0></label>
        <label data-arow hidden>${T("mdl_a")}<input type="number" value="1" step="any" data-a></label>
        <label data-rrow hidden>${T("md_ang")}<input type="number" value="30" min="1" max="89" step="any" data-ang></label>
        <label data-rrow hidden>${T("md_mu")}<input type="number" value="0.1" min="0" max="2" step="0.01" data-mu></label>
        <label>${T("mdl_t")}<input type="number" value="5" min="0" step="any" data-t></label>
        <p>${T("mdl_res_s")}: <span class="out" data-s></span> m &nbsp; ${T("mdl_res_v")}: <span class="out" data-vv></span> m/s</p>
        <p class="muted">${T("mdl_plot")}</p>
        <svg class="mplot" viewBox="0 0 320 200" role="img" aria-label="${T("mdl_plot")}"></svg>
        <label>${T("mdl_measured")}<input type="number" min="0" step="any" data-meas></label>
        <p>${T("mdl_err")}: <span class="out" data-err>—</span></p>
        <div class="lrow"><h3>${T("lab_concl")}</h3>
          <textarea class="concl" data-lab-text rows="4" placeholder="${esc(T("lab_concl_ph"))}">${esc(notes.model || "")}</textarea>
          <div><button class="primary" data-lab-save="model">${T("lab_save")}</button></div>
          <p class="muted" data-lab-msg>${notes.model ? T("lab_saved") : ""}</p></div></div>`;
      const q = sel => $(sel, el);
      const plot = (V0, A, TM) => {
        const TX = Math.max(TM, 1) * 1.2;
        const sAt = x => V0 * x + A * x * x / 2;
        const Smax = Math.max(sAt(TX), 1);
        const X = x => 40 + (x / TX) * 260, Y = s2 => 170 - (s2 / Smax) * 140;
        const pts = [];
        for (let k = 0; k <= 30; k++) { const x = TX * k / 30; pts.push(`${X(x).toFixed(1)},${Y(sAt(x)).toFixed(1)}`); }
        q(".mplot").innerHTML = `<line x1="40" y1="170" x2="300" y2="170" class="ax"/><line x1="40" y1="170" x2="40" y2="20" class="ax"/>
          <polyline points="${pts.join(" ")}" class="curve"/>
          <circle cx="${X(TM).toFixed(1)}" cy="${Y(sAt(TM)).toFixed(1)}" r="5" fill="#D98E04"/>
          <text x="296" y="190" class="lbl">t</text><text x="8" y="16" class="lbl">s</text>`;
      };
      const calc = () => {
        const type = q("[data-type]").value;
        q("[data-arow]").hidden = type !== "a";
        el.querySelectorAll("[data-rrow]").forEach(x => x.hidden = type !== "r");
        q("[data-vrow]").hidden = type === "r";
        const TM = +q("[data-t]").value || 0;
        let V0 = +q("[data-v0]").value || 0, A = 0;
        if (type === "a") A = +q("[data-a]").value || 0;
        if (type === "r") {
          const th = (+q("[data-ang]").value || 0) * Math.PI / 180, mu = +q("[data-mu]").value || 0;
          A = Math.max(0, G * (Math.sin(th) - mu * Math.cos(th))); V0 = 0;
        }
        const s2 = V0 * TM + A * TM * TM / 2, v = V0 + A * TM;
        q("[data-s]").textContent = fmt(s2, 2);
        q("[data-vv]").textContent = fmt(v, 2);
        const So = +q("[data-meas]").value;
        q("[data-err]").textContent = So > 0 ? fmt(Math.abs(s2 - So) / So * 100, 1) + " %" : "—";
        plot(V0, A, TM);
      };
      el.querySelectorAll("select, input").forEach(x => x.addEventListener("input", calc));
      calc();
    },

    // 1-simulyatsiya: harakat grafiklari (s–t va v–t)
    motion(el) {
      el.innerHTML = `<div class="demo"><h4>${T("mo_title")}</h4>
        <label>${T("mo_v0")}: <span class="out" data-v0v></span>
          <input type="range" min="0" max="10" step="0.5" value="2" data-v0></label>
        <label>${T("mo_a")}: <span class="out" data-av></span>
          <input type="range" min="-2" max="4" step="0.5" value="0" data-a></label>
        <label>${T("mo_t")}: <span class="out" data-tv></span>
          <input type="range" min="1" max="10" step="1" value="5" data-t></label>
        <p>${T("mo_s")} = <span class="out" data-s></span> m &nbsp; ${T("mo_v")} = <span class="out" data-vv></span> m/s</p>
        <p class="muted">${T("mo_gs")}</p><svg class="mplot" data-gs viewBox="0 0 320 200" role="img"></svg>
        <p class="muted">${T("mo_gv")}</p><svg class="mplot" data-gv viewBox="0 0 320 200" role="img"></svg></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const V0 = +q("[data-v0]").value, A = +q("[data-a]").value, TM = +q("[data-t]").value;
        q("[data-v0v]").textContent = fmt(V0, 1);
        q("[data-av]").textContent = fmt(A, 1);
        q("[data-tv]").textContent = TM;
        q("[data-s]").textContent = fmt(V0 * TM + A * TM * TM / 2, 1);
        q("[data-vv]").textContent = fmt(V0 + A * TM, 1);
        graph(q("[data-gs]"), x => V0 * x + A * x * x / 2, TM);
        graph(q("[data-gv]"), x => V0 + A * x, TM);
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // 2-simulyatsiya: nishab bo‘ylab harakat (ishqalanish bilan)
    ramp(el) {
      el.innerHTML = `<div class="demo"><h4>${T("rp_title")}</h4>
        <label>${T("rp_ang")}: <span class="out" data-av></span>
          <input type="range" min="5" max="60" step="1" value="30" data-ang></label>
        <label>${T("rp_mu")}: <span class="out" data-mv></span>
          <input type="range" min="0" max="0.6" step="0.05" value="0.1" data-mu></label>
        <label>${T("rp_len")}: <span class="out" data-lv></span>
          <input type="range" min="1" max="5" step="0.5" value="2" data-len></label>
        <svg class="mplot" data-svg viewBox="0 0 320 170" role="img"></svg>
        <p>${T("rp_a")}: <span class="out" data-a></span> &nbsp; ${T("rp_t")}: <span class="out" data-t></span> &nbsp; ${T("rp_v")}: <span class="out" data-v></span></p>
        <p class="muted" data-note></p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const ang = +q("[data-ang]").value, mu = +q("[data-mu]").value, L = +q("[data-len]").value;
        const th = ang * Math.PI / 180;
        const A = G * (Math.sin(th) - mu * Math.cos(th));
        q("[data-av]").textContent = ang;
        q("[data-mv]").textContent = fmt(mu, 2);
        q("[data-lv]").textContent = fmt(L, 1);
        if (A <= 0) {
          q("[data-a]").textContent = "0"; q("[data-t]").textContent = "—"; q("[data-v]").textContent = "0";
          q("[data-note]").textContent = T("rp_still");
        } else {
          const t = Math.sqrt(2 * L / A);
          q("[data-a]").textContent = fmt(A, 2);
          q("[data-t]").textContent = fmt(t, 2);
          q("[data-v]").textContent = fmt(A * t, 2);
          q("[data-note]").textContent = "";
        }
        const W = 260, H = 150, hgt = Math.min(H - 10, W * Math.tan(th));
        q("[data-svg]").innerHTML = `<polygon points="20,${H} ${20 + W},${H} ${20 + W},${H - hgt}" fill="rgba(201,162,39,.15)" stroke="#3A2E1C" stroke-width="2"/>
          <line x1="20" y1="${H}" x2="${20 + W}" y2="${H}" class="ax"/>
          <text x="${20 + W - 70}" y="${H - 8}" class="lbl">α = ${ang}°</text>`;
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Interaktiv simulyatsiyalar bo‘limi: 3 ta simulyatsiya
    sims(el, m) {
      const names = (m && m.sims) || ["sim", "motion", "ramp"];
      el.innerHTML = names.map((n, k) => `<div class="subsim" data-sim="${k}"></div>`).join("");
      names.forEach((n, k) => { if (demos[n]) demos[n]($(`[data-sim="${k}"]`, el), m); });
    },

    // Dinamika 1: F = m·a
    dyn_newton(el) {
      el.innerHTML = `<div class="demo"><h4>${T("dn_title")}</h4>
        <label>${T("dn_f")}: <span class="out" data-fv></span><input type="range" min="1" max="50" step="1" value="10" data-f></label>
        <label>${T("dn_m")}: <span class="out" data-mv></span><input type="range" min="1" max="10" step="0.5" value="2" data-m></label>
        <p>${T("dn_a")}: <span class="out" data-a></span> &nbsp; ${T("dn_s")}: <span class="out" data-s></span></p>
        <svg class="mplot" data-svg viewBox="0 0 320 90" role="img"></svg>
        <p class="muted">${T("dn_note")}</p></div>`;
      const q = s => $(s, el);
      const upd = () => {
        const F = +q("[data-f]").value, m = +q("[data-m]").value, a2 = F / m, s2 = 2 * a2;
        q("[data-fv]").textContent = F; q("[data-mv]").textContent = fmt(m, 1);
        q("[data-a]").textContent = fmt(a2, 2); q("[data-s]").textContent = fmt(s2, 2);
        const x = 30 + Math.min(250, s2 * 20);
        q("[data-svg]").innerHTML = `<line x1="10" y1="80" x2="310" y2="80" class="ax"/><rect x="${x}" y="50" width="40" height="22" rx="5" fill="#C9A227"/><circle cx="${x + 8}" cy="76" r="5" fill="#3A2E1C"/><circle cx="${x + 32}" cy="76" r="5" fill="#3A2E1C"/>`;
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Dinamika 2: ishqalanish bilan tortish
    dyn_friction(el) {
      el.innerHTML = `<div class="demo"><h4>${T("fr_title")}</h4>
        <label>${T("fr_f")}: <span class="out" data-fv></span><input type="range" min="0" max="60" step="1" value="30" data-f></label>
        <label>${T("fr_m")}: <span class="out" data-mv></span><input type="range" min="1" max="10" step="0.5" value="2" data-m></label>
        <label>${T("fr_mu")}: <span class="out" data-uv></span><input type="range" min="0" max="0.8" step="0.05" value="0.2" data-mu></label>
        <p>${T("fr_fr")}: <span class="out" data-ff></span></p>
        <p>${T("fr_a")}: <span class="out" data-a></span></p>
        <p class="bad" data-stop></p><p class="muted">${T("fr_note")}</p></div>`;
      const q = s => $(s, el);
      const upd = () => {
        const F = +q("[data-f]").value, m = +q("[data-m]").value, mu = +q("[data-mu]").value;
        const fr = mu * m * 10, net = F - fr, a2 = net > 0 ? net / m : 0;
        q("[data-fv]").textContent = F; q("[data-mv]").textContent = fmt(m, 1); q("[data-uv]").textContent = fmt(mu, 2);
        q("[data-ff]").textContent = fmt(fr, 1); q("[data-a]").textContent = fmt(a2, 2);
        q("[data-stop]").textContent = net > 0 ? "" : T("fr_stop");
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Statika 1: ko‘prikdagi yuk — tayanch reaksiyalari
    stat_bridge(el) {
      el.innerHTML = `<div class="demo"><h4>${T("br_title")}</h4>
        <label>${T("br_x")}: <span class="out" data-xv></span><input type="range" min="0" max="10" step="0.5" value="3" data-x></label>
        <label>${T("br_w")}: <span class="out" data-wv></span><input type="range" min="10" max="200" step="10" value="100" data-w></label>
        <svg class="mplot" data-svg viewBox="0 0 320 130" role="img"></svg>
        <p>${T("br_r1")}: <span class="out" data-r1></span> &nbsp; ${T("br_r2")}: <span class="out" data-r2></span></p>
        <p class="muted">${T("br_note")}</p></div>`;
      const q = s => $(s, el);
      const upd = () => {
        const L = 10, x = +q("[data-x]").value, W = +q("[data-w]").value;
        const R1 = W * (L - x) / L, R2 = W * x / L;
        q("[data-xv]").textContent = fmt(x, 1); q("[data-wv]").textContent = W;
        q("[data-r1]").textContent = fmt(R1, 1); q("[data-r2]").textContent = fmt(R2, 1);
        const px = 20 + x / L * 280;
        q("[data-svg]").innerHTML = `<rect x="20" y="70" width="280" height="8" fill="#3A2E1C"/>
          <polygon points="20,78 10,100 30,100" fill="#E4D6B4" stroke="#3A2E1C"/><polygon points="300,78 290,100 310,100" fill="#E4D6B4" stroke="#3A2E1C"/>
          <line x1="${px}" y1="20" x2="${px}" y2="64" stroke="#A0522D" stroke-width="3"/><polygon points="${px},68 ${px - 6},58 ${px + 6},58" fill="#A0522D"/>
          <line x1="20" y1="118" x2="30" y2="118" stroke="#3A2E1C"/><line x1="20" y1="120" x2="40" y2="120" stroke="#A0522D" stroke-width="${2 + R1 / 60}"/>
          <line x1="300" y1="120" x2="280" y2="120" stroke="#D98E04" stroke-width="${2 + R2 / 60}"/>
          <text x="22" y="16" class="lbl">R₁ = ${fmt(R1, 0)} N</text><text x="236" y="16" class="lbl">R₂ = ${fmt(R2, 0)} N</text>`;
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Statika 2: nishabda muvozanat va sirpanish
    stat_slope(el) {
      el.innerHTML = `<div class="demo"><h4>${T("sl_title")}</h4>
        <label>${T("sl_ang")}: <span class="out" data-av></span><input type="range" min="5" max="60" step="1" value="20" data-ang></label>
        <label>${T("sl_mu")}: <span class="out" data-uv></span><input type="range" min="0" max="1" step="0.05" value="0.4" data-mu></label>
        <svg class="mplot" data-svg viewBox="0 0 320 130" role="img"></svg>
        <p class="ok" data-res></p><p class="muted">${T("sl_note")}</p></div>`;
      const q = s => $(s, el);
      const upd = () => {
        const ang = +q("[data-ang]").value, mu = +q("[data-mu]").value, th = ang * Math.PI / 180;
        const tg = Math.tan(th), slide = tg > mu;
        q("[data-av]").textContent = ang; q("[data-uv]").textContent = fmt(mu, 2);
        q("[data-res]").textContent = slide ? T("sl_slide") : T("sl_stat");
        q("[data-res]").className = slide ? "bad" : "ok";
        const W = 240, H = Math.min(100, W * tg), x0 = 40, y0 = 118;
        q("[data-svg]").innerHTML = `<polygon points="${x0},${y0} ${x0 + W},${y0} ${x0 + W},${y0 - H}" fill="rgba(201,162,39,.15)" stroke="#3A2E1C" stroke-width="2"/>
          <rect x="${x0 + W * 0.3}" y="${y0 - H * 0.3 - 22}" width="34" height="22" fill="#C9A227" transform="rotate(${-ang} ${x0 + W * 0.3} ${y0 - H * 0.3})"/>
          <text x="${x0 + 8}" y="${y0 - 6}" class="lbl">α = ${ang}°</text>`;
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // O‘zgaruvchan tok: RLC zanjiri — Z, I va rezonans chastotasi
    ac(el) {
      el.innerHTML = `<div class="demo"><h4>${T("ac_title")}</h4>
        <label>${T("ac_u")}: <span class="out" data-uv></span><input type="range" min="10" max="400" step="10" value="220" data-u></label>
        <label>${T("ac_f")}: <span class="out" data-fv></span><input type="range" min="10" max="200" step="5" value="50" data-f></label>
        <label>${T("ac_r")}: <span class="out" data-rv></span><input type="range" min="1" max="100" step="1" value="30" data-r></label>
        <label>${T("ac_l")}: <span class="out" data-lv></span><input type="range" min="1" max="500" step="1" value="127" data-l></label>
        <label>${T("ac_c")}: <span class="out" data-cv></span><input type="range" min="1" max="500" step="1" value="100" data-c></label>
        <p class="ok" data-res></p><p data-f0></p><p class="muted">${T("ac_note")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const U = +q("[data-u]").value, f = +q("[data-f]").value, R = +q("[data-r]").value;
        const L = (+q("[data-l]").value) / 1000, C = (+q("[data-c]").value) / 1e6;
        const w = 2 * Math.PI * f, XL = w * L, XC = 1 / (w * C), Z = Math.sqrt(R * R + (XL - XC) ** 2), I = U / Z;
        const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
        q("[data-uv]").textContent = U; q("[data-fv]").textContent = f; q("[data-rv]").textContent = R;
        q("[data-lv]").textContent = +q("[data-l]").value; q("[data-cv]").textContent = +q("[data-c]").value;
        q("[data-res]").textContent = T("ac_res", {xl: fmt(XL, 1), xc: fmt(XC, 1), z: fmt(Z, 1), i: fmt(I, 2)});
        q("[data-f0]").textContent = T("ac_f0", {f0: fmt(f0, 0)});
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Magnit: Amper kuchi F = B·I·L·sin α (F — mN)
    magnit(el) {
      el.innerHTML = `<div class="demo"><h4>${T("mg_title")}</h4>
        <label>${T("mg_b")}: <span class="out" data-bv></span><input type="range" min="10" max="500" step="10" value="200" data-b></label>
        <label>${T("mg_i")}: <span class="out" data-iv></span><input type="range" min="0.5" max="10" step="0.5" value="4" data-i></label>
        <label>${T("mg_l")}: <span class="out" data-lv></span><input type="range" min="5" max="100" step="5" value="50" data-l></label>
        <label>${T("mg_a")}: <span class="out" data-av></span><input type="range" min="0" max="90" step="5" value="90" data-a></label>
        <p class="ok" data-f></p><p class="muted">${T("mg_note")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const B = +q("[data-b]").value, I = +q("[data-i]").value, L = +q("[data-l]").value, al = +q("[data-a]").value;
        const F = (B / 1000) * I * (L / 100) * Math.sin(al * Math.PI / 180) * 1000;
        q("[data-bv]").textContent = B; q("[data-iv]").textContent = fmt(I, 1);
        q("[data-lv]").textContent = L; q("[data-av]").textContent = al;
        q("[data-f]").textContent = T("mg_f", {f: fmt(F, 1)});
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // O‘zgarmas tok: ketma-ket va parallel ulanish (Ohm qonuni)
    ohm(el) {
      el.innerHTML = `<div class="demo"><h4>${T("ohm_title")}</h4>
        <label>${T("ohm_u")}: <span class="out" data-uv></span><input type="range" min="1" max="240" step="1" value="20" data-u></label>
        <label>${T("ohm_r1")}: <span class="out" data-r1v></span><input type="range" min="1" max="50" step="1" value="4" data-r1></label>
        <label>${T("ohm_r2")}: <span class="out" data-r2v></span><input type="range" min="1" max="50" step="1" value="6" data-r2></label>
        <p class="ok" data-s></p><p data-p></p><p class="muted">${T("ohm_note")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const U = +q("[data-u]").value, R1 = +q("[data-r1]").value, R2 = +q("[data-r2]").value;
        const Rs = R1 + R2, Is = U / Rs, Rp = R1 * R2 / (R1 + R2), Ip = U / Rp;
        q("[data-uv]").textContent = U; q("[data-r1v]").textContent = R1; q("[data-r2v]").textContent = R2;
        q("[data-s]").textContent = T("ohm_s", {r: fmt(Rs, 1), i: fmt(Is, 2)});
        q("[data-p]").textContent = T("ohm_p", {r: fmt(Rp, 2), i: fmt(Ip, 2)});
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // PISA: ball va daraja hisoblagich (0–17 ball; 0–4 past, 5–9 o‘rta, 10–17 yuqori)
    pscore(el) {
      el.innerHTML = `<div class="demo"><h4>${T("pa_title")}</h4>
        <label>${T("pa_ball")}: <span class="out" data-bv></span><input type="range" min="0" max="17" step="1" value="12" data-b></label>
        <div style="height:14px;background:var(--line);border-radius:8px;overflow:hidden"><div data-bar style="height:100%;background:#C9A227"></div></div>
        <p class="ok" data-res></p><p class="muted">${T("pa_note")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const b = +q("[data-b]").value, p = b / 17 * 100;
        const lvl = b <= 4 ? T("pa_l1") : b <= 9 ? T("pa_l2") : T("pa_l3");
        q("[data-bv]").textContent = b;
        q("[data-bar]").style.width = p.toFixed(1) + "%";
        q("[data-res]").textContent = T("pa_res", {b: b, m: 17, p: fmt(p, 1), l: lvl});
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Olam: Xabbl qonuni v = H·d, Olam yoshi ≈ 1/H (1 Mpc ≈ 3,26 mln yorug‘lik yili)
    olam(el) {
      el.innerHTML = `<div class="demo"><h4>${T("ol_title")}</h4>
        <label>${T("ol_d")}: <span class="out" data-dv></span><input type="range" min="10" max="1000" step="10" value="100" data-d></label>
        <label>${T("ol_h")}: <span class="out" data-hv></span><input type="range" min="60" max="80" step="1" value="70" data-H></label>
        <svg class="mplot" data-ol viewBox="0 0 320 90" role="img"></svg>
        <p class="ok" data-res></p><p data-age></p><p class="muted">${T("ol_note")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const d = +q("[data-d]").value, H = +q("[data-H]").value;
        const v = H * d, age = 977.8 / H;
        q("[data-dv]").textContent = d; q("[data-hv]").textContent = H;
        q("[data-res]").textContent = T("ol_res", {v: fmt(v, 0)});
        q("[data-age]").textContent = T("ol_age", {t: fmt(age, 1)});
        const len = Math.min(270, v / 80000 * 270);
        q("[data-ol]").innerHTML = `<circle cx="30" cy="45" r="10" fill="#2F7C9A"/>
          <line x1="50" y1="45" x2="${50 + len}" y2="45" stroke="#A0522D" stroke-width="3"/>
          <polygon points="${50 + len},45 ${42 + len},39 ${42 + len},51" fill="#A0522D"/>
          <circle cx="${50 + len}" cy="45" r="5" fill="#C9A227"/>`;
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Radioaktivlik: N = N₀·2^(−t/T), egri chiziq va nuqta
    radio(el) {
      el.innerHTML = `<div class="demo"><h4>${T("rd_title")}</h4>
        <label>${T("rd_n0")}: <span class="out" data-n0v></span><input type="range" min="100" max="1000" step="100" value="800" data-n0></label>
        <label>${T("rd_t")}: <span class="out" data-tv></span><input type="range" min="1" max="30" step="1" value="10" data-T></label>
        <label>${T("rd_tt")}: <span class="out" data-ttv></span><input type="range" min="0" max="60" step="1" value="30" data-tt></label>
        <svg class="mplot" data-rad viewBox="0 0 320 140" role="img"></svg>
        <p class="ok" data-res></p><p class="muted">${T("rd_note")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const N0 = +q("[data-n0]").value, Th = +q("[data-T]").value, t = +q("[data-tt]").value;
        const N = N0 * Math.pow(2, -t / Th), p = N / N0 * 100;
        q("[data-n0v]").textContent = N0; q("[data-tv]").textContent = Th; q("[data-ttv]").textContent = t;
        const pts = [];
        for (let k = 0; k <= 60; k++) pts.push(`${(20 + k * 280 / 60).toFixed(1)},${(120 - Math.pow(2, -k / Th) * 100).toFixed(1)}`);
        const xc = 20 + t * 280 / 60, yc = 120 - p;
        q("[data-rad]").innerHTML = `<line x1="20" y1="120" x2="305" y2="120" stroke="#3A2E1C" stroke-width="2"/>
          <line x1="20" y1="10" x2="20" y2="120" stroke="#3A2E1C" stroke-width="2"/>
          <polyline points="${pts.join(" ")}" fill="none" stroke="#2F7C9A" stroke-width="2.5"/>
          <line x1="${xc}" y1="${yc}" x2="${xc}" y2="120" stroke="#A89E86" stroke-dasharray="4 3"/>
          <circle cx="${xc}" cy="${yc}" r="5" fill="#A0522D"/>`;
        q("[data-res]").textContent = T("rd_res", {n: fmt(N, 1), p: fmt(p, 1)});
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Bor modeli: vodorodda foton chiqarilishi, ΔE = 13,6·(1/nₚ² − 1/nᵧ²) eV, λ = 1240/ΔE nm
    bohr(el) {
      el.innerHTML = `<div class="demo"><h4>${T("bh_title")}</h4>
        <label>${T("bh_hi")}: <span class="out" data-hv></span><input type="range" min="2" max="6" step="1" value="3" data-hi></label>
        <label>${T("bh_lo")}: <span class="out" data-lv></span><input type="range" min="1" max="5" step="1" value="2" data-lo></label>
        <svg class="mplot" data-bohr viewBox="0 0 320 160" role="img"></svg>
        <p class="ok" data-res></p><p data-ser></p><p class="muted">${T("bh_note")}</p></div>`;
      const q = sel => $(sel, el);
      const Y = E => 150 - (E + 13.6) / 13.6 * 140;   // energiya -> y koordinata
      const upd = () => {
        const ni = +q("[data-hi]").value, nf = +q("[data-lo]").value;
        q("[data-hv]").textContent = ni; q("[data-lv]").textContent = nf;
        let svg = "";
        for (let n = 1; n <= 6; n++) {
          const y = Y(-13.6 / (n * n));
          svg += `<line x1="60" y1="${y}" x2="260" y2="${y}" stroke="${n === ni || n === nf ? "#A0522D" : "#A89E86"}" stroke-width="${n === ni || n === nf ? 3 : 1.5}"/>
            <text x="266" y="${y + 4}" class="lbl">n=${n}</text>`;
        }
        if (ni > nf) {
          const dE = 13.6 * (1 / (nf * nf) - 1 / (ni * ni)), lam = 1240 / dE;
          const y1 = Y(-13.6 / (ni * ni)), y2 = Y(-13.6 / (nf * nf));
          svg += `<line x1="160" y1="${y1}" x2="160" y2="${y2}" stroke="#2F7C9A" stroke-width="3"/><polygon points="160,${y2} 155,${y2 - 8} 165,${y2 - 8}" fill="#2F7C9A"/>`;
          q("[data-res]").textContent = T("bh_res", {e: fmt(dE, 2), l: fmt(lam, 0)});
          q("[data-res]").className = "ok";
          const ser = nf === 1 ? T("bh_s1") : nf === 2 ? T("bh_s2") : nf === 3 ? T("bh_s3") : T("bh_s0");
          q("[data-ser]").textContent = T("bh_ser", {s: ser});
        } else {
          q("[data-res]").textContent = T("bh_bad");
          q("[data-res]").className = "bad";
          q("[data-ser]").textContent = "";
        }
        q("[data-bohr]").innerHTML = svg;
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Sinish: sin α / sin β = n₁ / n₂ (nurlar yo‘li bilan)
    snell(el) {
      el.innerHTML = `<div class="demo"><h4>${T("sn_title")}</h4>
        <label>${T("sn_a")}: <span class="out" data-av></span><input type="range" min="5" max="85" step="1" value="40" data-a></label>
        <label>${T("sn_n1")}: <span class="out" data-n1v></span><input type="range" min="1" max="2.5" step="0.05" value="1" data-n1></label>
        <label>${T("sn_n2")}: <span class="out" data-n2v></span><input type="range" min="1" max="2.5" step="0.05" value="1.5" data-n2></label>
        <svg class="mplot" data-snell viewBox="0 0 320 160" role="img"></svg>
        <p class="ok" data-res></p><p data-crit></p><p class="muted">${T("sn_note")}</p></div>`;
      const q = sel => $(sel, el);
      const L = 70, CX = 160, CY = 80;
      const seg = (x1, y1, x2, y2, col, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2.5"${dash ? ' stroke-dasharray="5 4"' : ""}/>`;
      const upd = () => {
        const A = +q("[data-a]").value, n1 = +q("[data-n1]").value, n2 = +q("[data-n2]").value;
        q("[data-av]").textContent = A; q("[data-n1v]").textContent = fmt(n1, 2); q("[data-n2v]").textContent = fmt(n2, 2);
        const r = A * Math.PI / 180, s = n1 * Math.sin(r) / n2;
        const tir = s > 1;
        const crit = n1 > n2 ? Math.asin(n2 / n1) * 180 / Math.PI : null;
        let svg = `<rect x="0" y="${CY}" width="320" height="80" fill="rgba(47,124,154,.10)"/>
          <line x1="0" y1="${CY}" x2="320" y2="${CY}" stroke="#3A2E1C" stroke-width="2"/>
          <line x1="${CX}" y1="${CY - 75}" x2="${CX}" y2="${CY + 75}" stroke="#A89E86" stroke-width="1" stroke-dasharray="4 4"/>`;
        // tushgan nur
        svg += seg(CX - L * Math.sin(r), CY - L * Math.cos(r), CX, CY, "#D98E04", false);
        // qaytgan nur
        svg += seg(CX, CY, CX + L * Math.sin(r), CY - L * Math.cos(r), "#A0522D", true);
        if (!tir) {
          const b = Math.asin(s);
          svg += seg(CX, CY, CX + L * Math.sin(b), CY + L * Math.cos(b), "#2F7C9A", false);
          q("[data-res]").textContent = T("sn_beta", {b: fmt(b * 180 / Math.PI, 1)});
          q("[data-res]").className = "ok";
        } else {
          q("[data-res]").textContent = T("sn_tir");
          q("[data-res]").className = "bad";
        }
        q("[data-crit]").textContent = crit !== null ? T("sn_crit", {c: fmt(crit, 1)}) : "";
        q("[data-snell]").innerHTML = svg;
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Linza: formula + nurlar yo‘li bilan tasvir yasash (d, F — sm)
    linza(el) {
      el.innerHTML = `<div class="demo"><h4>${T("ln_title")}</h4>
        <label>${T("ln_d")}: <span class="out" data-dv></span><input type="range" min="5" max="100" step="1" value="30" data-d></label>
        <label>${T("ln_f")}: <span class="out" data-fv></span><input type="range" min="5" max="50" step="1" value="10" data-F></label>
        <svg class="mplot" data-ray viewBox="0 0 320 160" role="img"></svg>
        <p class="ok" data-res></p><p data-D></p><p class="muted">${T("ln_note")}</p></div>`;
      const q = sel => $(sel, el);
      const S = 1.2, CX = 160, CY = 80, H = 40;
      const seg = (x1, y1, x2, y2, col, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2"${dash ? ' stroke-dasharray="5 4"' : ""}/>`;
      const upd = () => {
        const d = +q("[data-d]").value, F = +q("[data-F]").value;
        q("[data-dv]").textContent = d; q("[data-fv]").textContent = F;
        const xo = CX - d * S, yo = CY - H;
        let svg = `<line x1="0" y1="${CY}" x2="320" y2="${CY}" stroke="#A89E86" stroke-width="1"/>
          <line x1="${CX}" y1="20" x2="${CX}" y2="140" stroke="#3A2E1C" stroke-width="3"/>
          <circle cx="${CX - F * S}" cy="${CY}" r="3" fill="#A0522D"/><circle cx="${CX + F * S}" cy="${CY}" r="3" fill="#A0522D"/>`;
        svg += seg(xo, CY, xo, yo, "#3A2E1C", false);
        if (d === F) {
          q("[data-ray]").innerHTML = svg;
          q("[data-res]").textContent = T("ln_inf");
          q("[data-D]").textContent = "";
          return;
        }
        const fp = d * F / (d - F);           // tasvir masofasi (manfiy bo‘lsa xayoliy)
        const g = -fp / d;                    // kattalashtirish, ishora: manfiy = teskari
        const real = fp > 0;
        const xi = CX + fp * S, yi = CY - g * H;   // tasvir uchi
        const rc = real ? "" : "dash";
        // 1) lens parallel nur: buyum uchi -> linza (yo‘nalish yo‘li)
        svg += seg(xo, yo, CX, yo, "#2F7C9A", false) + seg(CX, yo, xi, yi, "#2F7C9A", !real);
        // 2) optik markaz orqali o‘tuvchi nur
        if (Math.abs(xi - xo) > 1e-6) {
          const yc = yo + (yi - yo) * (CX - xo) / (xi - xo);
          svg += seg(xo, yo, CX, yc, "#D98E04", false) + seg(CX, yc, xi, yi, "#D98E04", !real);
        }
        // 3) old fokus orqali o‘tuvchi nur (lensadan keyin gorizontal)
        const xf = CX - F * S;
        if (Math.abs(xf - xo) > 1e-6) {
          const yc2 = yo + (CY - yo) * (CX - xo) / (xf - xo);
          svg += seg(xo, yo, CX, yc2, "#A0522D", false) + seg(CX, yc2, xi, yc2, "#A0522D", !real);
        }
        // tasvir
        svg += seg(xi, CY, xi, yi, "#2F7C9A", !real);
        q("[data-ray]").innerHTML = svg;
        q("[data-res]").textContent = T(real ? "ln_real" : "ln_virt");
        q("[data-D]").textContent = T("ln_res", {fp: fmt(fp, 1), g: fmt(Math.abs(g), 2)}) + " · " + T("ln_D", {D: fmt(100 / F, 2)});
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Faradey qonuni: m = M·I·t / (n·F), F = 96 485 C/mol
    faraday(el) {
      el.innerHTML = `<div class="demo"><h4>${T("fa_title")}</h4>
        <label>${T("fa_i")}: <span class="out" data-iv></span><input type="range" min="0.5" max="10" step="0.5" value="2" data-i></label>
        <label>${T("fa_t")}: <span class="out" data-tv></span><input type="range" min="1" max="60" step="1" value="10" data-t></label>
        <label>${T("fa_m")}: <span class="out" data-mv></span><input type="range" min="1" max="200" step="1" value="64" data-M></label>
        <label>${T("fa_n")}: <span class="out" data-nv></span><input type="range" min="1" max="3" step="1" value="2" data-n></label>
        <p class="ok" data-res></p><p class="muted">${T("fa_note")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const I = +q("[data-i]").value, t = +q("[data-t]").value, M = +q("[data-M]").value, n = +q("[data-n]").value;
        const mg = M * I * t * 60 / (n * 96485) * 1000;
        q("[data-iv]").textContent = fmt(I, 1); q("[data-tv]").textContent = t;
        q("[data-mv]").textContent = M; q("[data-nv]").textContent = n;
        q("[data-res]").textContent = T("fa_res", {m: fmt(mg, 1)});
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Elektroliz: m = k·I·t (mis uchun k = 0,33 mg/C)
    elektroliz(el) {
      el.innerHTML = `<div class="demo"><h4>${T("el_title")}</h4>
        <label>${T("el_i")}: <span class="out" data-iv></span><input type="range" min="0.5" max="10" step="0.5" value="2" data-i></label>
        <label>${T("el_t")}: <span class="out" data-tv></span><input type="range" min="1" max="60" step="1" value="10" data-t></label>
        <p>${T("el_q")}: <span class="out" data-qv></span></p>
        <p>${T("el_m")}: <span class="out" data-mv></span></p>
        <p class="muted">${T("el_note")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const I = +q("[data-i]").value, t = +q("[data-t]").value, Q = I * t * 60;
        q("[data-iv]").textContent = fmt(I, 1); q("[data-tv]").textContent = t;
        q("[data-qv]").textContent = fmt(Q, 0); q("[data-mv]").textContent = fmt(0.33 * Q, 1);
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Termodinamika: birinchi qonun — ΔU = Q − A
    termo(el) {
      el.innerHTML = `<div class="demo"><h4>${T("tm_title")}</h4>
        <label>${T("tm_q")}: <span class="out" data-qv></span> J<input type="range" min="0" max="1000" step="10" value="300" data-q></label>
        <label>${T("tm_a")}: <span class="out" data-av></span> J<input type="range" min="0" max="1000" step="10" value="120" data-a></label>
        <p>${T("tm_du")}: <span class="out" data-du></span> J</p>
        <p class="muted">${T("tm_note")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const Q = +q("[data-q]").value, A = +q("[data-a]").value;
        q("[data-qv]").textContent = Q; q("[data-av]").textContent = A;
        q("[data-du]").textContent = Q - A;
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Gaz qonunlari: Boyl–Mariott — p₁·V₁ = p₂·V₂ (harorat o‘zgarmas)
    gas(el) {
      el.innerHTML = `<div class="demo"><h4>${T("gs_title")}</h4>
        <label>${T("gs_p1")}: <span class="out" data-p1v></span>
          <input type="range" min="50" max="400" step="10" value="100" data-p1></label>
        <label>${T("gs_v1")}: <span class="out" data-v1v></span>
          <input type="range" min="0.5" max="5" step="0.5" value="2" data-v1></label>
        <label>${T("gs_v2")}: <span class="out" data-v2v></span>
          <input type="range" min="0.5" max="5" step="0.5" value="0.5" data-v2></label>
        <p>${T("gs_p2")}: <span class="out" data-p2></span> kPa</p>
        <p class="muted" data-pv></p><p class="ok">${T("gs_ok")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const P1 = +q("[data-p1]").value, V1 = +q("[data-v1]").value, V2 = +q("[data-v2]").value;
        q("[data-p1v]").textContent = P1;
        q("[data-v1v]").textContent = fmt(V1, 1);
        q("[data-v2v]").textContent = fmt(V2, 1);
        q("[data-p2]").textContent = fmt(P1 * V1 / V2, 1);
        q("[data-pv]").textContent = T("gs_pv", {x: fmt(P1 * V1, 0)});
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // Statika: richag — F₁·d₁ = F₂·d₂ (ikkinchi yuk avtomatik hisoblanadi)
    lever(el) {
      el.innerHTML = `<div class="demo"><h4>${T("lv_title")}</h4>
        <label>${T("lv_f1")}: <span class="out" data-f1v></span>
          <input type="range" min="1" max="50" step="1" value="20" data-f1></label>
        <label>${T("lv_d1")}: <span class="out" data-d1v></span>
          <input type="range" min="0.5" max="3" step="0.1" value="1" data-d1></label>
        <label>${T("lv_d2")}: <span class="out" data-d2v></span>
          <input type="range" min="0.5" max="3" step="0.1" value="2" data-d2></label>
        <svg class="mplot" data-lv viewBox="0 0 320 120" role="img"></svg>
        <p>${T("lv_f2")}: <span class="out" data-f2></span> N</p>
        <p class="muted" data-mm></p><p class="ok">${T("lv_ok")}</p></div>`;
      const q = sel => $(sel, el);
      const upd = () => {
        const F1 = +q("[data-f1]").value, d1 = +q("[data-d1]").value, d2 = +q("[data-d2]").value;
        const M1 = F1 * d1, F2 = M1 / d2;
        q("[data-f1v]").textContent = F1;
        q("[data-d1v]").textContent = fmt(d1, 1);
        q("[data-d2v]").textContent = fmt(d2, 1);
        q("[data-f2]").textContent = fmt(F2, 1);
        q("[data-mm]").textContent = T("lv_m", {a: fmt(M1, 1), b: fmt(F2 * d2, 1)});
        const L = 130, cx = 160, cy = 50, sc = L / 3;
        const x1 = cx - d1 * sc, x2 = cx + d2 * sc;
        q("[data-lv]").innerHTML = `<polygon points="${cx - 8},${cy + 50} ${cx + 8},${cy + 50} ${cx},${cy + 2}" fill="#A0522D"/>
          <line x1="${cx - L}" y1="${cy}" x2="${cx + L}" y2="${cy}" stroke="#3A2E1C" stroke-width="4"/>
          <rect x="${x1 - 14}" y="${cy - 30}" width="28" height="22" fill="#C9A227"/><text x="${x1}" y="${cy - 36}" class="lbl" text-anchor="middle">${F1} N</text>
          <rect x="${x2 - 14}" y="${cy - 30}" width="28" height="22" fill="#D98E04"/><text x="${x2}" y="${cy - 36}" class="lbl" text-anchor="middle">${fmt(F2, 1)} N</text>`;
      };
      el.querySelectorAll("input").forEach(x => x.addEventListener("input", upd));
      upd();
    },

    // PISA uslubidagi savollar: ball va daraja
    pisa(el, m) {
      const P = m && m.pisa;
      if (!P) return;
      const rnd = Math.random().toString(36).slice(2, 7);
      const items = P.items.map((it, k) => {
        const idx = D.topics.indexOf(m);
        const tpi = lang === "uz" ? null : ((I[lang].tp || {})[idx] || {}).pisa;
        const tr = lang === "uz" ? it : ((tpi && tpi.items[k]) || (idx === 0 && I[lang].pisa && I[lang].pisa.items[k]) || it);
        return {q: tr.q, o: tr.o, p: it.p};
      });
      const max = items.reduce((s, it) => s + Math.max(...it.p), 0);
      el.innerHTML = `<div class="demo"><h4>${T("pisa_title")}</h4>
        <div data-pq>${items.map((it, k) => `<div class="fq">${k + 1}. ${esc(it.q)}</div>` +
          it.o.map((o, j) => `<label class="opt"><input type="radio" name="pq${k}-${rnd}" value="${j}"> ${esc(o)}</label>`).join("")).join("")}</div>
        <button class="primary" data-pchk>${T("pisa_btn")}</button>
        <div data-pres></div></div>`;
      $("[data-pchk]", el).addEventListener("click", () => {
        let pts = 0;
        items.forEach((it, k) => {
          const sel = el.querySelector(`input[name^="pq${k}-${rnd}"]:checked`);
          if (sel) pts += it.p[+sel.value];
        });
        const lv = P.levels.filter(l => pts >= l.min).pop();
        $("[data-pres]", el).innerHTML = `<p class="${pts >= max / 2 ? "ok" : "bad"}">${T("pisa_res", {s: pts, n: max})}</p>
          <p>${T("pisa_level", {l: T(lv.key)})}</p>`;
      });
    },

    uniform(el) {
      el.innerHTML = `<div class="demo"><h4>${T("uni_title")}</h4>
        <p class="muted">${T("uni_note")}</p>
        <label>${T("uni_v")}: <span class="out" data-vv></span> m/s
          <input type="range" min="0.5" max="10" step="0.5" value="2" data-v></label>
        <label>${T("uni_t")}: <span class="out" data-tv></span> s
          <input type="range" min="1" max="20" step="1" value="5" data-t></label>
        <p>${T("uni_s")} = <span class="out" data-s></span> m</p>
        <button class="primary" data-start>${T("uni_start")}</button>
                <button class="primary" data-rec>${T("uni_rec")}</button>
        <svg class="track" viewBox="0 0 320 90" role="img" aria-label="${T("uni_track")}">
          <line x1="30" y1="60" x2="290" y2="60" class="ax"/>
          <line x1="30" y1="52" x2="30" y2="68" class="ax"/><line x1="290" y1="52" x2="290" y2="68" class="ax"/>
          <text x="30" y="82" class="lbl">0</text><text x="290" y="82" class="lbl" text-anchor="end">s</text>
          <g data-cart transform="translate(30,0)">
            <rect x="0" y="40" width="36" height="14" rx="4" fill="#C9A227"/>
            <rect x="8" y="30" width="18" height="10" rx="3" fill="#D98E04"/>
            <circle cx="8" cy="57" r="4.5" fill="#3A2E1C"/><circle cx="28" cy="57" r="4.5" fill="#3A2E1C"/>
          </g>
        </svg>
        <p class="muted" data-live>${T("uni_live_t", {t: 0})} · ${T("uni_live_s", {s: 0})}</p>
                <table><thead><tr><th>${T("th_no")}</th><th>${T("th_t")}</th><th>${T("th_s")}</th><th>${T("th_r")}</th></tr></thead><tbody data-tb></tbody></table>
        <p class="muted" data-concl>${T("uni_init")}</p></div>`;
      const rows = [];
      const V = $("[data-v]", el), TT = $("[data-t]", el);
      const upd = () => {
        const v = +V.value, t = +TT.value;
        $("[data-vv]", el).textContent = fmt(v, 1);
        $("[data-tv]", el).textContent = t;
        $("[data-s]", el).textContent = fmt(v * t, 1);
      };
      V.addEventListener("input", upd);
      TT.addEventListener("input", upd);
      $("[data-rec]", el).addEventListener("click", () => {
        const v = +V.value, t = +TT.value;
        rows.push({t, s: v * t});
        $("[data-tb]", el).innerHTML = rows.map((r, i) =>
          `<tr><td>${i + 1}</td><td>${r.t}</td><td>${fmt(r.s, 1)}</td><td>${fmt(r.s / r.t, 1)}</td></tr>`).join("");
        $("[data-concl]", el).textContent = rows.length >= 3
          ? T("lab_table_ok")
          : T("uni_need", {n: rows.length});
      });
      const cart = $("[data-cart]", el), live = $("[data-live]", el);
      let raf = null;
      const place = x => cart.setAttribute("transform", `translate(${x.toFixed(1)},0)`);
      $("[data-start]", el).addEventListener("click", () => {
        if (raf) cancelAnimationFrame(raf);
        const v = +V.value, tot = +TT.value;
        const dur = Math.min(tot, 6) * 1000;   // ekranda 6 s dan oshmaydi, vaqt nisbati saqlanadi
        let t0 = null;
        const step = ts => {
          if (t0 === null) t0 = ts;
          const p = Math.min((ts - t0) / dur, 1);
          place(30 + p * 250);
          live.textContent = `${T("uni_live_t", {t: fmt(p * tot, 1)})} · ${T("uni_live_s", {s: fmt(v * p * tot, 1)})}`;
          raf = p < 1 ? requestAnimationFrame(step) : null;
        };
        place(30);
        raf = requestAnimationFrame(step);
      });
      upd();
    },

    formula(el, m) {
      el.innerHTML = `<div class="demo"><h4>${T("fs_title")}</h4>
        <label>${T("fs_label")}<input type="search" data-fs></label>
        <div data-fl></div></div>`;
      const F = formulasFor(m);
      const draw = () => {
        const q = $("[data-fs]", el).value.trim().toLowerCase();
        const list = F.filter(f => !q || fN(f).toLowerCase().includes(q) || f.f.toLowerCase().includes(q) || f.n.toLowerCase().includes(q));
        $("[data-fl]", el).innerHTML = list.length
          ? list.map(f => `<div class="fl"><code>${esc(f.f)}</code><span>${esc(fN(f))}, ${lang === "en" ? "unit" : lang === "ru" ? "единица" : "birlik"}: ${esc(f.u)}</span></div>`).join("")
          : `<p class="muted">${T("fs_none")}</p>`;
      };
      $("[data-fs]", el).addEventListener("input", draw);
      draw();
    },

    test(el, m) {
      const items = testItems(m);
      const time = m && m.test ? m.test.time : 0;
      const rnd = Math.random().toString(36).slice(2, 7);
      el.innerHTML = `<div class="demo"><h4>${T("test_title")}</h4>
        ${time ? `<p>${T("test_time", {m: time})} · <span class="out" data-timer></span></p>
          <button class="primary" data-start>${T("test_start")}</button>` : ""}
        <div data-qs ${time ? "hidden" : ""}>${items.map((x, k) => renderItem(x, k, rnd)).join("")}</div>
        <button class="primary" data-chk ${time ? "hidden" : ""}>${T("test_btn")}</button>
        <div data-res></div></div>`;
      let timer = null;
      const qs = $("[data-qs]", el), chk = $("[data-chk]", el);
      const grade = () => {
        clearInterval(timer);
        let score = 0, max = 0; const wrong = [], refs = [];
        const results = window.__pm360Results = {};
        items.forEach((x, k) => {
          if (x.type === "o") { refs.push(`${k + 1}. ${T("test_ref", {r: esc(x.ref)})}`); return; }
          max += x.pts;
          let ok = false;
          if (x.type === "c") {
            const sel = el.querySelector(`input[name="q${k}-${rnd}"]:checked`);
            ok = !!sel && +sel.value === x.a;
          } else {
            const v = parseFloat(String(el.querySelector(`[data-n="${k}"]`).value).replace(",", "."));
            ok = !isNaN(v) && Math.abs(v - x.a) <= x.tol;
          }
          results[x.topic] = results[x.topic] || {ok: 0, total: 0};
          results[x.topic].total++;
          if (ok) { score += x.pts; results[x.topic].ok++; }
          else wrong.push(`${k + 1}-savol — ${x.type === "c" ? esc(x.o[x.a]) : x.a}`);
        });
        el.querySelectorAll("input, textarea").forEach(i => i.disabled = true);
        chk.hidden = true;
        $("[data-res]", el).innerHTML = `<p class="${score >= max / 2 ? "ok" : "bad"}">${T("test_res", {s: score, n: max})}</p>` +
          (wrong.length ? `<p class="muted">${wrong.join("<br>")}</p>` : `<p class="muted">${T("test_all")}</p>`) +
          (refs.length ? `<p class="muted">${refs.join("<br>")}</p>` : "");
      };
      if (time) {
        $("[data-start]", el).addEventListener("click", () => {
          $("[data-start]", el).hidden = true;
          qs.hidden = false; chk.hidden = false;
          let left = time * 60;
          const tick = () => {
            $("[data-timer]", el).textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
            if (left <= 0) { grade(); $("[data-res]", el).insertAdjacentHTML("afterbegin", `<p class="bad">${T("test_time_up")}</p>`); return; }
            left--;
          };
          tick();
          timer = setInterval(tick, 1000);
        });
      }
      chk.addEventListener("click", grade);
    },

    comp(el) {
      const r = window.__pm360Results;
      el.innerHTML = `<div class="demo"><h4>${T("comp_title")}</h4><div data-cb></div></div>`;
      const box = $("[data-cb]", el);
      if (!r) { box.innerHTML = `<p class="muted">${T("comp_none")}</p>`; return; }
      box.innerHTML = Object.keys(r).map(k => {
        const p = Math.round(r[k].ok / r[k].total * 100);
        return `<div class="bar-row"><span>${esc(k)}</span><span>${p}%</span></div>
                <div class="bar"><i style="width:${p}%"></i></div>`;
      }).join("");
    }
  };

  // Grafik chizish: f(x) funksiyasini 0..TM oralig'ida
  // Test savollari: turlari (c = tanlov, n = son, o = ochiq) va tarjima
  function testItems(m) {
    if (m && m.test) {
      const tp = lang === "uz" ? null : ((I[lang].tp || {})[D.topics.indexOf(m)] || null);
      return m.test.items.map((x, k) => {
        const t = tp && tp.test && tp.test[k];
        return {...x, q: t && t.q ? t.q : x.q, o: t && t.o ? t.o : x.o, ref: t && t.ref ? t.ref : x.ref, topic: tl(x.topic)};
      });
    }
    return questionsFor(m).map(x => ({type: "c", q: x.q, o: x.o, a: x.a, topic: x.topic, pts: 1}));
  }
  function renderItem(x, k, rnd) {
    const head = `<div class="fq">${k + 1}. ${esc(x.q)}</div>`;
    if (x.type === "c") return head + x.o.map((o, j) => `<label class="opt"><input type="radio" name="q${k}-${rnd}" value="${j}"> ${esc(o)}</label>`).join("");
    if (x.type === "n") return head + `<label>${T("test_num")}<input type="text" inputmode="decimal" autocomplete="off" data-n="${k}"></label>`;
    return head + `<label>${T("test_open")}<textarea class="concl" rows="3" data-o="${k}"></textarea></label>`;
  }

  function graph(svg, f, TM) {
    const N = 30, vals = [];
    for (let k = 0; k <= N; k++) vals.push(f(TM * k / N));
    const mx = Math.max(1e-6, ...vals.map(Math.abs)), mn = Math.min(0, ...vals);
    const Y = y => 170 - ((y - mn) / (mx - mn || 1)) * 140;
    const X = x => 40 + (x / (TM || 1)) * 260;
    const pts = vals.map((y, k) => `${X(TM * k / N).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");
    svg.innerHTML = `<line x1="40" y1="170" x2="300" y2="170" class="ax"/><line x1="40" y1="170" x2="40" y2="20" class="ax"/>
      <polyline points="${pts}" class="curve"/><text x="296" y="190" class="lbl">t</text>`;
  }

  function drawBall(cv, h, s) {
    const ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#3A2E1C"; ctx.fillRect(0, H - 6, W, 6);
    ctx.fillStyle = "#C9A227"; ctx.beginPath();
    ctx.arc(W / 2, 20 + (s / h) * (H - 46), 13, 0, Math.PI * 2); ctx.fill();
  }

  function animateDrop(cv, h) {
    const TT = Math.sqrt(2 * h / G) * 1000;
    let start = null;
    const frame = ts => {
      if (start === null) start = ts;
      const t = ts - start;
      drawBall(cv, h, Math.min(0.5 * G * (t / 1000) ** 2, h));
      if (t < TT) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ---------- MARSHRUTLASH (URL hash ishlatilmaydi) ---------- */
  function go(path) {
    const [p, arg, sub] = (path || "").split("/");
    cur = {p: p || "", a: arg, s: sub};
    draw();
  }

  function draw() {
    const {p, a: arg, s: sub} = cur;
    let html;
    if (p === "") html = home();
    else if (p === "mavzu") html = sub === undefined ? topic(+arg) : sectionPage(+arg, +sub);
    else if (p === "kat") html = category(arg);
    else if (p === "search") html = search(searchQ);
    else html = notFound();

    app.innerHTML = html;
    if (p === "mavzu" && sub !== undefined && window.PM360_FILES) {
      app.querySelectorAll("[data-files]").forEach(el => PM360_FILES.mount(el, el.dataset.files));
    }
    if (p === "mavzu" && sub !== undefined) {
      app.querySelectorAll("[data-demo]").forEach(el => {
        const name = el.dataset.demo;
        if (demos[name]) demos[name](el, D.topics[+arg]);
      });
    }
    const activeKey = p === "kat" ? "kat/" + arg : p === "mavzu" && catOf(+arg) ? "kat/" + D.topicCat[+arg] : p;
    document.querySelectorAll("[data-nav] [data-go]").forEach(x => x.classList.toggle("active", x.dataset.go === activeKey));
    window.scrollTo(0, 0);
  }

  // Statik matnlar (sarlavha, menyu, qidiruv, footer)
  function applyStatic() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = T(el.dataset.i18n));
    document.querySelectorAll("[data-i18n-ph]").forEach(el => el.setAttribute("placeholder", T(el.dataset.i18nPh)));
    document.querySelectorAll("[data-lang]").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));
  }

  function setLang(l) {
    lang = l;
    applyStatic();
    draw();
  }

  document.addEventListener("change", e => {
    const k = e.target.dataset && e.target.dataset.tick;
    if (k === undefined) return;
    ticks[k] = e.target.checked;
    const P = lang === "uz" ? I.uz.stm : (I[lang].stm || I.uz.stm);
    const pr = app.querySelector("[data-prog]");
    if (pr) pr.textContent = T("stm_prog", {n: ticks.filter(Boolean).length, t: P.length});
  });

  document.addEventListener("click", e => {
    const sv = e.target.closest("[data-lab-save]");
    if (sv) {
      notes[sv.dataset.labSave] = app.querySelector("[data-lab-text]").value;
      app.querySelector("[data-lab-msg]").textContent = T("lab_saved");
      return;
    }
    const el = e.target.closest("[data-go]");
    if (el) { e.preventDefault(); go(el.dataset.go); return; }
    const lb = e.target.closest("[data-lang]");
    if (lb) setLang(lb.dataset.lang);
  });

  const qInput = document.getElementById("q");
  qInput.addEventListener("input", () => {
    searchQ = qInput.value;
    if (searchQ.trim()) go("search"); else go("");
  });

  // Yordamchi (assistant.js) uchun API
  D.api = {
    T, getLang: () => lang, secT, secV, topT, catN, catV, fN, paras, questionsFor, formulasFor,
    current: () => cur, catOf: i => catOf(i)
  };

  applyStatic();
  go("");
})();
