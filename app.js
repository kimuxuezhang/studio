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
    "meeting-photo":["M4 7h24v19H4z M4 22l8-8 6 6 4-4 6 6 M22 11a2 2 0 1 1-4 0 2 2 0 1 1 4 0"],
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
    "meeting-photo":"Meeting Photo",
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
    if (skill.id === "meeting-photo") { showMeetingPhoto(skill,header); return; }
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
  function showMeetingPhoto(skill, header) {
    const thumbs = ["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"];
    const stickers = thumbs.map(src=>'<img width="38" height="38" alt="" src="data:image/webp;base64,' + src + '">').join("");
    $("tool-view").innerHTML = header +
      '<div class="work-grid video-guide photo-guide"><section class="panel"><h2>设置打码范围</h2>' +
      '<div class="animal-strip" aria-label="动物贴纸示例">' + stickers + '<span>共 16 款</span></div>' +
      '<label class="field">姓名处理<select id="photo-scope"><option value="me">保留我的名字</option><option value="none">遮住全部姓名</option></select></label>' +
      '<label class="field" id="photo-label">你在会议里的显示名或位置<input maxlength="60" id="photo-name" autocomplete="off" placeholder="例如 Kimu 或第一排左一"></label>' +
      '<label class="field">人像处理<select id="photo-retouch"><option value="light">轻修明显痘印</option><option value="off">只打码，保留原貌</option></select></label>' +
      '<p class="cost-note">这里生成处理指令。截图直接交给自己的 Codex 或 WorkBuddy，网页不收集图片，也不保存名字。</p></section>' +
      '<section class="panel"><h2>交给自己的 AI 处理</h2>' +
      '<ol><li>首次使用可下载独立技能包并解压。已安装的老师直接复制指令即可。</li>' +
      '<li>在能读取图片和运行命令的 Codex 或 WorkBuddy 中打开技能，附上截图和指令。</li></ol>' +
      '<div class="work-actions"><button id="photo-copy" class="primary" type="button">复制处理指令</button>' +
      '<a class="outline" href="' + esc(packageHref(skill.packageName)) + '" download="' + esc(skill.packageName) + '">下载独立技能包</a></div>' +
      '<label class="field">处理指令<textarea id="photo-prompt" rows="8" readonly></textarea></label>' +
      '<p class="cost-note">合成工具使用 Node.js 18+ 和 ImageMagick 7。轻修需要可用的图片编辑工具。</p></section></div>';
    drawIcons($("tool-view"));
    const prompt = $("photo-prompt"), name = $("photo-name"), scope = $("photo-scope"), retouch = $("photo-retouch");
    function update() {
      const all = scope.value === "none";
      $("photo-label").hidden = all;
      name.disabled = all;
      const target = all ? "遮住全部姓名，包括我自己的。" : name.value.trim()
        ? "保留我指定的显示名或位置 " + JSON.stringify(name.value.trim()) + " 对应的姓名及其重复出现处，其余全部遮住。"
        : "保留我本人的姓名，其余全部遮住。不能确定哪个是我时，先问我在会议里的显示名。";
      const skin = retouch.value === "off" ? "这次只打码，人物像素保持原样。" : "只对有明显痘印的老师做自然轻修，保留肤质、五官和表情。";
      prompt.value = "请用 kimu-meeting-photo 处理我附上的会议截图。读取独立包的 SKILL.md 或整包的 references/kimu-meeting-photo/method.md。\n" +
        target + "逐张查看姓名条和正在讲话的提示。先清除应遮挡的全部文字，再贴动物头像，同一人在各图用同一贴纸。保留麦克风、头像、边框和布局。\n" +
        skin + "逐处放大检查姓名边缘，按原图尺寸分别导出扁平 PNG 副本，保留原件，不代发。";
    }
    for(const el of [name,scope,retouch]) el.addEventListener("input",update);
    update();
    $("photo-copy").addEventListener("click",async()=>{
      update();
      if (!await copyText(prompt.value,"已复制处理指令，请和会议截图一起交给自己的 AI")) { prompt.focus();prompt.select(); }
    });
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
