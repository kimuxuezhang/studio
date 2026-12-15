(function (root, build) {
  const tools = build();
  if (root) root.KimuReasoningTools = tools;
  if (typeof module !== "undefined" && module.exports) module.exports = tools;
})(typeof window === "undefined" ? null : window, function () {
  "use strict";
  const line = (key, label, placeholder) => ({key, label, placeholder, kind:"text", maxLength:300});
  const prose = (key, label, placeholder) => ({key, label, placeholder, kind:"textarea", maxLength:2000});
  const part = (title, body) => ({title, body});
  const lines = text => text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  function reject(field, message) { const error = new Error(message); error.field = field; throw error; }

  const skills = [
    {
      id:"roundtable", kimuName:"kimu-roundtable", aliases:["多专家圆桌","kimu-chatroom"], title:"圆桌会议", category:"学习与决策",
      description:"把一个难做的决定交给不同视角讨论，看看哪条证据会让你改主意。",
      outputLabel:"圆桌讨论单",
      fields:[
        line("question", "这次要做什么决定", "把正在犹豫的选择写成一个问题"),
        prose("seats", "想听哪些视角，每行一个，也可填「请推荐」", "可以写成「视角｜最关心的事」，也可直接写人物或流派")
      ],
      sample:{
        question:"下期口语班要从 6 人加到 10 人吗？",
        seats:"授课老师｜每人能分到多少开口时间\n学员｜每次练习能否得到单独反馈\n课程负责人｜新增收入能否覆盖助教成本"
      },
      instruction:"围绕一个会改变选择的问题组织模拟圆桌。先找出影响决定的不同因素。保留指定的人物或视角，名单完整就开始。未指定时推荐 3–5 位有可核验理论或实践依据的人选，说明各自关注什么、可能质疑谁，等用户确认。名单不全时只补空缺，明确授权直接开始则选三个差异最大的视角。每位先给出判断、依据和最担心的条件，再针对另一位的论据提出具体质询。区分公开观点、迁移推断和当下事实，核查时效性信息，不杜撰引语或冒充本人。主持人归纳共识与分歧，说清哪项事实会改变选择、怎样验证。每轮结束等用户回应，续谈沿用原有角色和结论，只处理新增问题与证据。"
    },
    {
      id:"learning-coach", kimuName:"kimu-learning-coach", aliases:["共读","读书学习"], title:"学习教练", category:"学习与决策",
      description:"围绕一个主题或一本书，每次练一小步。用复述和新例子检查自己学到了什么。",
      outputLabel:"单次学习练习单",
      fields:[
        prose("source", "首行写主题或《书名》，可在下面每行加一条笔记", "笔记可写成「关键词｜自己的解释」。共读时可补作者、版本或章节"),
        line("goal", "学完后想独立做到什么", "例如，能用班里的一个例子说明这个概念")
      ],
      sample:{
        source:"课堂提问设计\n等待时间｜问完后留几秒让学员想，再请人回答。\n追问依据｜请学员指给大家看，哪条线索支持这个答案。",
        goal:"给一道阅读题设计一轮提问，让学员自己说出判断依据"
      },
      instruction:"根据学习用途、起点和可用时间，和用户约定目标能力、练习节奏与验收证据。主题学习先列 4–8 个有先后关系的节点，每次只教一个关系。请用户先预测，再讲解、举例、出题，等用户回答后指出具体误差，换情境检验能否应用。读书共学先核实书名、作者和必要的版本信息，按可读的目录或片段推进，一次读一小段。分开作者主张、教练解释与延伸质疑，标明自拟路径，不虚构章节、页码或引语。需要用户回答时停下来，不代答或提前判定掌握。根据表现决定进阶、换例子或回到前置知识。续课沿用已验证的进度，缺记录时索取上次结尾。反馈后只小结已掌握的内容、待改的一点与下课起点。"
    },
    {
      id:"concept-clarifier", kimuName:"kimu-concept-clarifier", title:"概念澄清", category:"学习与决策",
      description:"把有歧义的词放回原话，换几种解释试读，再用正例、反例和边界情况检验。",
      outputLabel:"概念辨析单",
      fields:[
        line("sentence", "含有这个词的原话", "例如，学员能跟着我做，就算学会了。"),
        prose("meanings", "首行写要澄清的词，可在下面每行加一种解释", "从原话里复制一个词，另起一行写一种可能的含义，最多三种")
      ],
      sample:{
        sentence:"学员能跟着我做，就算学会了。",
        meanings:"学会了\n能跟着示范完成原题\n能独立做对一道变式题"
      },
      instruction:"先把关键词放回原句，弄清谁在什么情境下用它做什么判断。语境不足时只问一个能区分用法的问题。列出至多三种相关含义，分别说明包含和排除什么、需要什么证据、会改变哪项结论。用一个正例、一个反例和一个容易争议的边界情况逐一测试。区分定义不同、事实证据不足、因果推断跳跃和价值排序不同。给出本轮可用的定义，写清对象、成立条件、可观察标准和最容易混入的相邻概念。证据不足时保留两种解释及其后果。涉及专业标准时核对权威来源。若用户正做决定，再指出先观察什么、即使符合定义也推不出什么。"
    }
  ];

  function roundtable({question, seats}) {
    const ask = /^请推荐[。！!]?$/u.test(seats);
    const rows = ask ? ["受益方｜预期的好处能怎样观察", "执行方｜要占用哪些时间或资源", "反方｜出现什么情况就应放弃"] : lines(seats);
    const speakers = rows.map(row => {
      const [name, ...rest] = row.split(/[|｜]/u);
      if (!name.trim()) reject("seats", "每行先写视角或人物，再写关心的事。");
      return {name:name.trim(), focus:rest.join("｜").trim()};
    });
    const names = speakers.map(s => s.name);
    if (new Set(names).size !== names.length) reject("seats", "有重复的席位。请合并同一视角，或写明不同的分工。");
    const questions = [
      "你会查哪条记录来支持判断？",
      "哪种实际结果会让你改变主意？",
      "有没有另一种解释也符合你手上的证据？",
      "如果只能先试一次，你会观察什么？",
      "选择这个方案要放弃什么？"
    ];
    const pairs = speakers.map((s, i) => {
      const other = speakers[(i + 1) % speakers.length];
      return s.name + " → " + other.name + "\n" + (other.focus ? "谈到「" + other.focus + "」，" : "") + questions[i % questions.length];
    });
    return [
      part("本轮焦点", question + "\n" + (ask ? "先用三个通用视角试谈，具体专家人选可交给 AI 推荐。" : "以下是主持人练习提纲，发言由参与者补充。")),
      part("各自先说一句", speakers.map(s => s.name + " · " + (s.focus || "最担心漏掉哪个条件")).join("\n") + "\n\n每人先独立写下选择，再给一条能查证的依据。"),
      part("交叉质询", speakers.length > 1 ? pairs.join("\n\n") : "请另一位参与者挑战「" + names[0] + "」的判断。哪种反例一旦出现，就要重新考虑？"),
      part("主持人记录", "大家都同意 ____。还没谈拢的是 ____。先查 ____，如果结果是 ____ 就选 ____，否则改选 ____。")
    ];
  }

  function learningCoach({source, goal}) {
    const [topic, ...notes] = lines(source);
    const book = /《[^》]+》/u.test(topic);
    const cards = notes.map(note => {
      const [key, ...answer] = note.split(/[|｜]/u);
      if (!key.trim()) reject("source", "请在分隔符前写一个能提示你回忆的关键词。");
      return {cue:key.trim(), review:answer.join("｜").trim()};
    });
    const {cue, review} = cards[0] || {cue:topic};
    return [
      part(book ? "本次共读" : "这次只练一步", topic + "\n目标 · " + goal),
      part("先遮住笔记再回答", "围绕「" + cue + "」，" + (book ? "用自己的话说说作者想回答什么问题，给了什么依据？" : "先举一个你见过的例子，再解释其中最重要的关系。")),
      part("答完再核对", (review ? "对照你的笔记，看看有没有漏掉条件。\n「" + review + "」\n" : "") +
        (book ? "在书里找到支持这段复述的具体段落，标出哪一句是你自己的推断。找不到原文时先记作待核对。" : "对照材料指出例子里哪一步体现了这个关系。说不清时，先把那一步单独重做。")),
      part("换个情境试一次", "针对「" + goal + "」，只换一个条件再做一遍。记下哪里需要改，为什么。" +
        (cards.length > 1 ? "\n本轮只用第一条笔记。能独立完成再看下一条「" + cards[1].cue + "」。" : "\n把尝试和卡住的地方带到下一轮，再请教练反馈。"))
    ];
  }

  function clarify({sentence, meanings}) {
    const [term, ...options] = lines(meanings);
    const index = sentence.indexOf(term);
    if (index < 0) reject("meanings", "请从原话中原样复制要澄清的词，单独放在第一行。");
    if (options.length > 3 || new Set(options).size !== options.length) reject("meanings", "请保留最多三种不同的解释，每行一种。");
    const before = sentence.slice(0, index), after = sentence.slice(index + term.length);
    const test = options.map((option, i) => String.fromCharCode(65 + i) + " · " + before + "【" + option + "】" + after);
    return [
      part("放回原话", before + "【" + term + "】" + after + (after.includes(term) ? "\n本次只替换第一处。对照其余用法，看看含义是否一致。" : "")),
      part("换个说法试读", test.length ? test.join("\n") + "\n\n逐句读一遍，圈出需要额外证据才能成立的地方。" : "先把「" + term + "」换成一个看得见的动作，再写成这个动作带来的结果。两种说法分别需要什么证据？"),
      part("用三种情况检验", "写一个肯定算「" + term + "」的例子，再写一个肯定不算的。只去掉正例中的一个条件，" + (test.length > 1 ? "哪种解释仍然成立？" : "这个例子还算吗？")),
      part("本轮暂定的标准", "在 ____ 情况下，观察到 ____ 才算「" + term + "」。仅仅看到 ____ 还不够。\n如果双方同意这个标准却仍有分歧，分别核对事实依据和各自看重的结果。")
    ];
  }

  const runners = {roundtable, "learning-coach":learningCoach, "concept-clarifier":clarify};
  return {skills, run:(id, values) => runners[id](values)};
});
