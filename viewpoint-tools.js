(function (root, build) {
  const tools = build();
  if (root) root.KimuViewpointTools = tools;
  if (typeof module !== "undefined" && module.exports) module.exports = tools;
})(typeof window === "undefined" ? null : window, function () {
  "use strict";
  const prose = (key, label, placeholder, maxLength) => ({key, label, placeholder, kind:"textarea", maxLength});
  const part = (title, body) => ({title, body});
  const skills = [
    {
      id:"viewpoint-script", kimuName:"kimu-viewpoint-script", title:"观点提词稿", category:"内容创作",
      description:"把课程转写稿整理成逐页提词稿，每页讲清一个判断，抬眼就能接着讲。", outputLabel:"逐页观点提词稿",
      fields:[prose("draft", "课程原文或转写稿，不同观点之间可以空一行", "贴一段完整讲解，保留必要的例子和练习", 24000)],
      sample:{draft:"大家记住，背熟自我介绍，换个问题还要接得上。面试官追问上个项目时，先说你负责哪一步。再说你具体做了什么。\n\n试着把工作内容换成动作。比如把“负责客户沟通”改成“每周给客户演示一次新版功能”。遮住稿子，换个项目再说一次。"},
      instruction:"把课程长文或转写稿提炼成老师看一眼就能讲下去的逐页观点提词稿。先读完整上下文，默认处理一个逻辑完整的章节，长课可按约 35–45 分钟划分，短材料不扩写。续写时从上次结束处接上，明确要求时再处理全课。先确定学员这节课能学会什么，按 2–4 个教学步骤组织内容。删去闲聊、通知、推广和重复解释，问答只保留能复用的方法。用短句重写关键判断、因果、条件和动作。案例只留能说明判断的必要事实，缺证据就注明待补什么，不编经历或数据。每章从【本段P1】开始，页码单独一行，逐页连续编号。每页一个判断，用 1–5 行提示，优先 3–4 行，页面不放制作备注。结尾给出新判断或下一步练习。核对页码、行数、重复和逻辑衔接，稿外注明章节主题、页数、原文起止和下次从哪里接。"
    },
    {
      id:"counter-consensus-reasoning", kimuName:"kimu-counter-consensus-reasoning", aliases:["kimu-consensus-deconstruction","非共识"], title:"反共识推理", category:"内容创作",
      description:"检查一句流行说法的证据和因果，找出它对谁、在什么条件下成立。", outputLabel:"观点核查与改写单",
      fields:[prose("claim", "要检查的观点或文稿，可附原始依据", "保留原话、数字和上下文，方便逐句核对", 8000)],
      sample:{claim:"同行都说，试听课只要降价，报名人数就一定会上涨。上周试听价从 99 元降到 49 元，报名人数翻了一倍。那周我也多开了两场直播。"},
      instruction:"引用原稿中最影响结论的 3–6 条说法，不足就按实际数量。逐条写明谁在什么条件下做了什么、结果怎样、作者如何解释。分清有传播证据的共识、原文预设和一般判断。解释哪些样本更容易被看见、说法为何容易流传，流传程度与真假分开核查。区分事实、推断、价值判断和建议。关键数字、引语、平台规则和案例优先核对原始出处，注明来源、日期与核实程度，查不到就列为待核实，不编依据。检查概念是否变了、样本能代表谁、是否把先后或相关当成因果，列出其他可能解释及能区分它们的证据。保留原句中成立的部分，补足变量、条件或例外，给出更准确的判断和一句能独立使用的短句。选出最值得保留的观点并建议放在稿件哪里。没有充分理由质疑时直说，不强行反转。仅在明确要求时重写全文，保留作者语气和真实细节。"
    }
  ];

  function sentences(text, key) {
    const lines = text.split(/\r?\n|(?<=[。？！!?])(?![。？！!?」』”’])/u).map(s => s.trim()).filter(Boolean);
    if (!lines.some(s => /[\p{L}\p{N}]/u.test(s))) {
      const error = new Error("请贴入至少一句有文字的原稿。");
      error.field = key;
      throw error;
    }
    return lines;
  }

  function viewpoint({draft}) {
    const blocks = draft.replace(/^[ \t]*【本段P\d+】[ \t]*\r?$/gmu, "\n\n")
      .split(/\r?\n[ \t]*\r?\n/u).map(s => s.trim()).filter(Boolean);
    const pages = [], seen = new Map();
    let trimmed = 0, repeat = "", longest = "";
    for (const block of blocks.length ? blocks : [""]) {
      const lines = sentences(block, "draft").map(line => {
        const cue = line.replace(/^(?:大家记住|所以说|我们会发现|接下来我们)[，,：:]\s*(?=.)/u, "");
        if (cue !== line) trimmed++;
        return cue;
      });
      // Spread long paragraphs across pages without leaving a single trailing line.
      const count = Math.ceil(lines.length / 5);
      for (let i = 0; i < count; i++) {
        const page = lines.slice(Math.ceil(i * lines.length / count), Math.ceil((i + 1) * lines.length / count));
        const number = pages.length + 1;
        pages.push("【本段P" + number + "】\n" + page.join("\n"));
        for (const line of page) {
          if (line.length > longest.length) longest = line;
          if (!repeat && seen.has(line)) {
            const where = seen.get(line) === number ? "第 " + number + " 页内" : "第 " + seen.get(line) + " 页和第 " + number + " 页";
            repeat = where + "重复出现「" + line + "」，先核对是否需要保留。";
          }
          if (!seen.has(line)) seen.set(line, number);
        }
      }
    }
    return [
      part("试讲草稿 · " + pages.length + " 页", pages.join("\n\n")),
      part("检查分段", "按空行或原页码分组，按句末标点和换行拆句，每页最多五行。略去 " + trimmed + " 处句首提示语。请核对每页能否只讲一个判断，必要时在转折处补一个空行。"),
      part("合上原稿试讲", (repeat ? repeat + "\n" : "") + "找出第 " + seen.get(longest) + " 页的长句\n「" + longest + "」\n圈出其中的关键词，只看这些词再讲一遍，听听条件和动作有没有漏。")
    ];
  }

  const checks = [
    ["流传范围", /大家都|公认|都说|都认为|没人反对|众所周知/u, "哪些人说过这句话？找两条相互独立的原始说法，再找一条不同意见。"],
    ["成立条件", /一定|所有|必然|从来|唯一|绝对|永远|肯定|一律/u, "换一类学员或一个时段，结果还成立吗？找一例条件相同、结果不同的记录。"],
    ["因果关系", /因为|所以|因此|导致|造成|只要|取决于|归功于|就能|才会/u, "同期还变了什么？找一组其他条件相近、只改变这一项的记录，比较两组结果。"],
    ["数据来源", /\d+(?:\.\d+)?\s*(?:[%％]|元|人|倍|次|天|场)?|翻了?一倍|研究表明|数据显示/u, "回到原始记录，核对时间、单位、统计对象和比较基数。算比例时写出分子和分母。"],
    ["平台机制", /算法|限流|平台推荐|平台打压/u, "把可见数据和对平台机制的猜测分两行写。哪条公开规则或通知能直接支持这个解释？"]
  ];

  function reasoning({claim}) {
    const lines = sentences(claim, "claim");
    const prompts = [];
    for (const [label, pattern, question] of checks) {
      const index = lines.findIndex(line => pattern.test(line));
      if (index < 0) continue;
      const word = lines[index].match(pattern)[0].trim();
      prompts.push(label + " · 第 " + (index + 1) + " 句「" + word + "」\n" + question);
    }
    return [
      part("逐句对照", lines.map((line, i) => (i + 1) + ". " + line).join("\n")),
      part("回到原话找证据", prompts.length ? prompts.join("\n\n") : "词表没有找到明显提示词。先看第一句「" + lines[0] + "」，圈出可观察的事实，在旁边写下你的解释和一项可能推翻它的证据。"),
      part("试写一句更准确的话", "在____条件下，我观察到____。另一种可能解释是____。要区分两种解释，还需核对____。\n这里只按词表定位每类线索第一次出现的地方，尚未核实出处、流行程度或因果。证据支持原话时可以保留。")
    ];
  }

  const runners = {"viewpoint-script":viewpoint, "counter-consensus-reasoning":reasoning};
  return {skills, run:(id, values) => runners[id](values)};
});
