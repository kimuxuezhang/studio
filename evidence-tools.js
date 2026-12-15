(function (root, build) {
  const tools = build();
  if (root) root.KimuEvidenceTools = tools;
  if (typeof module !== "undefined" && module.exports) module.exports = tools;
})(typeof window === "undefined" ? null : window, function () {
  "use strict";
  const line = (key, label, placeholder) => ({key, label, placeholder, kind:"text", maxLength:240});
  const notes = (key, label, placeholder) => ({key, label, placeholder, kind:"textarea", maxLength:8000});
  const part = (title, body) => ({title, body});
  const rows = text => text.split(/\r?\n/u).map(row => row.trim()).filter(Boolean);
  const normalize = text => text.normalize("NFKC").toLowerCase();
  const skills = [
    {
      id:"case-bank", kimuName:"kimu-case-bank", title:"案例库", category:"学习与决策",
      description:"在手头材料中找案例，标出原始出处和待核实的细节。课堂练习只搜索你贴入的记录。",
      outputLabel:"案例检索与核验单",
      fields:[
        line("query", "想找什么案例，用空格分开关键词", "例如，试听 反馈 续课"),
        notes("records", "脱敏记录，每行写「事实｜来源或时间点」", "没有出处时先写事实。请隐去姓名、联系方式和敏感数据")
      ],
      sample:{
        query:"口语 反馈 续课",
        records:"口语班试用逐句反馈，三位学员交了第二遍录音。｜试课日志第 2 页\n口语班有两位学员咨询续课时间。｜课后问答 08:10\n有人说增加反馈能提高续课率。"
      },
      instruction:"按需求检索、核验或经授权收录案例。提取 2–6 个搜索词，查公开索引和本轮获准使用的材料。按直接相关程度、证据质量和披露权限优选一条，最多三条。列出可用事实、支持的判断、原始来源和位置、证据状态、使用边界及 1–3 行提词稿。分开原话和转述。找不到合适案例就说明待补什么。没有回到原始来源核对时，标明可追溯、用户提供或待核对。先脱敏，个人、客户和学员资料只留在私有层，首次建库先征得同意。公开收录须已核对、可公开且获明确授权。收录前按包内规则检查重复，同一事件合并，保留编号，同步索引与正文并校验。没有文件权限时只交付记录草稿，不声称已检索外部资料或写入。"
    },
    {
      id:"business-diagnosis", kimuName:"kimu-business-diagnosis", aliases:["kimu-teacher-business-diagnosis"], title:"商业模式诊断", category:"工作室经营",
      description:"从付费、交付、成本和复购记录中，找出最影响下一步决定的环节，设计一次小规模验证。",
      outputLabel:"业务现状与验证计划",
      fields:[
        line("decision", "你正在考虑什么业务决定", "例如，要不要把一对一课改成小班课？"),
        notes("facts", "已经发生的事，每行一条", "写真实的购买、使用、交付或成本记录，尽量带上时间和数量"),
        line("hypothesis", "最想验证的一个猜想", "例如，学员只在示范后的纠错环节需要单独反馈")
      ],
      sample:{
        decision:"下个月要不要开一个四人口语班？",
        facts:"上个月有 6 位学员付费上了一对一课。\n四次课的前 15 分钟都在示范同一套句型。\n每位学员课后都要单独听一次录音，平均耗时 8 分钟。",
        hypothesis:"把重复示范放到一起，仍能给每人留足纠错时间"
      },
      instruction:"按实际收入和交付方式做单点问诊、全链路检查或阶段判断。区分付费意愿、真实交易、可重复交付、可重复增长与组织扩展。列出已观察、待验证、关键未知。沿需求、客户与承诺、产品与价格、触达与信任、成交、交付与结果、成本与产能、留存与扩展检查。比较反证与替代解释，指出最影响当前目标的一个约束，给出依据和不确定性。仅当个人服务时间稀缺时，才用稳定承诺的服务工时除以可持续服务工时，约 50% 可开始规划小测试，不能据此推断应该扩张。设计一次低成本验证，写明对象、动作、记录的行为、支持或推翻假设的标准、何时仍无法判断及停止条件。缺关键证据时只追问一个会改变决定的问题。"
    }
  ];

  function findCases({query, records}) {
    const terms = [...new Set(normalize(query).split(/[\s,、;|]+/u).filter(t => /[\p{L}\p{N}]/u.test(t)))];
    if (!terms.length || terms.length > 6) {
      const error = new Error("请写 1 到 6 个关键词，用空格分开。");
      error.field = "query";
      throw error;
    }
    const byFact = new Map();
    for (const row of rows(records)) {
      const [raw, ...rest] = row.split(/[|｜]/u);
      const fact = raw.trim(), key = normalize(fact), source = rest.join("｜").trim();
      if (!key) continue;
      const hits = terms.filter(term => key.includes(term));
      if (!hits.length) continue;
      if (!byFact.has(key)) byFact.set(key, {fact, hits, sources:new Set()});
      if (source) byFact.get(key).sources.add(source);
    }
    const ranked = [...byFact.values()].sort((a,b) => b.hits.length - a.hits.length ||
      Number(b.sources.size > 0) - Number(a.sources.size > 0));
    const results = [part("本次检索", "关键词 · " + terms.join(" / ") +
      "\n在贴入的记录中找到 " + ranked.length + " 条不同表述。先按命中词数排序，同分优先列出带出处的材料，最多展示三条。")];
    for (const [i, item] of ranked.slice(0, 3).entries()) {
      results.push(part("候选 " + (i + 1) + " · " + item.hits.join(" / "), item.fact + "\n" +
        (item.sources.size ? "用户提供，待回查原文 · " + [...item.sources].join("、") : "待补出处 · 请找到原始材料和对应位置。")));
    }
    results.push(ranked.length
      ? part("采用前再核对", "逐条回看原文，圈出能支撑判断的行为和结果。相似记录是否在讲同一件事？核对披露权限后再引用。本次只按文字匹配，未核实事实或写入案例库。")
      : part("还缺哪份材料", "先找一条包含「" + terms[0] + "」的实际记录，附上可回查的位置。也可以改用原话里的词再试。"));
    return results;
  }

  const checks = [
    ["需求", /需求|需要|想要|痛点|求助|替代/u, "客户上一次实际用了什么办法解决问题？"],
    ["客户与承诺", /客户|学员|家长|顾客|承诺/u, "谁付钱，谁使用，他们各自期望看到什么结果？"],
    ["产品与价格", /定价|价格|学费|报价|套餐|元|单价/u, "按什么价格，交付哪些服务？"],
    ["触达与信任", /渠道|咨询|直播|推荐|广告|获客/u, "哪些来源带来了有实际需求的人？"],
    ["成交", /成交|购买|付款|付费|报名|订金|定金/u, "有多少人实际付款，买了什么？"],
    ["交付与结果", /交付|完成|使用|作业|示范|练习|反馈|纠错|效果/u, "客户能独立完成哪一步，怎样检查？"],
    ["成本与产能", /成本|利润|时间|工时|耗时|小时|分钟|产能|排满/u, "计入准备和后续服务后，每次还剩多少时间和收益？"],
    ["留存与扩展", /续课|续费|复购|转介绍|留存|流失|扩展|退款/u, "到期后有多少人再次购买，哪些人没有继续？"]
  ];
  function diagnose({decision, facts, hypothesis}) {
    const evidence = rows(facts), matched = [], unknown = [];
    for (const [name, pattern, question] of checks) {
      const indices = evidence.flatMap((row, i) => pattern.test(row) ? [i + 1] : []);
      if (indices.length) matched.push(name + " · 第 " + indices.join("、") + " 条");
      else unknown.push(question);
    }
    return [
      part("要做的决定", decision + "\n\n" + evidence.map((row,i) => (i + 1) + ". " + row).join("\n")),
      part("按关键词整理记录", (matched.join("\n") || "现有记录没有命中八个环节的常用词。") +
        "\n\n先核对归类。提及某个环节，还需要行为证据才能判断它是否影响结果。"),
      part("最值得补哪条证据", (unknown.slice(0, 3).join("\n") || "哪条记录最可能推翻你的猜想？") +
        "\n只选一个答案会改变决定的问题，先回查相应记录。"),
      part("试一次再决定", "本次假设 · " + hypothesis +
        "\n选一小组同类客户，只改一个条件。与上一次相比，记录同一种行为和完成它的实际成本。\n开始前写下支持假设的结果 ____，推翻它的结果 ____，最迟在 ____ 停止。样本不足或同时改了其他条件时，暂缓判断。")
    ];
  }
  const runners = {"case-bank":findCases, "business-diagnosis":diagnose};
  return {skills, run:(id, values) => runners[id](values)};
});
