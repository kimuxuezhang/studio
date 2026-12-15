/* Classroom exercises are self-contained and can run with the network disconnected. */
(function (root, factory) {
  const modules = root ? [root.KimuContentTools, root.KimuCreatorTools, root.KimuStudioTools,
    root.KimuReasoningTools, root.KimuViewpointTools, root.KimuEvidenceTools]
    : [require("./content-tools.js"), require("./creator-tools.js"), require("./studio-tools.js"),
      require("./reasoning-tools.js"), require("./viewpoint-tools.js"), require("./evidence-tools.js")];
  const catalog = factory(modules);
  if (root) root.KimuCatalog = catalog;
  if (typeof module !== "undefined" && module.exports) module.exports = catalog;
})(typeof window === "undefined" ? null : window, function (modules) {
  "use strict";

  const groups = {
    "内容创作": {en:"Content Creation", slug:"content-creation", icon:"opening", color:"#efb861", tint:"#2c261c"},
    "课堂教学": {en:"Teaching Practice", slug:"teaching-practice", icon:"script", color:"#65d3be", tint:"#142d2a"},
    "工作室经营": {en:"Studio Operations", slug:"studio-operations", icon:"offer", color:"#a8bde3", tint:"#1f2839"},
    "数据复盘": {en:"Performance Review", slug:"performance-review", icon:"review", color:"#d9a6b4", tint:"#30252d"},
    "学习与决策": {en:"Learning & Decisions", slug:"learning-decisions", icon:"topic", color:"#c5aff6", tint:"#28233b"}
  };

  const field = (key, label, placeholder, maxLength = 180) => ({
    key, label, placeholder, kind: "text", maxLength
  });
  const paragraph = (key, label, placeholder, maxLength = 720) => ({
    key, label, placeholder, kind: "textarea", maxLength
  });
  const number = (key, label, placeholder, min, max, step) => ({
    key, label, placeholder, kind: "number", min, max, step
  });

  const skills = [
    {
      id: "video-production", title: "口播上下分屏", category: "内容创作",
      description: "把横屏口播做成竖屏短视频。上半屏保留原声和人物，下半屏按讲解配图解、截图或动效。",
      outputLabel: "竖屏审片 MP4、SRT 和 ASS 字幕",
      fields: [],
      packageName: "kimu-video-production.zip", kimuName: "kimu-video-production",
      materials: ["带原声的横屏口播 MP4", "和原片时间轴一致的 SRT 字幕"],
      instruction: "请用 kimu-video-production 技能处理我提供的横屏口播 MP4 和同版 SRT。读取单独技能的 SKILL.md 或一人工作室包内的 references/kimu-video-production/method.md，检查本机渲染环境，先做一段 1080×1920 的上下分屏样片。上半屏保留人物、原声和字幕，下半屏按口播内容安排图解或我提供的截图。等我确认样片后，再输出整条审片 MP4 和同一时间轴的 SRT、ASS 字幕。"
    },
    {
      id: "topic", title: "选题切口", category: "内容创作",
      description: "从学员卡住的一步，挑出今天用手机能讲清楚的一题。",
      outputLabel: "微课选题单",
      fields: [
        field("reader", "你想教谁，遇到了什么场合", "例如，明天要参加英语面试的在职学员", 140),
        field("question", "学员会怎样开口问", "用学员的口吻写下一个具体问题", 200),
        paragraph("evidence", "你准备在课上示范什么", "写一句范例或一个解题步骤，可以用 ___ 留出填空", 540)
      ],
      sample: {
        reader: "准备英语面试、能写自我介绍但开口会卡住的在职学员",
        question: "背了半页英文自我介绍，一开口就忘，第一句怎么说？",
        evidence: "Hi, I’m ___. I work in ___. 第一处填自己的名字，第二处填自己的行业。"
      },
      instruction: "你在帮一位独立教师备一段可以直接用手机讲的微课。根据老师填写的学员、提问和示范，给出一个可以当场回答的选题、老师能说出口的一句开场、一段示范和一道能立刻跟做的练习。标明学员怎样自行检查。只使用填入的教学材料，不编造真实学员、教学成果、数据或证言。"
    },
    {
      id: "opening", title: "口播开头", category: "内容创作",
      description: "同一段讲解试两种开场，一次先问，一次先带着学员做。",
      outputLabel: "试讲开场稿",
      fields: [
        field("question", "学员上课前最想问什么", "例如，自我介绍的第一句怎么说？", 200),
        field("shot", "老师可以说给学员听的示范", "写下你能直接念出来的一句示范或讲解", 260),
        field("action", "要让学员当场做哪一步", "例如，换成自己的名字和行业，再开口说一次", 200)
      ],
      sample: {
        question: "背了半页英文自我介绍，一开口就忘，第一句怎么说？",
        shot: "Hi, I’m Lin. I work in education.",
        action: "换成自己的名字和行业，把这两句连起来说一遍"
      },
      instruction: "替独立教师写两段对着手机就能念的开场。一版从学员问题切入，一版先让学员做一次。自然衔接老师自己提供的示范原句和课堂动作，给学员留开口时间。使用第一人称讲课语气，不编造人物经历、班级规模或成绩。"
    },
    {
      id: "script", title: "口播体检", category: "内容创作",
      description: "试算讲解和跟读要多久，找出需要换气、需要留白的一句。",
      outputLabel: "试讲体检单",
      fields: [
        paragraph("script", "准备对手机说的讲稿", "粘贴原稿。要给学员时间时，用 [停5秒] 标记", 6000),
        number("seconds", "这段试讲有几秒", "例如 30，包含跟练时间", 1, 3600, 1),
        field("action", "最后想让学员做什么", "例如，换成自己的行业，再说一次", 200)
      ],
      sample: {
        script: "背了一段英文自我介绍，开口却卡住了？我们今天只练两句。先听我说。Hi, I’m Lin. I work in education. 轮到你，把 Lin 换成自己的名字，把 education 换成自己的行业，再试着把两句连起来。[停5秒] 合上笔记，用自己的名字和行业再说一次。",
        seconds: "25", action: "用自己的名字和行业再说一次"
      },
      instruction: "审读一段独立教师用手机讲的短课，引用稿件原句检查第一次示范、跟做口令和等候时间。用用户的时长目标提出一处具体删改，保留老师的原意和中外文例句。把明确写出的静默时间计入预算。标明估算值与需要实读确认的部分。"
    },
    {
      id: "offer", title: "课程报价", category: "工作室经营",
      description: "把讲课、备课和反馈都算进去，看一期开班要收多少，每人该报多少。",
      outputLabel: "课程报价单",
      fields: [
        field("scope", "一期课具体包含什么", "写明课次、每次时长和答疑反馈范围", 300),
        number("hours", "老师整期总投入（小时）", "授课、备课、逐人反馈、班务的总和", 0.01, 10000, 0.01),
        number("rate", "老师的目标时薪（元）", "按每个实际投入的工作小时计", 0.01, 100000, 0.01),
        number("cost", "整期现金支出（元）", "场地、平台或资料费用等，可填 0", 0, 1000000, 0.01),
        number("seats", "按几位付费学员核算", "一对一填 1，小班填预计付费人数", 1, 10000, 1)
      ],
      sample: {
        scope: "英语面试开口小班，共 4 次线上课，每次 60 分钟。每次课后每人可交 1 段语音，老师反馈 1 次。",
        hours: "8", rate: "180", cost: "120", seats: "4"
      },
      instruction: "根据这一期开课范围、老师实际工时、目标时薪、现金支出和预计付费人数，算出整班目标收入与每位全期学费，并写一份可发送的课程报价。列出工时是否覆盖了备课、课后反馈等。用已给出的投入做人数敏感性测算，说明假设。不要称计算结果为市场价或编造报名记录。"
    },
    {
      id: "capacity", title: "排课测算", category: "工作室经营",
      description: "扣除本周固定安排和备课反馈，算出还腾得出几次完整的课。",
      outputLabel: "本周排课表",
      fields: [
        number("available", "本周可工作的总时间（小时）", "包含已经安排的工作时间", 0, 168, 0.01),
        number("booked", "已有安排占用的时间（小时）", "现有课程、备课反馈、直播或行政的合计", 0, 168, 0.01),
        number("perOrder", "另开一次课的完整用时（小时）", "一次课的授课、备课和全班反馈合计", 0.01, 168, 0.01)
      ],
      sample: { available: "16", booked: "9", perOrder: "2" },
      instruction: "按本周总工时、已占用时间与一次课的完整用时，计算这一周的新增课次上限、排满后余量和再多排一次课的缺口。一次课的工时包含这次授课、备课和反馈。区分课次、整期班和学员人数。实际约课需要老师与学员可用时间相交，不虚构具体时段。"
    },
    {
      id: "review", title: "直播复盘", category: "数据复盘",
      description: "跟着同一批人，从试听直播看到咨询和报名，决定下次课试着改哪一步。",
      outputLabel: "直播招生复盘",
      fields: [
        number("viewers", "这场直播的去重观看人数", "同一场直播，同一人多次进入仍计 1 人", 0, 100000000, 1),
        number("inquiries", "观看者中咨询课程的人数", "在约定观察期内咨询这期课的人数", 0, 100000000, 1),
        number("orders", "咨询者中已付费报名的人数", "同一批咨询者里，已经付费的去重人数", 0, 100000000, 1)
      ],
      sample: { viewers: "120", inquiries: "12", orders: "4" },
      instruction: "帮助独立教师复盘一场试听直播。根据同一批人的去重观看、课程咨询与付费报名，计算每一环的比例，写明分母与观察期口径。用可查的实际提问或单变量试验指导下一场，不凭比率推断学员动机、营收或教学效果。"
    }
  ];

  function invalid(key, message) {
    const err = new Error(message);
    err.field = key;
    throw err;
  }

  function parseInputs(skill, inputs) {
    const values = {};
    for (const f of skill.fields) {
      const entry = String(inputs[f.key] ?? "").trim();
      if (!entry) invalid(f.key, "请填写「" + f.label + "」。");
      if (f.kind !== "number") {
        if (entry.length > f.maxLength) invalid(f.key, "「" + f.label + "」最多可填 " + f.maxLength + " 个字符。");
        values[f.key] = entry;
        continue;
      }
      const normalized = entry.normalize("NFKC");
      const validFormat = f.step === 1 ? /^\d+$/ : /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/;
      if (!validFormat.test(normalized)) {
        invalid(f.key, "「" + f.label + "」请填写" + (f.step === 1 ? "非负整数。" : "非负数字，最多两位小数。"));
      }
      const numeric = Number(normalized);
      if (!Number.isFinite(numeric) || numeric < f.min || numeric > f.max) {
        invalid(f.key, "「" + f.label + "」请填 " + f.min + " 到 " + f.max + " 之间的数。");
      }
      values[f.key] = numeric;
    }
    return values;
  }

  const section = (title, body) => ({ title, body });
  const cleanEnd = text => text.trim().replace(/[。！？，、；：!?,;:.\s]+$/u, "");
  const say = text => /[。！?？!.…]$/u.test(text.trim()) ? text.trim() : text.trim() + "。";
  const num = value => new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 }).format(value);
  const hundredths = value => Math.round(value * 100);

  function topic(v) {
    const question = cleanEnd(v.question) + "？";
    const blanks = (v.evidence.match(/_{2,}|＿{2,}/gu) || []).length;
    const stepped = /先.{1,80}(再|然后)/su.test(v.evidence);
    let exercise, check, title;
    if (blanks) {
      title = "先把这 " + num(blanks) + " 个空填成自己的答案";
      exercise = "给学员留几秒，把示范里的 " + num(blanks) + " 处空格逐一填满，再从头完整说一遍。";
      check = "把示范遮住，请学员用自己的答案再答一次。记下最容易停住的那个空，下次集中练它。";
    } else if (stepped) {
      title = "跟着老师，把第一步单独做一遍";
      exercise = "把示范分作两次。先讲到第一个动作结束就停下来，让学员跟做，再接后面的步骤。";
      check = "请学员自己完成第一步，接着说出下一步该做什么。把仍然说不清的一步留给下一次练习。";
    } else {
      title = "听一个例子，自己试一遍";
      exercise = "先把示范完整讲一次。请学员换成与自己有关的一个细节，再独立试一遍。";
      check = "让学员说出自己刚才改了哪个细节，再回到开场的问题，用一句话作答。";
    }
    return [
      section("今天可以开讲的题目", question + title),
      section("讲给谁听", v.reader + "。开场直接用学员的问题「" + question + "」"),
      section("用手机讲这一段", "先示范\n" + v.evidence + "\n\n把话交给学员\n" + exercise),
      section("结束前怎样检查", check)
    ];
  }

  function opening(v) {
    const question = cleanEnd(v.question) + "？";
    const demonstration = say(v.shot);
    const action = say(v.action);
    return [
      section("A 稿 · 从学员的问题开始", "“" + question + "”今天我们一起试一次。先听我说。\n" + demonstration + "\n轮到你了。" + action + "\n〔留几秒，让学员做完〕"),
      section("B 稿 · 先让学员出声", "先给你几秒。" + action + "\n〔等学员试一次〕\n刚才停在哪儿了？听我做一遍。\n" + demonstration + "\n按刚才的方法，再试一次。"),
      section("怎样选这段开场", "如果学员还在判断这节课和自己有什么关系，试 A 稿。如果学员是来跟练的，试 B 稿。两版都用同一个动作「" + cleanEnd(v.action) + "」，试讲时留意学员有没有时间把它做完。")
    ];
  }

  // Counts a Han character or a non-Han word. Apostrophes and hyphens within a word stay together.
  function speechStats(text) {
    const tokens = text.match(/\p{Script=Han}|(?:(?!\p{Script=Han})[\p{L}\p{N}])+(?:[’'-](?:(?!\p{Script=Han})[\p{L}\p{N}])+)*/gu) || [];
    const han = tokens.filter(token => /\p{Script=Han}/u.test(token)).length;
    const words = tokens.length - han;
    return { units: tokens.length, seconds: han / 4 + words / 2.5 };
  }

  function script(v) {
    let silence = 0;
    const spoken = v.script.replace(/(?:\[|【)\s*停\s*(\d+(?:\.\d{1,2})?)\s*秒\s*(?:\]|】)/gu, (_, seconds) => {
      const duration = Number(seconds);
      if (!Number.isFinite(duration) || duration > 3600) invalid("script", "单处跟练留白请填 0 到 3600 秒。");
      silence += duration;
      return "\n";
    });
    const pieces = spoken.split(/(?<=[。！？!?])|(?<=\.)(?=\s|$)|\n+/u).map(t => t.trim()).filter(t => speechStats(t).units);
    if (!pieces.length) invalid("script", "请填写可以读出声的讲稿，单独的留白标记无法试算。");
    const longest = pieces.reduce((best, s) => speechStats(s).seconds > speechStats(best).seconds ? s : best);
    const last = pieces[pieces.length - 1];
    const voice = speechStats(spoken).seconds;
    const total = Math.ceil(voice + silence);
    const diff = total - v.seconds;
    const bends = longest.split(/(?<=[，,；;：:])/u).map(s=>s.trim()).filter(s=>speechStats(s).units);
    let readingTip = "试着把这句一口气说完。口令说完再停，让学员能听全再开始跟练。";
    if (bends.length > 1) {
      let split = 1, elapsed = 0, nearest = Infinity;
      for (let i = 1; i < bends.length; i++) {
        elapsed += speechStats(bends[i - 1]).seconds;
        const distance = Math.abs(elapsed - speechStats(longest).seconds / 2);
        if (distance < nearest) { nearest = distance; split = i; }
      }
      readingTip = "试读时在两行之间换气\n" + bends.slice(0, split).join(" ") + "\n" + bends.slice(split).join(" ");
    }
    const norm = text => text.normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, "").toLowerCase();
    if (!norm(v.action)) invalid("action", "请写出想让学员做的具体动作。");
    const included = norm(last).includes(norm(v.action));
    return [
      section("整段约 " + num(total) + " 秒", "讲解约 " + num(voice) + " 秒，明确标出的跟练留白 " + num(silence) + " 秒。目标 " + num(v.seconds) + " 秒，" + (diff > 0 ? "约超出 " + num(diff) + " 秒，先试着缩短最长的讲解句。" : diff < 0 ? "约余 " + num(-diff) + " 秒，可在试读时留给学员。" : "预计刚好用完这段时间。") + "\n本练习按每秒 4 个汉字、每分钟 150 个外文词粗估，换气和跟读以手机实录为准。"),
      section("最占时间的一句", "「" + longest + "」\n\n" + readingTip),
      section("学员有没有收到口令", "收尾原句\n「" + last + "」\n\n" + (included ? "能在收尾逐字找到目标动作「" + v.action + "」。试讲时听听学员能否照着做。" : "你设定的动作是「" + v.action + "」。它没有逐字出现在最后一句，试读时核对学员能否从结尾听明白。") + (silence ? "" : "\n原稿未标注跟练留白。需要等待时，在相应句后写 [停5秒]，再算一次。"))
    ];
  }

  function offer(v) {
    const wage = Math.ceil(hundredths(v.hours) * hundredths(v.rate) / 100);
    const required = wage + hundredths(v.cost);
    const perSeat = Math.ceil(required / v.seats);
    const actual = v.seats * perSeat;
    const fewer = v.seats - 1;
    const change = fewer
      ? "若只招到 " + num(fewer) + " 人，工时和现金支出仍按本表固定，每人全期需 " + num(Math.ceil(required / fewer) / 100) + " 元才能达到同一目标。"
      : "现在按一对一测算。如果改成两人班，请先重估两人的批改和反馈时间，再调整人数重新算。";
    return [
      section("每人全期学费　¥" + num(perSeat / 100), "老师整期 " + num(v.hours) + " 小时 × ¥" + num(v.rate) + "／小时 = ¥" + num(wage / 100) + "\n整期现金支出 ¥" + num(v.cost) + "，目标收入合计 ¥" + num(required / 100) + "\n按 " + num(v.seats) + " 人分摊，每人价格向上取到分，预计合计收款 ¥" + num(actual / 100) + "。"),
      section("给学员的报价草稿", say(v.scope) + "\n这期课程的学费是每人 " + num(perSeat / 100) + " 元，包含上述课程和反馈。你可以先确认时间与学习内容，再决定是否报名。"),
      section(fewer ? "少一位报名会怎样" : "如果改变班级规模", change + "\n当前报价仅覆盖已填写的投入。改班额或增加作业反馈时，记得一起调整老师的总工时。")
    ];
  }

  function capacity(v) {
    const budget = hundredths(v.available), busy = hundredths(v.booked), lesson = hundredths(v.perOrder);
    const free = budget - busy;
    const count = Math.floor(Math.max(0, free) / lesson);
    const remaining = free - count * lesson;
    return [
      section("本周最多再排 " + num(count) + " 次课", "本周工作预算 " + num(v.available) + " 小时，固定安排 " + num(v.booked) + " 小时。" + (free >= 0 ? "可以留给新课的时间是 " + num(free / 100) + " 小时。" : "已有安排已经超排 " + num(-free / 100) + " 小时。")),
      section("这几次课要占用多少", num(count) + " 次课 × 每次完整用时 " + num(v.perOrder) + " 小时 = " + num(count * lesson / 100) + " 小时\n" + (remaining >= 0 ? "排满后还余 " + num(remaining / 100) + " 小时。" : "仍有 " + num(-remaining / 100) + " 小时的旧安排需要挪出。") + "每一次都包含本次授课、备课和反馈。"),
      section("给学员约时间前", "再多排一次，本周缺 " + num((lesson - remaining) / 100) + " 小时。这个上限按工时合计，落到日历上还要确认双方都有完整的上课时段。一期含多次课时，要逐周检查可用课次。")
    ];
  }

  function conversion(numerator, denominator) {
    if (!denominator) return "暂无比例（分母为 0）";
    const value = 100 * numerator / denominator;
    return value > 0 && value < 0.01 ? "低于 0.01%" : num(value) + "%";
  }

  function review(v) {
    if (v.inquiries > v.viewers) invalid("inquiries", "咨询人数不能超过这场直播的去重观看人数，请核对统计口径。");
    if (v.orders > v.inquiries) invalid("orders", "这批咨询者中的付费报名人数不能超过咨询人数。");
    let next;
    if (!v.viewers) next = "本次没有记录到观看。先核对场次、观察时间与后台人数口径，确认有观看数据后再判断咨询情况。";
    else if (!v.inquiries) next = "下次讲同一题，把结尾的课程咨询方式具体说一次。保留试听内容和观察周期，记录是否有人来问，以及对方问的原话。";
    else if (!v.orders) next = "先读完这 " + num(v.inquiries) + " 位咨询者留下的实际问题。挑一个重复的问题，把答复加到下次试听结尾，再看同一观察期有没有付费报名。";
    else next = "从这 " + num(v.inquiries) + " 位咨询者的真实提问里选一个高频问题。下场同题直播只加上这段回答，按同样的观察期记下咨询和付费报名人数。";
    return [
      section("从试听到报名", num(v.viewers) + " 人观看 → " + num(v.inquiries) + " 人咨询 → " + num(v.orders) + " 人付费报名\n观看到咨询　" + conversion(v.inquiries, v.viewers) + "\n咨询到报名　" + conversion(v.orders, v.inquiries) + "\n观看到报名　" + conversion(v.orders, v.viewers)),
      section("还有哪一步可以查", "观看后未记为咨询　" + num(v.viewers - v.inquiries) + " 人\n已咨询尚未付费报名　" + num(v.inquiries - v.orders) + " 人\n这些人数只描述同一批观看者在观察期内走到了哪一步。报名原因可从实际提问和后续反馈中核对。"),
      section("下场试听试一次", next)
    ];
  }

  const runners = { topic, opening, script, offer, capacity, review };
  // A cached copy of the earlier home page only loads the original three scripts.
  for (const extra of modules.filter(Boolean)) {
    for (const skill of extra.skills) {
      skills.push(skill);
      runners[skill.id] = values => extra.run(skill.id, values);
    }
  }
  function runLocal(skillId, inputs) {
    const skill = skills.find(item => item.id === skillId);
    if (!skill || !runners[skillId]) throw new Error("找不到这个课堂技能。");
    return runners[skillId](parseInputs(skill, inputs || {}));
  }

  return { skills, runLocal, groups };
});
