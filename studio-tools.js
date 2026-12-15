/* Exercises for a teacher running an independent studio. */
(function (root, factory) {
  const tools = factory();
  if (root) root.KimuStudioTools = tools;
  if (typeof module !== "undefined" && module.exports) module.exports = tools;
})(typeof window === "undefined" ? null : window, function () {
  "use strict";

  const business = "工作室经营", data = "数据复盘";
  const text = (key, label, placeholder, maxLength = 180) => ({ key, label, placeholder, kind: "text", maxLength });
  const paragraph = (key, label, placeholder) => ({ key, label, placeholder, kind: "textarea", maxLength: 720 });
  const numeric = (key, label, placeholder, min, max, step) => ({ key, label, placeholder, kind: "number", min, max, step });
  const count = (key, label, placeholder, max = 1000000, min = 0) => numeric(key, label, placeholder, min, max, 1);
  const cash = (key, label, placeholder) => numeric(key, label, placeholder, 0, 1000000, 0.01);

  const skills = [
    {
      id: "package", title: "服务边界", category: business,
      description: "把一门课讲什么、怎样反馈、加练如何安排写成报名说明。", outputLabel: "课程交付说明",
      fields: [
        text("course", "课程名称", "写学员报名时会看到的名字"),
        paragraph("lessons", "上课安排与交付", "写下课次、时长，以及学员会拿到什么"),
        paragraph("feedback", "课后可提交什么，老师怎样反馈", "例如，每人每周交一段 60 秒语音，两个工作日内收到一次批注"),
        paragraph("extra", "临时加练怎样安排", "例如，额外模拟面试可提前约时间，双方确认费用后安排")
      ],
      sample: {course:"英语面试开口小班", lessons:"四次线上小班课，每次 45 分钟。每次课后发本节表达清单。",
        feedback:"每人每节课后可交一段 60 秒语音，我在两个工作日内给一次语音反馈。", extra:"需要单独模拟面试，可以在课后留言，等双方确认时间和费用再约。"},
      instruction:"把老师填写的上课安排、反馈约定与临时加练办法整理成一条可发给学员的报名说明。保留原有数量与条件，给出学员能在报名前确认的一道具体问题，不替老师承诺新服务。"
    },
    {
      id:"breakeven", title:"开班门槛", category:business,
      description:"按每位学员带来的结余，算出这期最少需要几人付费。", outputLabel:"开班人数测算",
      fields:[
        cash("fee","每人实收学费（元）","按扣除折扣后的全期金额填"),
        cash("perSeat","每增加一人产生的成本（元）","例如教材、逐人批改或支付手续费"),
        cash("fixed","整期固定投入（元）","填入开班就会发生的费用，可计入固定备课报酬"),
        count("limit","本班最多能服务几人","按真实可交付的班额填写",10000,1)
      ],
      sample:{fee:"360",perSeat:"60",fixed:"980",limit:"4"},
      instruction:"计算每位学员的贡献额和覆盖整期固定投入所需的整数人数，核对班额是否可行。给出满班后按已填成本的结余或缺口，说明固定投入为零、贡献为零或负数时的含义。"
    },
    {
      id:"budget", title:"招生预算", category:business,
      description:"先给教学交付和老师报酬留足钱，再算每个报名能花多少招生费。", outputLabel:"招生支出上限",
      fields:[
        cash("fee","每位新学员全期实收（元）","填写优惠后能收到的学费"),
        cash("cost","分摊到每人的交付成本（元）","含计划人数下的固定开销分摊和逐人开销"),
        cash("keep","每人还要预留的金额（元）","例如老师报酬和风险预留，避免和交付成本重复"),
        count("people","计划招到的付费新学员数","只计本期新增的付费者",10000,1)
      ],
      sample:{fee:"390",cost:"70",keep:"240",people:"6"},
      instruction:"按每人学费减交付成本、再减预留金额，给出每位新增付费学员及目标人数下的招生预算上限。结果为负时指出零招生支出仍存在的缺口。将目标人数明确为预算假设。"
    },
    {
      id:"goal", title:"目标拆解", category:business,
      description:"从开班目标和已报名人数，倒推剩余天数里要跟进多少咨询。", outputLabel:"招生倒推表",
      fields:[
        count("target","本期目标付费人数","填写这期准备招收的人数"),
        count("paid","目前已付费人数","按去重学员计"),
        count("days","还可招生几天","含今天，截止后填 0",366),
        count("previousLeads","上次同类班有效咨询人数","同一观察期的去重咨询，第一次开班可填 0"),
        count("previousPaid","这些咨询者中最终付费的人数","仅计来自上述咨询的人")
      ],
      sample:{target:"12",paid:"5",days:"5",previousLeads:"24",previousPaid:"6"},
      instruction:"先计算还差多少名学员，再使用上次同类班的咨询到付费比例倒推所需咨询数，向上取整并拆到剩余天数。清楚区分目标和预测，先前无咨询或无报名时不推算漏斗。"
    },
    {
      id:"schedule", title:"备课排期", category:business,
      description:"把示范、跟练题和试讲排进每天的备课时间，找出开课前的缺口。", outputLabel:"备课时间表",
      fields:[
        count("days","开课前还有几个备课日","今天还有时间可计入，开课日按实际情况计",366),
        count("daily","每个备课日可用几分钟","只填可专心备课的时段，按每天相同的预算估算",1440),
        count("example","准备教学示范还需多少分钟","例句、动作或解题范例；已经完成可填 0",100000),
        count("exercise","设计学员跟练还需多少分钟","练习、参考答案、反馈口令",100000),
        count("rehearse","完整试讲还需多少分钟","对手机计时讲一遍并调整",100000)
      ],
      sample:{days:"3",daily:"40",example:"45",exercise:"30",rehearse:"20"},
      instruction:"按示范、跟练、完整试讲的顺序，在每日固定分钟预算中顺排任务，任务可跨天。指出开讲前的可用分钟、需要分钟与余缺，区分日序估算和真实日历。"
    },
    {
      id:"channel", title:"渠道比较", category:data,
      description:"把两个招生渠道的报名比例和每名付费学员的现金成本并排看。", outputLabel:"渠道对照表",
      fields:[
        text("nameA","渠道 A 名称","例如视频号试听直播",60),
        count("leadsA","A 渠道去重咨询人数","同一招生期，按同一归属规则计人"),
        count("paidA","A 的咨询者中实际付费人数","每人只归属一个渠道"),
        cash("spendA","A 渠道招生现金支出（元）","只计这个渠道在本期的直接招生开销"),
        text("nameB","渠道 B 名称","例如公众号课后练习",60),
        count("leadsB","B 渠道去重咨询人数","和 A 采用相同观察期"),
        count("paidB","B 的咨询者中实际付费人数","只计 B 渠道上述咨询者"),
        cash("spendB","B 渠道招生现金支出（元）","填写与 A 相同口径的开销")
      ],
      sample:{nameA:"视频号试听直播",leadsA:"20",paidA:"4",spendA:"120",nameB:"公众号课后练习",leadsB:"12",paidB:"3",spendB:"45"},
      instruction:"按各自咨询者为分母计算报名比例，再用直接招生支出除以付费人数算每名付费学员的现金获客成本。比较两项指标，标明无法计算的分母，给出下一次核对渠道归属或投入的行动。"
    },
    {
      id:"retention", title:"续课复盘", category:data,
      description:"把到期学员的已续、待确认和其余人数分开，跟踪这期续课进度。", outputLabel:"续课跟进单",
      fields:[
        text("course","本期学员可以续哪门课","写清原班和承接课程",140),
        count("eligible","本期已到续课节点的人数","同一批符合续课条件的到期学员"),
        count("renewed","其中已付费续课的人数","只计已经付下一期学费的人"),
        count("pending","其中仍待确认的人数","和已付费人数互不重叠")
      ],
      sample:{course:"英语面试开口班 → 英文追问练习班",eligible:"12",renewed:"5",pending:"4"},
      instruction:"将到期学员按已付费续课、待确认及其余状态汇总。给出目前续课率与仅在待确认者全部续费时的情景比例，区分当前事实与假设，给出一次可实际开展的学员跟进。"
    },
    {
      id:"experiment", title:"内容实验", category:data,
      description:"同一个教学题试两种讲法，用同一项跟练动作对照结果。", outputLabel:"教学内容实验单",
      fields:[
        text("change","B 版只改了哪一处","例如，把自我介绍的跟读示范从结尾挪到开头",240),
        text("metric","怎样算一人完成练习","例如，听完后提交一段包含姓名和行业的自我介绍",240),
        count("seenA","接触 A 版的去重人数","按同一时间窗口统计"),
        count("doneA","A 版中完成该动作的人数","只计上面那批人，每人只记一次"),
        count("seenB","接触 B 版的去重人数","沿用 A 版分母口径"),
        count("doneB","B 版中完成该动作的人数","和 A 版采用同一个完成标准")
      ],
      sample:{change:"把第一遍英语示范从讲解结尾移到开头",metric:"提交一段包含自己名字和行业的语音",seenA:"48",doneA:"12",seenB:"50",doneB:"16"},
      instruction:"用同一达标定义比较两版教学内容的完成比例。显示原始人数及 B 相对 A 的百分点差，分母为零时指出缺项。单轮结果用于提出重复验证的下一步，不推断个体效果或因果。"
    }
  ];

  const formatter = new Intl.NumberFormat("zh-CN", { maximumFractionDigits:2 });
  const n = value => formatter.format(value);
  const cents = value => Math.round(value * 100);
  const yuan = valueInCents => n(valueInCents / 100) + " 元";
  const section = (title, body) => ({ title, body });
  function invalid(field, message) { const error = new Error(message); error.field = field; throw error; }
  function subset(part, whole, key, message) { if (part > whole) invalid(key, message); }
  function rate(part, whole) {
    if (!whole) return "暂无法计算（分母为 0）";
    const value = 100 * part / whole;
    return value > 0 && value < 0.01 ? "低于 0.01%" : n(value) + "%";
  }

  function service(v) {
    return [
      section(v.course + " · 报名说明", "上课安排\n" + v.lessons + "\n\n课后反馈\n" + v.feedback + "\n\n临时加练\n" + v.extra),
      section("报名时让学员核对", "请学员用自己的话说一遍：报「" + v.course + "」后，会收到哪些课内材料？课后要把什么交给老师？如果还要加练，第一步怎么约？哪一问答不出来，就和学员一起补清对应的约定。")
    ];
  }

  function breakeven(v) {
    const margin = cents(v.fee) - cents(v.perSeat);
    const fixed = cents(v.fixed), full = margin * v.limit - fixed;
    let seats, decision;
    if (margin > 0) {
      const minimum = Math.max(1, Math.ceil(fixed / margin));
      seats = "至少 " + n(minimum) + " 位付费学员";
      decision = "按实际开课至少 1 人计算。" + (minimum > v.limit
        ? "这个门槛比班额多 " + n(minimum - v.limit) + " 人，当前班额内无法覆盖投入。"
        : "班额 " + n(v.limit) + " 人可以覆盖该门槛。");
    } else if (margin === 0 && fixed === 0) {
      seats = "1 位即可收支相抵"; decision = "固定投入为零，每多一人收入和新增成本相等。各人数档均无结余。";
    } else {
      seats = "当前收费无法覆盖开班投入"; decision = margin < 0 ? "每多收一人，缺口增加 " + yuan(-margin) + "。先调整收费或逐人交付成本。" : "每人学费全部用于逐人成本，仍有 " + yuan(fixed) + " 固定投入待覆盖。";
    }
    return [
      section(seats, "每人实收 " + yuan(cents(v.fee)) + "，减逐人成本 " + yuan(cents(v.perSeat)) + "，每人贡献 " + yuan(margin) + "。整班固定投入 " + yuan(fixed) + "。\n" + decision),
      section("满班时的账", "班额 " + n(v.limit) + " 人 × 每人贡献 " + yuan(margin) + "，再减固定投入 " + yuan(fixed) + "。满班" + (full >= 0 ? "结余 " + yuan(full) : "仍差 " + yuan(-full)) + "。"),
      section("开班前核对", "把已付费人数和门槛对照。若固定投入里只填了现金开支，另把想留给自己的备课和授课报酬计入固定投入，再核算一次。")
    ];
  }

  function budget(v) {
    const residual = cents(v.fee) - cents(v.cost) - cents(v.keep);
    const available = Math.max(0, residual);
    return [
      section("每新增一名付费学员，招生最多可花 " + yuan(available), "每人实收 " + yuan(cents(v.fee)) + " − 交付成本 " + yuan(cents(v.cost)) + " − 计划预留 " + yuan(cents(v.keep)) + " = " + yuan(residual) + "。"),
      section("按目标人数安排整期预算", n(v.people) + " 位付费新学员 × " + yuan(available) + "，整期招生预算上限为 " + yuan(available * v.people) + "。" +
        (residual < 0 ? "即使招生不花钱，每人预留仍少 " + yuan(-residual) + "，按目标人数合计差 " + yuan(-residual * v.people) + "。" : "这个上限按目标人数全部付费测算。")),
      section("开始花钱前", "约定每次核账时记录招生累计支出和实际新增付费人数。实际人数变化时，先重新分摊整期交付成本，再用更新后的数字算预算。")
    ];
  }

  function goal(v) {
    subset(v.previousPaid, v.previousLeads, "previousPaid", "上次从这些咨询中付费的人数不能超过上次咨询人数。");
    const gap = Math.max(0, v.target - v.paid);
    let plan;
    if (!gap) plan = "本期付费人数已达到目标。先核对排课和逐人反馈时间，再决定是否继续收人。";
    else if (!v.days) plan = "招生期已截止，仍差 " + n(gap) + " 位。先决定按当前人数开班、调整目标或重设截止时间。";
    else if (!v.previousPaid) plan = v.previousLeads ? "上次有效咨询没有产生付费，暂时无法据此倒推。先回看真实咨询里卡住的一步，并记录本期结果。" : "还没有可用的历史咨询样本。先记录一轮有效咨询和对应付费人数，再倒推跟进量。";
    else {
      const leads = Math.ceil(gap * v.previousLeads / v.previousPaid);
      const base = Math.floor(leads / v.days), extra = leads % v.days;
      const schedule = extra ? n(extra) + " 天每天 " + n(base + 1) + " 位，其余 " + n(v.days - extra) + " 天每天 " + n(base) + " 位" : "每天 " + n(base) + " 位";
      plan = "沿用上次的咨询到付费比例，需新增约 " + n(leads) + " 位有效咨询（人数向上取整）。余下 " + n(v.days) + " 天可排为" + schedule + "。这里把缺口都交给新增咨询；若已有在跟进的人，先单列他们的进展。";
    }
    return [section("离本期目标还差 " + n(gap) + " 人", "目标 " + n(v.target) + " 人，目前已付费 " + n(v.paid) + " 人，招生余 " + n(v.days) + " 天。"),
      section("参考上一次招生", "上次咨询 " + n(v.previousLeads) + " 人，其中 " + n(v.previousPaid) + " 人付费。咨询到付费比例　" + rate(v.previousPaid, v.previousLeads) + "。"),
      section("接下来怎样安排", plan)];
  }

  function schedule(v) {
    const tasks = [["教学示范",v.example],["学员跟练",v.exercise],["完整试讲",v.rehearse]];
    const needed = v.example + v.exercise + v.rehearse, left = v.days * v.daily - needed;
    let used = 0;
    const parts = tasks.map(([name, minutes]) => {
      if (!minutes) return name + "　已完成或本次无需安排";
      if (!v.daily) return name + "　待排 " + n(minutes) + " 分钟";
      const start = used; used += minutes;
      const first = Math.floor(start / v.daily) + 1, last = Math.floor((used - 1) / v.daily) + 1;
      const end = (used - 1) % v.daily + 1;
      return name + "　" + n(minutes) + " 分钟\n第 " + n(first) + " 天的第 " + n(start % v.daily + 1) + " 分钟开始，到第 " + n(last) + " 天的第 " + n(end) + " 分钟完成" + (last > v.days ? "（超过开课前的备课日）" : "");
    });
    const next = !needed ? "本表三项均已完成或本次无需准备。把下一次试讲时间记到日历上即可。" : left < 0 ? "尚缺 " + n(-left) + " 分钟。先在真实日历里补出时段，或明确哪项已有材料可以复用，再重排。" : "按以上顺序放进日历，仍可留出 " + n(left) + " 分钟处理临时调整。";
    return [section("开课前的时间", n(v.days) + " 个备课日 × 每天 " + n(v.daily) + " 分钟，可用 " + n(v.days * v.daily) + " 分钟；三项合计需要 " + n(needed) + " 分钟。"),
      section("按先后顺序排进日历", parts.join("\n\n")), section("排完后", next)];
  }

  function channel(v) {
    const norm = value => value.normalize("NFKC").replace(/\s+/gu,"").toLowerCase();
    if (norm(v.nameA) === norm(v.nameB)) invalid("nameB","给两个渠道填写不同的名称，便于核对来源。");
    subset(v.paidA,v.leadsA,"paidA","A 渠道的付费人数不能超过该渠道咨询人数。");
    subset(v.paidB,v.leadsB,"paidB","B 渠道的付费人数不能超过该渠道咨询人数。");
    const a = {name:v.nameA, leads:v.leadsA, paid:v.paidA, spend:cents(v.spendA)};
    const b = {name:v.nameB, leads:v.leadsB, paid:v.paidB, spend:cents(v.spendB)};
    function line(c) {
      return section(c.name, n(c.leads) + " 人咨询，" + n(c.paid) + " 人付费，报名比例 " + rate(c.paid,c.leads) + "。\n现金支出 " + yuan(c.spend) + "。每位付费学员的直接招生现金成本　" + (c.paid ? "约 " + yuan(c.spend / c.paid) : "暂无法计算（尚无付费者）") + "。");
    }
    const rateDiff = a.paid * b.leads - b.paid * a.leads;
    const costDiff = a.spend * b.paid - b.spend * a.paid;
    const compareRate = !a.leads || !b.leads ? "得等两边都有咨询，才能比较报名比例。" : rateDiff === 0 ? "本期两个渠道的报名比例相同。" : "本期「" + (rateDiff > 0 ? a.name : b.name) + "」的咨询到报名比例更高。";
    const compareCost = !a.paid || !b.paid ? "等两边均出现付费，再比较每人的招生成本。" : costDiff === 0 ? "两边每名付费者的现金成本相同。" : "「" + (costDiff < 0 ? a.name : b.name) + "」的每名付费者现金成本更低。";
    return [line(a),line(b),section("下次怎样核对", compareRate + compareCost + "核对重复咨询来自哪里，并记下每个渠道占用的老师工时，再安排下一次招生。")];
  }

  function retention(v) {
    subset(v.renewed,v.eligible,"renewed","已续课人数不能超过这批到期学员。");
    subset(v.pending,v.eligible-v.renewed,"pending","待确认与已续课不能重复，两项合计不能超过到期人数。");
    const other = v.eligible - v.renewed - v.pending;
    const scenario = !v.eligible ? "还没有学员到达续课节点。先明确下一批学员的到期时间。" : v.pending ?
      "如果待确认的 " + n(v.pending) + " 人全部续费，且其余人的状态不变，则共有 " + n(v.renewed + v.pending) + " 人续费，占 " + rate(v.renewed + v.pending,v.eligible) + "。这只是一种情景。" :
      "这批当前没有待确认学员。固定同一观察期，把已续人数与到期人数作为本期基准。";
    return [section(v.course + " · 当前续课进度", "到期 " + n(v.eligible) + " 人，已付费续课 " + n(v.renewed) + " 人，当前续课率 " + rate(v.renewed,v.eligible) + "。"),
      section("分开记录三种状态", "已续课　" + n(v.renewed) + " 人\n待确认　" + n(v.pending) + " 人\n其他状态　" + n(other) + " 人。按实际反馈标注，先保留未知原因。"),
      section("下一次跟进", scenario + (v.pending ? "逐一记下待确认者需要补充的课程信息和双方约好的答复时间。" : ""))];
  }

  function experiment(v) {
    subset(v.doneA,v.seenA,"doneA","A 版完成练习的人数不能超过接触该版的人数。");
    subset(v.doneB,v.seenB,"doneB","B 版完成练习的人数不能超过接触该版的人数。");
    let finding;
    if (!v.seenA || !v.seenB) finding = "至少有一版尚无接触人数，等两边都有记录后再算差值。";
    else {
      const diff = v.doneB * v.seenA - v.doneA * v.seenB;
      const absolute = Math.abs(diff) * 100 / (v.seenA * v.seenB);
      const magnitude = absolute < 0.01 ? "不到 0.01 个百分点" : "约 " + n(absolute) + " 个百分点";
      finding = diff === 0 ? "这轮两版的完成比例相同。" : "这轮 B 版的完成比例比 A 版" + (diff > 0 ? "高" : "低") + magnitude + "。";
    }
    return [section("这轮只改一处", v.change + "\n两版都把这项动作计为完成：\n" + v.metric),
      section("每版有多少人跟做", "A 版　" + n(v.doneA) + "／" + n(v.seenA) + " 人，" + rate(v.doneA,v.seenA) + "\nB 版　" + n(v.doneB) + "／" + n(v.seenB) + " 人，" + rate(v.doneB,v.seenB) + "\n" + finding),
      section("下一轮怎样复验", "继续用「" + v.metric + "」计数。尽量让两组学员的起点、授课时长和观察期一致，再试一次「" + v.change + "」。本轮的差值只描述这两批记录。")];
  }

  const runners = new Map([["package",service],["breakeven",breakeven],["budget",budget],["goal",goal],
    ["schedule",schedule],["channel",channel],["retention",retention],["experiment",experiment]]);
  function run(id, values) {
    const handler = runners.get(id);
    if (!handler) throw new Error("找不到这项工作室练习。");
    return handler(values);
  }
  return { skills, run };
});
