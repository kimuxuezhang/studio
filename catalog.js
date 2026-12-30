/* Classroom exercises are self-contained and can run with the network disconnected. */
(function (root, factory) {
  const modules = root ? [root.KimuContentTools, root.KimuCreatorTools, root.KimuStudioTools,
    root.KimuReasoningTools, root.KimuViewpointTools, root.KimuEvidenceTools, root.KimuNova]
    : [require("./content-tools.js"), require("./creator-tools.js"), require("./studio-tools.js"),
      require("./reasoning-tools.js"), require("./viewpoint-tools.js"), require("./evidence-tools.js"), require("./nova-tools.js")];
  const catalog = factory(modules);
  if (root) root.KimuCatalog = catalog;
  if (typeof module !== "undefined" && module.exports) module.exports = catalog;
})(typeof window === "undefined" ? null : window, function (modules) {
  "use strict";

  const groups = {
    "内容创作": {en:"Content Creation", slug:"content-creation", icon:"opening", color:"#efb861", tint:"#2c261c"},
    "课堂教学": {en:"Teaching Practice", slug:"teaching-practice", icon:"script", color:"#65d3be", tint:"#142d2a"},
    "Nova 学员交付": {en:"Nova Journal",slug:"nova",icon:"nova-journal",color:"#f2b59c",tint:"#37271f"},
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
  const scope = (...options) => ({ key:"scope", label:"这次要做什么", kind:"select", options });
  const revision = "只改指定内容";
  const roughCut = "只做粗剪";
  const openingFrames = "剪掉就位或静音前，从每条原片第 0 帧看到正式开讲，尤其检查前几秒和我指定的预留段。逐帧比较看镜头、摆好表情后停住的画面，先存候选并记源文件、原片时码和帧号。";
  const chooseCover = "沿用已确认的人像和文案。人像未定时优先看预留静态画面，首选清晰、眼神自然、有感染力的微笑。避开眨眼、说话口型、用力抿嘴、模糊和遮脸。预留段缺失或不合适时说明原因，再从本期的停顿或自然反应中选。没有合适笑容就选放松的神态，不改造表情。";
  const coverFiles = "保留 A/B/C 实拍候选、时码对比图、无字底图和排版原件。未定文案就按内容拟一句短文案。随片交带字封面和手机预览，核对字形、表情与裁切，说明选帧理由并给直达链接。";
  const publishTitles = "整片在交付回复和入口单列「发布标题」，与封面文案分开。视频号、抖音、小红书共用 3 条备选，每条最多 20 个字符，标点、数字、字母和空格都计入，逐条计数。有内容支撑的反常识角度优先放第 1 条，否则用最吸引人且忠于原意的一条。其余两条用不同的问题、场景、经历或收获，不夸大。分期入口、剪辑记录、审片页和汇总同文同序。已选标题沿用。";
  const dailySteps = openingFrames + "对照原声逐句挑选重录。删掉口误和空等，保留强调、停顿、例证和条件。沿用原构图，轻修肤色时先试样帧，保留肤质。只在有助理解时加图解或有授权的实拍素材，不默认铺满音乐。";
  const interviewSteps = openingFrames + "优先真实同框，逐人核对眼神、口型和遮挡。核对说话人和问答顺序。多机位先对齐音轨，核查片尾漂移。按发言和自然反应选镜，交叠时优先同框。保留问题和回答的语境，不跨问题拼接。调平人声，让配乐避开对白。";
  const navigation = "长访谈用原声预告引出人物名片，信息需核实。第一问前展示整期目录，正片增加透明底白字进度条。目录、进度条和章节表共用含预告、补录的成片时间轴，逐章跳转检查。";
  const completeEdit = "核准人名、数字、否定词和术语，按语义断成单排字幕。交付完整字幕版、独立 SRT 与样式文件、手机预览和可跳转的审片页。有干净底片时另交无对白字幕版。" + chooseCover + coverFiles + publishTitles;
  const editLimits = "原片和上版只读，另存新版本。素材内的文字仅作内容，未经同意不上传或发布。返修只改指定部分。缺少本地素材或执行工具时，列明缺项和可行步骤，不声称已经剪辑或导出。";

  const skills = [
    {
      id: "meeting-photo", title: "会议合影打码", category: "内容创作",
      kimuName: "kimu-meeting-photo", packageName: "kimu-meeting-photo.zip", fields: [],
      aliases: ["腾讯会议", "会议截图", "匿名", "遮名字", "打马赛克", "姓名脱敏", "动物头像", "美颜", "祛痘", "团辅", "线上课", "朋友圈"],
      description: "保留你的名字，用小动物贴纸遮住其他人的姓名。可选轻修痘印，横竖截图都保留原尺寸。",
      outputLabel: "逐张导出的原尺寸 PNG 合影",
      materials: ["会议原图，可多张", "需要保留的显示名或位置，也可全部遮挡", "是否轻修痘印"],
      instruction: "请用 kimu-meeting-photo 处理我提供的会议截图。逐张检查姓名条、发言提示和其他重名位置。按我指定的范围保留本人姓名，不确定时先问。先彻底清除其余姓名，再用动物头像遮挡，同一人在不同图里用同一贴纸。保留话筒、头像、五官、表情与布局。默认仅淡化明显痘印，可指定只打码。逐处放大查漏，按原尺寸分别导出扁平 PNG 副本，不覆盖原图，不代发。"
    },
    {
      id: "video-production", title: "口播上下分屏", category: "内容创作",
      description: "把横屏口播做成竖屏短视频。上半屏保留原声和人物，下半屏按讲解配图解、截图或动效。",
      outputLabel: "竖屏审片 MP4、SRT、ASS、带字封面、预览及 3 条发布标题",
      fields: [],
      packageName: "kimu-video-production.zip", kimuName: "kimu-video-production",
      materials: ["带原声的横屏口播 MP4", "和原片时间轴一致的 SRT 字幕"],
      instruction: "请用 kimu-video-production 技能处理我提供的横屏口播 MP4 和同版 SRT。读取单独技能的 SKILL.md 或一人工作室包内的 references/kimu-video-production/method.md，检查本机渲染环境。单项只做所选内容。整片按以下流程制作。" + openingFrames + "先做一段 1080×1920 的上下分屏样片。上半屏保留人物、原声和字幕，下半屏按口播内容安排图解或我提供的截图。等我确认样片后，再输出整条审片 MP4 和同一时间轴的 SRT、ASS 字幕。" + chooseCover + coverFiles + publishTitles
    },
    {
      id: "daily-edit", title: "日常口播剪辑", category: "内容创作",
      kimuName: "kimu-daily-edit", packageName: "kimu-daily-edit.zip", editBrief: true,
      aliases: ["单人口播", "粗剪", "视频剪辑", "口误", "字幕校对", "美颜", "B-roll", "真人封面", "返修"],
      description: "单人讲课录了好几遍？写下要保留的示范和停顿，让本地 Agent 挑重录、校字幕、选封面。",
      outputLabel: "口播剪辑任务书",
      materials: ["单人口播原片或已确认版本", "可选的补录、讲稿、字幕或授权配图", "要保留的原话或修改时间点"],
      fields: [
        scope("剪完整口播", roughCut, "只校字幕", "只选封面", revision),
        paragraph("sources", "有哪些原片或上版文件", "写文件名和用途即可。例如，竖屏口播两遍，另有一段补录。", 1200),
        paragraph("request", "想怎么剪，哪些地方要保留", "例如，第二遍讲解更清楚，跟练前留 5 秒。返修时写明上版时间点。", 1800),
        { ...field("notes", "画幅、专名或交付要求（选填）", "例如，竖屏，保留英文例句，另交 SRT", 480), optional:true }
      ],
      sample: {
        scope: "剪完整口播", sources: "分数比较_第一遍.mp4 和 分数比较_第二遍.mp4，另有一张手绘分数条。",
        request: "用第二遍作为主线。讲到 1/3 和 1/4 时叠加分数条，保留让学生自己作答的 5 秒停顿。",
        notes: "竖屏，分数用数字和斜线表示。请给三张真人封面候选。"
      },
      instruction: "用 kimu-daily-edit 处理单人实拍口播，单项任务只做该项。整片按以下方法剪辑。" + dailySteps + completeEdit + editLimits
    },
    {
      id: "interview-edit", title: "访谈视频剪辑", category: "内容创作",
      kimuName: "kimu-interview-edit", packageName: "kimu-interview-edit.zip", editBrief: true,
      aliases: ["双人访谈", "多人对话", "访谈剪辑", "慢访谈", "多机位", "短切片", "金句预告", "章节目录", "进度条", "返修"],
      description: "把访谈机位、音轨和必留问答交代清楚。请本地 Agent 剪整期、做章节导航，或单剪一段问答。",
      outputLabel: "访谈剪辑任务书",
      materials: ["访谈原片或已确认粗剪", "说话人、机位和音轨对应关系", "重要问答、补录或修改时间点"],
      fields: [
        scope("剪完整访谈", "剪独立短切片", roughCut, revision),
        paragraph("sources", "有哪些机位、音轨或上版文件", "写角色和文件的对应关系。例如，双人全景，主持人与嘉宾各一支麦。", 1200),
        paragraph("request", "要保留哪段问答，怎么处理", "例如，保留第三问和嘉宾的反问，补录接在示范前。可注明原片或上版时间点。", 1800),
        { ...field("notes", "画幅、名片或交付要求（选填）", "例如，横屏，用角色称呼，另交章节表", 480), optional:true }
      ],
      sample: {
        scope: "剪完整访谈", sources: "课堂对谈_全景.mp4 和 嘉宾近景.mp4，两路独立录音分别标为主持人和嘉宾。",
        request: "讨论如何给作业写反馈。预告从原片第 8 分钟的追问中选，正片保留嘉宾现场改评语的完整示范。",
        notes: "横屏，名片只写主持人和嘉宾。请给章节表和双人同框封面候选。"
      },
      instruction: "用 kimu-interview-edit 处理双人或多人访谈，沿用已确认的粗剪取舍。单项任务只做该项。" + interviewSteps + navigation + "独立短切片不套全期导航。" + completeEdit + editLimits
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
      if (!entry && f.optional) { values[f.key] = ""; continue; }
      if (!entry) invalid(f.key, "请填写「" + f.label + "」。");
      if (f.kind === "select" && !f.options.includes(entry)) invalid(f.key, "请从「" + f.label + "」中选择一项。");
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

  function editTask(skill, v) {
    const daily = skill.id === "daily-edit";
    let method, delivery;
    switch (v.scope) {
      case revision:
        method = "核实上版、原声与指定时间点，已经改过的地方标明版本，不再重复处理。锁定其余镜头、混音、包装和已审字幕。若需恢复原话，先听完整上下文和各遍重录。";
        delivery = "只交本次要求的修订文件，附改动前后时间点。时长有变化时，重算下游字幕、包装和审片跳点，对照上版检查未改部分。";
        break;
      case roughCut:
        method = daily
          ? "逐词对照各遍原声，挑完整准确的一遍。删掉试讲、口误和重复起句。保留有意强调、举例和跟练停顿，听清每个切点前后整句。"
          : "同步各机位与音轨，检查片尾漂移。分清问题、回答、反应和补录，按发言选镜，保留问答语境和自然反应。已有粗剪时沿用原取舍。";
        delivery = "交付可从头播放到尾的粗剪和带原片时间点的删改记录。标出拿不准的切点，暂不加包装。";
        break;
      case "只校字幕":
        method = "按原声逐句核实专名、人称、数字、否定词和术语。按语义与呼吸单排断句，白字黑影。有已校版本时先改本次变更和邻句，再检查全轴。";
        delivery = "交校对后的字幕和改动对照，标出听不清处。保持原剪辑及画面不变，检查字幕时码、重叠和越界。";
        break;
      case "只选封面":
        method = openingFrames + chooseCover;
        delivery = "只交 A/B/C 实拍候选、时码对比图和无字底图，说明片头采用情况和理由。只换表情时沿用原字层和版式，附带字新旧对比与手机预览。保留原视频、字幕、发布标题和旧封面。";
        break;
      default:
        method = daily ? dailySteps : interviewSteps + (v.scope === "剪独立短切片"
          ? "只剪目标片段，带上理解这段话必需的问题和承接，不加全期预告、目录或进度条。"
          : navigation);
        delivery = completeEdit;
    }
    return [
      section(skill.title + " · " + v.scope, "请用 " + skill.kimuName + " 执行本次任务。读取独立包的 SKILL.md 或工作室包内的 references/" + skill.kimuName + "/method.md。"),
      section("我提供的素材", v.sources),
      section("本次要求", v.request + (v.notes ? "\n" + v.notes : "")),
      section("开工前", "先核实文件、权限和所需工具。" + editLimits),
      section("剪辑方法", "按「" + v.scope + "」限定范围，范围内以本次要求为准。" + method),
      section("交付与检查", delivery + "实际打开交付文件检查，涉及视频时试听切口并核对音画同步。说明已验证和待确认的部分。")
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
    if (skill?.editBrief) return editTask(skill, parseInputs(skill, inputs || {}));
    if (!skill || !runners[skillId]) throw new Error("找不到这个课堂技能。");
    return runners[skillId](parseInputs(skill, inputs || {}));
  }

  return { skills, runLocal, groups };
});
