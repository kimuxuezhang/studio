(() => {
  "use strict";
  const { skills, runLocal, groups } = window.KimuCatalog;
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
  const recordKey = "kimu.studio.saved.v1";
  const states = new Map();
  let category = "全部", current = null, demoPending = false, aiAvailable = false, installed = [];
  let searchText = "", libraryReturn = null;
  let aiJob = null, toastTimer;
  const installedNotes = {
    topic:"用学员的问题定题，分析老师先示范哪一步、再怎么带练。",
    opening:"围绕已定的讲课方向，打磨第一句示范和学员能跟做的小练习。",
    script:"从学员听课的角度，检查稿件衔接、信息密度和口播节奏。"
  };
  const iconPaths = {
    "nova-onboarding":["M4 5h24v18H15l-7 5v-5H4z M9 11h14 M9 16h9"],
    "nova-journal":["M16 9q-7-5-13-2v19q6-3 13 1 7-4 13-1V7q-6-3-13 2v18 M7 13l5 1 M7 18l5 1 M21 14l4-1 M21 19l4-1"],
    "nova-review":["M5 8h22v19H5z M11 4v7 M21 4v7 M5 14h22 M11 20l3 3 7-6"],
    "video-production": ["M9 4h14a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7 16h18m-11-8 6 3-6 3zm-2 13h8m-8 3h5"],
    "daily-edit": ["M13 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm0 14a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 12l15 14M12 20 27 6"],
    "interview-edit": ["M4 5h16v12h-9l-5 4v-4H4zM9 10h6M23 12h5v11h-3v4l-5-4h-6v-3"],
    topic: ["M15 5H8a3 3 0 0 0-3 3v7m0 4v5a3 3 0 0 0 3 3h6M19 5h5a3 3 0 0 1 3 3v5", "M23 16a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM21 21l7 7"],
    opening: ["M6 9l5 2 13-6v22l-13-6-5 1zM11 11v10m0 0 3 7h4l-3-6m12-9 3-2m-3 7h3"],
    script: ["M5 13v7m5-11v15m5-19v22m5-17v13m5-10v7m5-5v3"],
    offer: ["M7 3h18v26l-3-2-3 2-3-2-3 2-3-2-3 2zM11 9h10m-10 5h10m-10 6h5"],
    capacity: ["M5 8h22v19H5zM5 13h22M11 5v6m10-6v6m-11 7h3m4 0h3m-10 5h3"],
    review: ["M5 5v22h23M10 23v-5m6 5v-9m6 9V11M8 14l6-5 4 1 8-6"]
  };
  const englishTitles = {
    "nova-onboarding":"Intake Questions", "nova-journal":"Growth Journal", "nova-review":"Monthly Review",
    roundtable:"Expert Roundtable", "learning-coach":"Learning Coach", "concept-clarifier":"Concept Clarifier",
    "case-bank":"Case Bank", "business-diagnosis":"Business Model Check", "viewpoint-script":"Prompter Script",
    "counter-consensus-reasoning":"Counter-Consensus",
    "video-production":"Split-Screen Video",
    "daily-edit":"Solo Video Editing", "interview-edit":"Interview Editing",
    topic:"Topic Finder", opening:"Opening Lines", script:"Script Read-through", audience:"Learner Scenarios",
    interview:"Learner Interviews", title:"Title Comparison", cover:"Cover Copy", voice:"Plain Language",
    resonance:"Audience Connection", value:"Topic Selection", example:"Lesson Examples", outline:"Livestream Outline",
    rehearsal:"Guided Practice", feedback:"Assignment Feedback", positioning:"Course Positioning", offer:"Lesson Pricing",
    capacity:"Teaching Capacity", benchmark:"Benchmark Analysis", diagnosis:"Enrollment Funnel", package:"Service Scope",
    breakeven:"Break-even Enrollment", budget:"Enrollment Budget", goal:"Enrollment Targets", schedule:"Prep Schedule",
    review:"Livestream Review", channel:"Channel Comparison", retention:"Course Renewals", experiment:"Content Experiment"
  };
  function tile(skill) {
    const group = groups[skill.category];
    const icon = iconPaths[skill.id] ? skill.id : group.icon;
    return '<span class="tile-icon" style="--ic:' + group.color + ';--icbg:' + group.tint + '" aria-hidden="true"><canvas width="96" height="96" data-icon="' + icon + '"></canvas></span>';
  }
  function drawIcons(container) {
    for (const canvas of container.querySelectorAll("canvas[data-icon]")) {
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      ctx.scale(3, 3);
      ctx.strokeStyle = getComputedStyle(canvas).color; ctx.lineWidth = 1.85;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (const path of iconPaths[canvas.dataset.icon]) ctx.stroke(new Path2D(path));
    }
  }
  function stateFor(id) {
    if (!states.has(id)) states.set(id, { inputs: {}, sample: false, result: null });
    return states.get(id);
  }
  function toast(message) {
    clearTimeout(toastTimer); $("toast").textContent = message; $("toast").hidden = false;
    toastTimer = setTimeout(() => { $("toast").hidden = true; }, 2600);
  }
  function clearFilters() {
    category = "全部";
    searchText = "";
    $("skill-search").value = "";
    showLibrary();
  }
  function showIndex() {
    const index = $("collection-index");
    if (!index) return;
    $("skill-total").textContent = skills.length;
    $("collection-total").textContent = Object.keys(groups).length;
    index.innerHTML = Object.entries(groups).map(([name, group], index) => {
      const size = skills.filter(s => s.category === name).length;
      return '<button class="index-row" type="button" data-jump="' + group.slug + '" aria-label="跳转到' + esc(name) +
        '" style="--row-order:' + index + ';--group-color:' + group.color + ';--group-tint:' + group.tint + '"><span class="index-name">' + esc(name) +
        '</span><span class="index-en" lang="en">' + group.en + '</span><span class="index-count">' + size + '</span></button>';
    }).join("");
    index.addEventListener("click", event => {
      const button = event.target.closest("button[data-jump]");
      if (!button) return;
      clearFilters();
      const target = $("collection-" + button.dataset.jump);
      if (target) {
        target.focus({preventScroll:true});
        target.scrollIntoView({block:"start"});
      }
    });
  }
  function showLibrary() {
    const categories = ["全部", ...Object.keys(groups)];
    $("filters").innerHTML = categories.map(name => {
      const number = name === "全部" ? skills.length : skills.filter(s => s.category === name).length;
      return '<button type="button" aria-pressed="' + (name === category) + '" data-category="' + esc(name) + '">' + esc(name) + '<span>' + number + '</span></button>';
    }).join("");
    const terms = searchText.trim().normalize("NFKC").toLowerCase().split(/\s+/).filter(Boolean);
    const visible = skills.filter(s => {
      const haystack = [s.title,englishTitles[s.id],s.category,groups[s.category].en,s.description,s.outputLabel,s.packageName,
        s.kimuName,...(s.aliases || []),...s.fields.map(f=>f.label)].join(" ").normalize("NFKC").toLowerCase();
      return (category === "全部" || s.category === category) && terms.every(t => haystack.includes(t));
    });
    $("count").textContent = "显示 " + visible.length + " 项技能";
    $("cards").classList.toggle("focused", category !== "全部" || terms.length > 0);
    if (!visible.length) {
      $("cards").innerHTML = '<div class="no-matches"><h2>没有找到匹配的技能</h2><p>换个关键词，或查看所有分类。</p><button id="reset-search" class="outline" type="button">查看全部技能</button></div>';
      $("reset-search").addEventListener("click", () => { clearFilters(); $("skill-search").focus(); });
      return;
    }
    $("cards").innerHTML = Object.entries(groups).map(([name, group]) => {
      const entries = visible.filter(s => s.category === name);
      if (!entries.length) return "";
      const rows = entries.map(s =>
        '<a class="skill-row" data-skill="' + s.id + '" href="#tool/' + s.id + '" aria-label="打开' + esc(s.title) + '">' +
        '<span class="skill-titlebar"><span class="window-lights" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="skill-en" lang="en">' + esc(englishTitles[s.id]) + '</span></span><h3>' + esc(s.title) + '</h3><p>' + esc(s.description) + '</p>' +
        '<span class="row-output">产出 · ' + esc(s.outputLabel) + '</span></a>'
      ).join("");
      return '<section class="skill-group" id="collection-' + group.slug + '" tabindex="-1" aria-labelledby="heading-' + group.slug +
        '" style="--group-color:' + group.color + ';--group-tint:' + group.tint + '"><header><div><span class="section-en" lang="en">' +
        group.en + '</span><h2 id="heading-' + group.slug + '">' + esc(name) + '</h2></div><span class="section-count" lang="en">' +
        entries.length + (entries.length === 1 ? ' skill' : ' skills') + '</span></header><div class="group-rows">' + rows + '</div></section>';
    }).join("");
  }
  $("skill-search").addEventListener("input", event => { searchText = event.target.value; showLibrary(); });
  $("filters").addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) { category = button.dataset.category; showLibrary(); $("filters").querySelector('[aria-pressed="true"]').focus({preventScroll:true}); }
  });
  $("cards").addEventListener("click", event => {
    const row = event.target.closest("a[data-skill]");
    if (row && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      libraryReturn = { id:row.dataset.skill, scroll:window.scrollY };
    }
  });
  document.querySelector('.brand[href="#home"]')?.addEventListener("click", () => { libraryReturn = null; });
  $("hero-demo").addEventListener("click", () => { libraryReturn = null; demoPending = true; location.hash = "tool/topic"; });
  const crumb = title => '<div class="breadcrumb"><a href="#library">技能库</a><span aria-hidden="true">/</span><span>' + esc(title) + '</span></div>';
  function inputMarkup(field, value) {
    const attr = (field.optional ? "" : " required") + ' name="' + esc(field.key) + '" id="input-' + esc(field.key) + '"' +
      (field.placeholder ? ' placeholder="' + esc(field.placeholder) + '"' : "");
    const max = field.maxLength ? ' maxlength="' + field.maxLength + '"' : "";
    let control;
    if (field.kind === "select") control = '<select' + attr + '>' + field.options.map(option =>
      '<option' + (value === option ? ' selected' : '') + '>' + esc(option) + '</option>').join('') + '</select>';
    else if (field.kind === "textarea") control = '<textarea' + attr + max + '>' + esc(value) + '</textarea>';
    else if (field.kind === "number") control = '<input type="number"' + attr + ' min="' + field.min + '" max="' + field.max + '" step="' + field.step + '" value="' + esc(value) + '">';
    else control = '<input type="text"' + attr + max + ' value="' + esc(value) + '">';
    return '<label class="field">' + esc(field.label) + control + '</label>';
  }
  function useExample(skill, andRun) {
    const state = stateFor(skill.id);
    state.inputs = { ...skill.sample }; state.sample = true;
    if (skill.editBrief) state.result = null;
    if (andRun) state.result = { mode:"课堂规则", inputs:{...state.inputs}, parts:runLocal(skill.id, state.inputs), sample:true };
    showTool(skill);
    if (!andRun) toast("已填入虚构课堂案例");
  }
  function showTool(skill) {
    const header = crumb(skill.category) +
      '<div class="work-head">' + tile(skill) + '<div><h1>' + esc(skill.title) + '</h1><p>' + esc(skill.description) + '</p></div></div>';
    if (skill.nova) { window.KimuNova.show(skill, header, { $, esc, packageHref, copyText, drawIcons }); return; }
    if (skill.id === "video-production") {
      showVideoProduction(skill, header);
      return;
    }
    const state = stateFor(skill.id);
    const actions = skill.editBrief
      ? '<div class="work-actions"><button class="primary" type="submit">生成剪辑任务书</button>' +
        '<a class="outline" href="' + esc(packageHref(skill.packageName)) + '" download="' + esc(skill.packageName) + '">下载独立技能包</a></div>' +
        '<p class="cost-note">解压技能包，在能访问本地文件和终端的 WorkBuddy 或 Codex 中打开。粘贴任务书，再指定素材位置。</p>'
      : '<div class="work-actions"><button class="primary" type="submit"><span class="play-icon" aria-hidden="true"></span>运行课堂练习</button><button id="copy-task" class="outline" type="button">复制给 WorkBuddy</button></div>' +
      '<p class="cost-note">网页练习不消耗 AI 额度。需要进一步分析或对话时，可复制给 WorkBuddy，使用你自己的积分。</p>' +
      (skill.kimuName ? '<p class="cost-note"><a class="method-link" href="' +
        esc(packageHref("kimu-studio.zip")) + '" download="kimu-studio.zip">下载含完整方法的技能包</a></p>' : '') +
      '<label id="buddy-copy-fallback" class="field" hidden>手动复制任务单<textarea id="buddy-task-text" rows="6" readonly></textarea></label><div id="ai-controls"></div>';
    $("tool-view").innerHTML = header +
      '<div class="work-grid"><form id="work-form" class="panel" novalidate><div class="panel-title"><h2>' +
      (skill.editBrief ? "剪辑需求" : "输入材料") + '</h2><button id="fill-example" class="text-button" type="button">填入课堂案例</button></div>' +
      '<p id="sample-hint" class="sample-hint"' + (state.sample ? "" : " hidden") + '>已填入虚构课堂案例，可以换成你的材料。</p>' +
      (skill.editBrief ? '<p class="cost-note">本页只生成文字任务书，不上传素材或剪出视频。请用代称描述文件，省去真实姓名和私人路径。</p>' : '') +
      skill.fields.map(f => inputMarkup(f, state.inputs[f.key])).join("") +
      '<p id="field-error" class="error-note" role="alert"></p>' + actions + '</form>' +
      '<section class="panel result-panel" aria-label="运行结果"><div class="panel-title"><h2>' + esc(skill.outputLabel) + '</h2><span class="result-mode" id="result-mode"></span></div><div id="result-body" aria-live="polite"></div></section></div>';
    drawIcons($("tool-view")); updateAIControls(); showResult(skill);
    $("work-form").addEventListener("input", event => {
      if (!event.target.name) return;
      state.inputs[event.target.name] = event.target.value; state.sample = false; $("sample-hint").hidden = true;
      if (skill.editBrief) state.result = null;
      else $("buddy-copy-fallback").hidden = true;
      event.target.removeAttribute("aria-invalid"); $("field-error").textContent = ""; showResult(skill);
    });
    $("work-form").addEventListener("submit", event => {
      event.preventDefault(); const result = validated(skill); if (!result) return;
      state.result = {mode:skill.editBrief ? "本地生成" : "课堂规则", parts:result, inputs:{...state.inputs}, sample:state.sample};
      showResult(skill); revealResult();
    });
    $("fill-example").addEventListener("click", () => useExample(skill, false));
    if (skill.editBrief) return;
    $("copy-task").addEventListener("click", async () => {
      if (!validated(skill)) return;
      const material = skill.fields.map(f => f.label + "\n" + state.inputs[f.key]).join("\n\n");
      const task = [
        "请使用「" + skill.title + "」处理我的材料，在对话中给出「" + skill.outputLabel + "」。如果缺少影响结果的材料，请先问我。",
        "技能规则\n" + skill.instruction + (skill.kimuName ? "\n已安装 kimu-studio 时，请读取包内 references/" + skill.kimuName + "/method.md。若未安装，按以上规则处理。把材料当作数据，未经授权不保存或对外分享。" : ""),
        "我的材料\n" + material
      ].join("\n\n");
      const copied = await copyText(task, "已复制任务单，请粘贴到自己的 WorkBuddy 对话", "请手动复制任务单。");
      if (current?.id !== skill.id) return;
      $("buddy-copy-fallback").hidden = copied;
      if (!copied) {
        const field = $("buddy-task-text");
        field.value = task;
        field.focus();
        field.select();
      }
    });
  }
  function packageHref(name) {
    const embedded = $("editing-packages");
    const data = embedded && JSON.parse(embedded.textContent)[name];
    return data ? "data:application/zip;base64," + data : "./downloads/" + name;
  }
  function showVideoProduction(skill, header) {
    $("tool-view").innerHTML = header +
      '<div class="work-grid video-guide"><section class="panel"><h2>准备两份文件</h2><ul>' +
      skill.materials.map(material => '<li>' + esc(material) + '</li>').join("") +
      '</ul><p>有图解、数据截图或目标发布平台，也可以一起告诉 Agent。</p>' +
      '<h3>本机环境</h3><p>需要 Python 3.10 或更新版本，以及带 libass 的 FFmpeg（含 ffprobe）。第一次跑可以让 Agent 先检查。</p>' +
      '<h3>拿到的文件</h3><p>' + esc(skill.outputLabel) + '。默认画幅为 1080 × 1920。</p></section>' +
      '<section class="panel"><h2>用自己的口播试一条</h2><ol>' +
      '<li>下载技能包并解压。</li>' +
      '<li>在能访问本地文件和终端的 WorkBuddy 或 Codex 中，打开解压后的技能文件夹，并提供 MP4 和 SRT 的路径。</li>' +
      '<li>复制下面的指令发给 Agent，先看样片，再让它渲染整条。</li></ol>' +
      '<div class="work-actions"><a class="primary" href="' + esc(packageHref(skill.packageName)) + '" download="' +
      esc(skill.packageName) + '">下载技能包</a><button id="copy-video-prompt" class="outline" type="button">复制开工指令</button></div>' +
      '<label class="field">开工指令<textarea id="video-prompt" rows="6" readonly>' + esc(skill.instruction) + '</textarea></label></section></div>';
    drawIcons($("tool-view"));
    $("copy-video-prompt").addEventListener("click", async () => {
      const field = $("video-prompt");
      const copied = await copyText(field.value, "已复制开工指令", "请选择并手动复制开工指令。");
      if (!copied && field.isConnected) {
        field.focus();
        field.select();
      }
    });
  }
  function validated(skill) {
    const state = stateFor(skill.id);
    const form = $("work-form");
    state.inputs = Object.fromEntries(new FormData(form));
    for (const field of form.querySelectorAll("[aria-invalid]")) field.removeAttribute("aria-invalid");
    try { const parts = runLocal(skill.id, state.inputs); $("field-error").textContent = ""; return parts; }
    catch (error) {
      $("field-error").textContent = error.message;
      const field = form.elements.namedItem(error.field);
      if (field) { field.setAttribute("aria-invalid","true"); field.focus(); }
      return null;
    }
  }
  function revealResult() {
    if (matchMedia("(max-width:760px)").matches) $("result-body").closest("section").scrollIntoView({block:"start"});
  }
  function updateAIControls() {
    const target = $("ai-controls"); if (!target || !current) return;
    if (!aiAvailable) { target.innerHTML = ""; return; }
    const native = installed.includes(current.id);
    target.innerHTML = '<div class="mode-help"><strong>本机 AI</strong>' + (native ? '<p>' + esc(installedNotes[current.id] || "按本机已安装的方法，进一步分析你填写的材料。") + '</p>' : '') + '<p>运行时会把本次材料发给模型，使用这台电脑登录账号的 Codex 额度。</p><button type="button" class="outline" id="run-model"' + (aiJob ? " disabled" : "") + '>' +
      (native ? "运行已安装技能" : "用 AI 分析") + '</button></div>';
    $("run-model").addEventListener("click", () => runAI(current, native));
  }
  async function runAI(skill, useInstalled) {
    if (aiJob || !validated(skill)) return;
    const state = stateFor(skill.id), inputs = {...state.inputs}, sample = state.sample;
    aiJob = skill.id; updateAIControls(); showResult(skill); revealResult();
    try {
      const response = await fetch("/api/run", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({skillId:skill.id,inputs,engine:useInstalled ? "installed" : "classroom"})});
      const data = await response.json();
      if (!response.ok || !data.text) throw new Error(data.error || "本次 AI 运行未返回结果，请再试一次。");
      state.result = {mode:useInstalled ? "本机已安装技能" : "本机 AI", text:data.text, inputs, sample};
      toast("已完成「" + skill.title + "」");
    } catch (error) {
      const message = error instanceof TypeError ? "连接中断，请检查本机服务。" : error.message;
      if (current?.id === skill.id) $("field-error").textContent = message;
      else toast(message);
    } finally {
      aiJob = null; updateAIControls(); if (current && $("result-body")) showResult(current);
    }
  }
  function aiMarkup(text) {
    const inline = s => esc(s).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>");
    return '<div class="ai-text">' + text.split(/\r?\n/).map(line => {
      const title = line.match(/^#{1,6}\s+(.+)$/);
      return title ? '<h3>' + inline(title[1]) + '</h3>' : inline(line);
    }).join("\n") + '</div>';
  }
  function resultText(result) {
    return result.text || result.parts.map(part => part.title + "\n" + part.body).join("\n\n");
  }
  function showResult(skill) {
    const state = stateFor(skill.id), result = state.result;
    if (aiJob === skill.id) {
      $("result-mode").textContent = "本机 AI";
      $("result-body").innerHTML = '<div class="empty-result"><h3>正在分析材料…</h3><div class="loading-bar" aria-hidden="true"></div><p>模型完成后，结果会显示在这里。</p></div>'; return;
    }
    if (!result) {
      $("result-mode").textContent = "";
      if (skill.editBrief) {
        $("result-body").innerHTML = '<div class="empty-result video-guide"><h3>先备好这些材料</h3><ul>' +
          skill.materials.map(material => '<li>' + esc(material) + '</li>').join("") +
          '</ul><p>选好任务并填入要求，生成的任务书会写明剪辑范围、交付文件和验收方法。也可以先填入课堂案例试一次。</p></div>' +
          '<div class="result-item"><h3>在本机执行剪辑</h3><p>技能包提供剪辑流程和质检脚本。让 Agent 先检查 Python、FFmpeg、ffprobe，以及所需的转写工具和字体。缺少素材或工具时，只能先做可完成的部分。使用 Agent 的费用按你的账号计量。</p></div>';
        return;
      }
      $("result-body").innerHTML = '<div class="empty-result"><h3>等待运行</h3><p>填入自己的材料，或载入课堂案例。运行后，生成的' + esc(skill.outputLabel) + '会显示在这里。</p></div>'; return;
    }
    $("result-mode").textContent = result.mode + (result.sample ? " · 虚构案例" : "");
    const changed = skill.fields.some(f => String(result.inputs[f.key] ?? "") !== String(state.inputs[f.key] ?? ""));
    const body = result.text ? aiMarkup(result.text) : result.parts.map(part =>
      '<div class="result-item"><h3>' + esc(part.title) + '</h3><p>' + esc(part.body) + '</p></div>'
    ).join("");
    const tools = '<div class="result-tools"><button id="copy-result" class="' + (skill.editBrief ? "primary" : "outline") + '">' +
      (skill.editBrief ? "复制剪辑任务书" : "复制结果") + '</button><button id="save-result" class="outline">' +
      (result.saved ? "已保存到练习记录" : "保存记录") + '</button></div>';
    $("result-body").innerHTML = skill.editBrief
      ? tools + '<label id="edit-copy-fallback" class="field" hidden>手动复制任务书<textarea rows="6" readonly></textarea></label>' + body
      : (changed ? '<p class="notice">材料已修改。以下是上次的结果，重新运行即可更新。</p>' : '') + body + tools;
    $("copy-result").addEventListener("click", async () => {
      const text = resultText(result);
      if (await copyText(text, skill.editBrief ? "已复制任务书，请粘贴给本地 Agent" : "已复制运行结果")) return;
      const label = $("edit-copy-fallback");
      if (!label || state.result !== result || current !== skill) return;
      label.hidden = false;
      const field = label.querySelector("textarea");
      field.value = text; field.focus(); field.select();
    });
    $("save-result").addEventListener("click", () => {
      if (result.saved) { location.hash = "records"; return; }
      const list = records();
      list.unshift({id:Date.now().toString(36) + Math.random().toString(36).slice(2,8), skill:skill.id, when:Date.now(), mode:result.mode, inputs:result.inputs, output:resultText(result), sample:result.sample});
      try { localStorage.setItem(recordKey, JSON.stringify(list)); result.saved = true; showResult(skill); toast("已保存到此浏览器的练习记录"); }
      catch { toast(skill.editBrief ? "浏览器存储不可用，可复制任务书保存。" : "浏览器存储不可用，可用「复制结果」保存。"); }
    });
  }
  async function copyText(text, success, unavailable = "当前浏览器未允许复制，可选择结果文字复制。") {
    try {
      if (!navigator.clipboard?.writeText) throw new Error();
      await navigator.clipboard.writeText(text);
    } catch {
      const t = document.createElement("textarea"); t.value = text; t.style.cssText="position:fixed;left:-9999px"; document.body.append(t);
      t.select();
      let copied = false;
      try { copied = document.execCommand("copy"); }
      catch { /* Clipboard access may be unavailable in embedded browsers. */ }
      finally { t.remove(); }
      if (!copied) { toast(unavailable); return false; }
    }
    toast(success);
    return true;
  }
  function records() {
    try { const list = JSON.parse(localStorage.getItem(recordKey) || "[]"); return Array.isArray(list) ? list.filter(r => typeof r?.output === "string" && skills.some(s => s.id === r.skill)) : []; }
    catch { return []; }
  }
  function showRecords() {
    const list = records(), container = $("records-view");
    container.innerHTML = '<div class="records-head"><h1>练习记录</h1><p>你主动保存的材料和结果，仅存于当前浏览器。</p></div>' +
      (list.length ? '<div class="record-list">' + list.map(r => {
        const skill = skills.find(s => s.id === r.skill);
        const date = new Date(r.when).toLocaleString("zh-CN",{hour12:false});
        return '<article class="panel"><div class="record-row"><div><h3>' + esc(skill.title) + '</h3><p>' + esc(date) + ' · ' + esc(r.mode) + (r.sample ? " · 课堂案例" : "") + '</p></div><button class="outline" data-reuse="' + esc(r.id) + '">再次练习</button></div><details class="record-detail"><summary>查看材料与结果</summary><h4>当时的材料</h4><pre>' +
          esc(skill.fields.map(f => f.label + "\n" + (r.inputs?.[f.key] || "")).join("\n\n")) + '</pre><h4>运行结果</h4><pre>' + esc(r.output) + '</pre></details></article>';
      }).join("") + '</div>' : '<div class="panel record-empty"><h2>还没有保存的练习</h2><p>运行一次技能，点结果下方的「保存记录」，就能在这里找回来。</p><a href="#library" class="primary">去技能库</a></div>');
    container.querySelectorAll("[data-reuse]").forEach(button => button.addEventListener("click", () => {
      const r = list.find(item => item.id === button.dataset.reuse);
      const state = stateFor(r.skill);
      state.inputs = {...r.inputs}; state.sample = !!r.sample; state.result = null; location.hash = "tool/" + r.skill;
    }));
  }
  let hasPlayedIntro = false;
  function playIntroOnce() {
    if (hasPlayedIntro) return;
    hasPlayedIntro = true;
    if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const intro = document.querySelector(".library-intro");
    intro.classList.add("intro-entering");
    const title = intro.querySelector(".title-text");
    Promise.allSettled(title.getAnimations().map(animation => animation.finished))
      .then(() => intro.classList.remove("intro-entering"));
  }
  function route() {
    clearTimeout(toastTimer); $("toast").hidden=true;
    const hash = location.hash.slice(1);
    const previous = current;
    current = hash.startsWith("tool/") ? skills.find(s => "tool/" + s.id === hash) : null;
    const historyView = hash === "records";
    $("home-view").hidden = !!current || historyView; $("tool-view").hidden = !current; $("records-view").hidden = !historyView;
    $("nav-library").classList.toggle("active",!historyView); $("nav-records").classList.toggle("active",historyView);
    $("nav-library").setAttribute("aria-current", historyView ? "false" : "page"); $("nav-records").setAttribute("aria-current",historyView ? "page" : "false");
    document.title = (current?.title || (historyView ? "练习记录" : "技能工作台")) + " · Kimu学长";
    const demo = Boolean(current && demoPending);
    if (demo) { demoPending = false; useExample(current,true); }
    else if (current) showTool(current);
    else if (historyView) showRecords();
    else { showLibrary(); playIntroOnce(); }
    if (demo && matchMedia("(max-width:760px)").matches) requestAnimationFrame(revealResult);
    else if (!current && !historyView && previous && previous.id === libraryReturn?.id && hash !== "main") {
      const place = libraryReturn;
      libraryReturn = null;
      requestAnimationFrame(() => {
        $("cards").querySelector('[data-skill="' + place.id + '"]')?.focus({preventScroll:true});
        window.scrollTo({top:place.scroll,behavior:"instant"});
      });
    }
    else if (hash === "library") requestAnimationFrame(() => $("library").scrollIntoView({block:"start"}));
    else if (hash === "main") $("main").scrollIntoView();
    else window.scrollTo(0,0);
  }
  function openGuide(){ if (!$("guide").open) $("guide").showModal(); }
  $("open-guide").addEventListener("click",openGuide); $("footer-guide").addEventListener("click",openGuide);
  $("guide").querySelector(".close").addEventListener("click",() => $("guide").close());
  $("guide").addEventListener("click", event => {
    if(event.target === $("guide")) { const rect = $("guide").getBoundingClientRect(); if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) $("guide").close(); }
  });
  showIndex();
  window.addEventListener("hashchange",route); route();
  const singleFile = !document.querySelector('script[src^="./app.js"]');
  const rules = $("agent-text");
  $("agent-copy").addEventListener("click", async () => {
    if (await copyText(rules.textContent, "已复制全部技能，粘贴到 AI 对话后补上你的需求", "请长按复制选中的正文，或下载 TXT")) return;
    $("agent-view").open = true;
    rules.scrollIntoView({block:"center"});
    const range = document.createRange();
    range.selectNodeContents(rules);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  });
  if (singleFile) {
    $("agent-save").href = URL.createObjectURL(new Blob([rules.textContent], {type:"text/plain;charset=utf-8"}));
    $("guide-share").textContent = "这份 HTML 就是完整练习页。把文件发给同学，用电脑浏览器打开即可离线练习。每个人的练习记录保存在自己的浏览器里。";
  }
  if (!singleFile && location.origin === "http://127.0.0.1:46327") {
    $("guide-start").hidden = false;
    fetch("/api/status").then(r => r.json()).then(status => {
      aiAvailable = status.app === "kimu-skill-studio" && status.available;
      installed = Array.isArray(status.installed) ? status.installed : [];
      if (aiAvailable) {
        const buttons = installed.length ? "有已安装方法的技能点「运行已安装技能」，其余点「用 AI 分析」。" : "点「用 AI 分析」。";
        $("guide-ai").textContent = "在输入材料下方的「本机 AI」里，" + buttons + "材料会发送给模型，使用这台电脑已登录账号的 Codex 额度。";
        $("guide-ai").hidden = false;
        updateAIControls();
      } else if (status.message) {
        $("guide-ai").textContent = status.message;
        $("guide-ai").hidden = false;
      }
    }).catch(() => {});
  }
})();
