(function (root, factory) {
  const tools = factory();
  if (root) root.KimuContentTools = tools;
  if (typeof module !== "undefined" && module.exports) module.exports = tools;
})(typeof window === "undefined" ? null : window, function () {
  "use strict";

  const textField = (key, label, placeholder, maxLength = 160) => ({key, label, placeholder, kind:"text", maxLength});
  const notes = (key, label, placeholder, maxLength = 900) => ({key, label, placeholder, kind:"textarea", maxLength});
  const number = (key, label, placeholder, min, max) => ({key, label, placeholder, kind:"number", min, max, step:1});

  const skills = [
    {
      id:"audience", title:"学员场景", category:"内容创作",
      description:"把零散提问按发生的场合归拢，挑一个场景备微课。", outputLabel:"学员场景单",
      fields:[
        textField("learner","这组提问来自哪类学员","例如，准备英语求职面试的在职学员"),
        notes("records","提问记录，每行写「场景｜学员原话」","相同场景用相同名称，填 1 到 16 行，每行一条记录",2000)
      ],
      sample:{learner:"准备英语求职面试的在职学员",records:"面试开场｜背了好多句，轮到我介绍自己就忘了。\n说明工作｜说完职业后，要怎么讲平时做什么？\n面试开场｜进会议室后，第一句英语到底说什么？"},
      instruction:"根据提供的课堂记录整理学员的具体使用场景，逐条保留原话。标出场景在这批记录中出现的次数，并说明不能据此推断所有学员的需求。选一个场景写成微课题目及一项可观察的练习。"
    },
    {
      id:"interview", title:"学员访谈", category:"内容创作",
      description:"围绕一次真实经历安排追问，让学员讲出当时做了什么。", outputLabel:"访谈提问单",
      fields:[
        textField("moment","想请学员回忆的具体场合","用短语描述，例如，在面试里做英文自我介绍"),
        textField("decision","访谈后你要做的教学决定","例如，试听课先练开场还是先练岗位描述",220),
        number("minutes","可以聊几分钟","例如 10",3,60)
      ],
      sample:{moment:"在面试里做英文自我介绍",decision:"试听课先练开场，还是先练岗位描述",minutes:"10"},
      instruction:"为老师写一份可直接使用的学员访谈提纲。围绕填入的一个实际场合，追问最近一次的动作、卡点、实际尝试与结果。按时间预算编排，最后说明什么观察有助于老师做出填写的教学决定。不要预设访谈答案。"
    },
    {
      id:"title", title:"标题对照", category:"内容创作",
      description:"比较两条标题有没有在前半句交代这堂课的关键内容。", outputLabel:"标题对照单",
      fields:[
        textField("a","标题 A","写下第一条备选标题",180),
        textField("b","标题 B","写下第二条备选标题",180),
        notes("keywords","这条内容确实会讲的关键词","一行一个，填 1 至 5 个，如「面试」「自我介绍」",180)
      ],
      sample:{a:"把英语说得更自然，其实你也可以",b:"英语面试卡住？先练这两句自我介绍",keywords:"面试\n自我介绍"},
      instruction:"逐项比较两个备选标题和用户列出的课堂内容。分别指出标题的前半段、原词覆盖和具体承诺，保留不确定之处。给出一个优先试用的版本和一个改进建议，避免承诺播放量。"
    },
    {
      id:"cover", title:"封面文字", category:"内容创作",
      description:"把想放的几个短语排成一到两行，保住必须出现的那一句。", outputLabel:"封面分行稿",
      fields:[
        notes("phrases","封面短语，每行一段","写 2 到 7 段，从上到下按想表达的顺序排列",260),
        textField("required","必须保留的短语","完整复制上面的一行",100),
        number("limit","每行最多几个字符","汉字、标点、字母各计 1 个，不计空格",4,24)
      ],
      sample:{phrases:"英语面试\n开口就卡？\n先说这两句",required:"英语面试",limit:"9"},
      instruction:"用用户提供的短语编排一到两行封面文字。保留指定的完整短语和原有表达顺序，每行控制在指定字符数内。列出被省略的短语，解释取舍。文案不增加未由课程支持的保证。"
    },
    {
      id:"example", title:"课堂举例", category:"课堂教学",
      description:"用一条可替换的句式或题型，生成老师示范和学员迁移练习。", outputLabel:"例题与练习卡",
      fields:[
        textField("goal","学员这次要练会什么","例如，用两句话介绍姓名和行业"),
        textField("pattern","基础例子，用 ___ 标出可替换处","填 1 到 4 个空，例如 Hi, I’m ___. I work in ___.",340),
        notes("materials","每行一组替换材料，空与空之间用 ｜ 分开","第一组做老师示范，其余做练习，填 2 到 8 组",850)
      ],
      sample:{goal:"用两句话介绍姓名和行业",pattern:"Hi, I’m ___. I work in ___.",materials:"Lin｜education\nMei｜design\nSam｜retail"},
      instruction:"用给出的题干和成组材料编一个老师演示、至少一个学员可独立迁移的例子。按空格顺序替换并列出核对样式，保留单位、语言形式及原含义。如果填入的材料不足，指出具体缺项。"
    },
    {
      id:"outline", title:"直播提纲", category:"课堂教学",
      description:"给试听直播排好每一段，在讲解之后留出学员能开口的时间。", outputLabel:"直播时间表",
      fields:[
        textField("goal","直播结束时，学员能做什么","例如，不看笔记完成两句英文自我介绍",210),
        notes("points","每行写「一个讲解要点｜对应的随堂练习」","依照直播顺序填 1 至 6 行",1000),
        number("minutes","整场直播时长（分钟）","例如 20",5,180)
      ],
      sample:{goal:"不看笔记完成两句英文自我介绍",points:"先报名字｜关掉笔记，用自己的名字开口\n再报行业｜把 education 换成自己的行业\n连起来说｜模拟点名，把两句连起来说完",minutes:"20"},
      instruction:"给独立教师制作可放在手机旁的试听直播时间表。保留要点原有顺序，配上老师提供的对应练习，预留开场和末尾检查时间。每个环节写开始、结束与口令，所有时长加起来等于整场预算。"
    },
    {
      id:"rehearsal", title:"带练设计", category:"课堂教学",
      description:"算算全班能否每人练一轮，时间不够时给出可行的分组人数。", outputLabel:"课堂带练安排",
      fields:[
        textField("action","这一轮请学员做什么","用一句话写出一个能观察到的动作",220),
        number("people","参加的学员人数","例如 8",1,200),
        number("minutes","可用于示范和练习的总分钟数","例如 6",1,120),
        number("turn","每人一回合的秒数","包含练习与简短反馈，老师示范也预留同样时长",3,600)
      ],
      sample:{action:"说出自己的姓名和行业，请同伴复述听到的两个信息",people:"8",minutes:"6",turn:"45"},
      instruction:"设计有明确练习动作的小班带练。用给出的总时间、人数和单回合时长，先给老师预留一回合示范，再计算逐人带练是否够一轮。分组方案要交代人数、反馈负责人和每人是否都有机会。"
    },
    {
      id:"feedback", title:"作业反馈", category:"课堂教学",
      description:"把老师的批注对回作业原句，整理成学员收到后能照做的反馈。", outputLabel:"作业反馈稿",
      fields:[
        notes("work","学员交来的作业原文或转写","保留原句，可按句换行",2300),
        notes("marks","逐条批注，每行写「原文片段｜已做到或再练｜具体评语或练法」","片段要能从原文逐字找到，每行一条，填 1 至 8 条",1200)
      ],
      sample:{work:"Hi, I’m Lin.\nI work education.",marks:"Hi, I’m Lin.｜已做到｜先报名字，听者立刻知道怎么称呼你。\nI work education.｜再练｜在 work 后面加上 in，把 I work in education 连起来说一遍。"},
      instruction:"严格根据老师填写的原作业与批注写反馈。将每条评价绑定原文，保留已做到的一点，并把需要改的一条转成下一次重交动作。原文找不到的引句单列让老师核对，不编造学员基础或学习效果。"
    }
  ];

  const section = (title, body) => ({title, body});
  function invalid(key, message) {
    const error = new Error(message);
    error.field = key;
    throw error;
  }
  function lines(key, value, min, max) {
    const list = value.split(/\r\n?|\n/u).map(line => line.trim()).filter(Boolean);
    if (list.length < min || list.length > max) invalid(key, "这个字段请填 " + min + " 至 " + max + " 行，每行一项。");
    return list;
  }
  function columns(key, line, count, index) {
    const cells = line.split(/[|｜]/u).map(cell => cell.trim());
    if (cells.length !== count || cells.some(cell => !cell)) {
      invalid(key, "第 " + (index + 1) + " 行需要 " + count + " 项完整内容，请用竖线 ｜ 分开。");
    }
    return cells;
  }
  const normalized = s => s.normalize("NFKC").toLowerCase().replace(/\s/gu,"");
  const letters = s => Array.from(s.replace(/\s/gu,""));
  const clock = seconds => String(Math.floor(seconds / 60)).padStart(2,"0") + ":" + String(seconds % 60).padStart(2,"0");
  const interval = (start,end) => clock(start) + "–" + clock(end);
  const unique = values => [...new Set(values)];

  function audience(v) {
    const records = lines("records", v.records, 1, 16);
    const groups = new Map();
    records.forEach((line,index) => {
      const [scene, speech] = columns("records",line,2,index);
      const key = normalized(scene);
      if (!groups.has(key)) groups.set(key,{scene,quotes:[]});
      groups.get(key).quotes.push(speech);
    });
    const ranked = Array.from(groups.values()).sort((a,b) => b.quotes.length - a.quotes.length);
    const lead = ranked[0];
    const ties = ranked.filter(item => item.quotes.length === lead.quotes.length);
    return [
      section("优先备课的场景 · " + lead.scene, "面向" + v.learner + "。这批 " + records.length + " 条提问里，有 " + lead.quotes.length + " 条发生在「" + lead.scene + "」。" + (ties.length > 1 ? "有 " + ties.length + " 个场景同样多，本次先取记录中最早出现的一项。" : "")),
      section("各场景里的原话",ranked.map(item => item.scene + "（" + item.quotes.length + " 条）\n" + item.quotes.map(q => "“" + q + "”").join("\n")).join("\n\n")),
      section("一次可以试教的小任务","用「" + lead.quotes[0] + "」开场，请学员还原当时第一步是怎么做的。先给一遍示范，再让学员换掉一个细节，重做这一步。课后记录在哪一步需要提示。")
    ];
  }

  function interview(v) {
    const total = v.minutes * 60;
    const first = Math.round(total * .2), detail = Math.round(total * .65), verify = Math.round(total * .85);
    return [
      section("这次访谈要帮助你决定什么",v.decision + "。先把这项选择留在老师的记录纸上，等学员讲完经历再核对。"),
      section("按顺序问，用时 " + v.minutes + " 分钟",interval(0,first) + "　回到一次具体经历\n最近一次" + v.moment + "，是什么时候？当时要完成哪一步？\n\n" + interval(first,detail) + "　把过程讲慢一点\n从开始到结束，你依次做了什么？能把当时说的话或做的动作再来一遍吗？\n\n" + interval(detail,verify) + "　追问一次实际尝试\n哪一步花的时间最多？你接下来怎么处理？后来发生了什么？\n\n" + interval(verify,total) + "　请对方核对\n用对方的原话复述经过，问一句“我有没有漏掉关键的一步？”"),
      section("听完留下三条记录","当时的任务 ______\n学员实际做过的动作 ______\n仍要补证的细节 ______\n\n回到「" + v.decision + "」。能支持某一选项的原话记在它旁边，没有听到的留空。")
    ];
  }

  function title(v) {
    const keys = unique(lines("keywords",v.keywords,1,5).map(s=>s.trim()));
    const assess = input => {
      const chars = letters(input);
      if (!chars.length) return {count:0, hits:[], early:[], missing:keys};
      const head = chars.slice(0,Math.ceil(chars.length/2)).join("");
      const hits = keys.filter(k => normalized(input).includes(normalized(k)));
      return {count:chars.length,head,hits,early:hits.filter(k=>normalized(head).includes(normalized(k))),missing:keys.filter(k=>!hits.includes(k))};
    };
    const a = assess(v.a), b = assess(v.b);
    const sum = s => [s.hits.length,s.early.length];
    const aScores = sum(a), bScores = sum(b);
    const difference = aScores[0] - bScores[0] || aScores[1] - bScores[1];
    const report = (label,raw,s) => section(label + " · " + s.count + " 个字符",raw + "\n前半句　" + s.head + "\n包含原词　" + (s.hits.join("、") || "0 个") + "\n前半句已交代　" + (s.early.join("、") || "0 个") + (s.missing.length ? "\n待核对的关键词　" + s.missing.join("、") : ""));
    const choice = difference > 0 ? "先试 A" : difference < 0 ? "先试 B" : "两个标题的原词覆盖持平";
    return [
      report("标题 A",v.a,a),report("标题 B",v.b,b),
      section(choice, (difference ? "优先看完整标题含多少个指定词，相同时再看前半句。按这两条规则，" + (difference > 0 ? "A" : "B") + " 更早或更完整地交代本课所讲的内容。" : "请一位目标学员各读一次标题，复述预计会学到什么。先选复述更贴近课程的那条。") + "这里按原词匹配。如果你用了同义词，可以结合原句核对。")
    ];
  }

  // Try each ordered phrase subset and every legal two-line break. At most seven phrases.
  function cover(v) {
    const phrases = lines("phrases",v.phrases,2,7);
    const required = phrases.indexOf(v.required);
    if (required < 0) invalid("required","请完整复制短语列表中的一行作为必留短语。");
    if (letters(v.required).length > v.limit) invalid("limit","必留短语有 " + letters(v.required).length + " 个字符，已经超过单行上限。请增加上限或缩短短语。");
    const join = parts => parts.reduce((s,p) => s + (/[a-z0-9]$/i.test(s) && /^[a-z0-9]/i.test(p) ? " " : "") + p, "");
    let best;
    const scoreBetter = (a,b) => {
      if (!b) return true;
      if (a.ids.length !== b.ids.length) return a.ids.length>b.ids.length;
      // Prefer earlier source phrases when equally many phrases fit.
      for (let i=0;i<a.ids.length;i++) if (a.ids[i]!==b.ids[i]) return a.ids[i]<b.ids[i];
      if (a.rows.length !== b.rows.length) return a.rows.length<b.rows.length;
      return a.imbalance<b.imbalance;
    };
    for (let mask=1;mask<(1<<phrases.length);mask++) {
      if (!(mask & (1<<required))) continue;
      const ids = phrases.map((s,i)=>i).filter(i=>mask & (1<<i));
      for (let split=1;split<=ids.length;split++) {
        const parts = ids.map(i=>phrases[i]);
        const rows=[join(parts.slice(0,split))];
        if(split<ids.length) rows.push(join(parts.slice(split)));
        const sizes=rows.map(row=>letters(row).length);
        if(sizes.some(w=>w>v.limit)) continue;
        const item={ids,rows,sizes,imbalance:Math.abs(sizes[0]-(sizes[1] || sizes[0]))};
        if(scoreBetter(item,best)) best=item;
      }
    }
    const omitted=phrases.filter((_,i)=>!best.ids.includes(i));
    return [
      section("可直接上封面的分行稿",best.rows.join("\n")),
      section("每行占用",best.sizes.map((w,i)=>"第 " + (i+1) + " 行　" + w + "／" + v.limit + " 个字符").join("\n") + "\n每个汉字、标点、字母各计 1，不计空格。实际视觉宽度可在所用字体下预览。"),
      section("短语取舍","完整保留「" + v.required + "」。" + (omitted.length ? "在两行上限和当前顺序下，这版省去「" + omitted.join("」「") + "」。要突出其中一句，可将它改为必留短语。" : "这版装下了输入的全部短语，保留原顺序。"))
    ];
  }

  function example(v) {
    const slots = v.pattern.match(/_{3,}|＿{3,}/gu) || [];
    if (slots.length < 1 || slots.length > 4) invalid("pattern","请用 ___ 标出 1 至 4 个位置，每组至少三个下划线。");
    const rows = lines("materials",v.materials,2,8).map((line,i)=>columns("materials",line,slots.length,i));
    const filled = row => {let i=0;return v.pattern.replace(/_{3,}|＿{3,}/gu,()=>row[i++]);};
    return [
      section("老师先做一次",filled(rows[0]) + "\n\n对照基础例子「" + v.pattern + "」，依次点出本次填入的材料。\n" + rows[0].join("、") + "。"),
      section("轮到学员换一组","本次目标　" + v.goal + "\n基础例子　" + v.pattern + "\n\n" + rows.slice(1).map((row,i)=>"练习 " + (i+1) + "　" + row.join(" ／ ")).join("\n") + "\n先让学员自己把材料放回正确位置，完成一组后再核对。"),
      section("替换后的核对稿",rows.slice(1).map((row,i)=>"练习 " + (i+1) + "　" + filled(row)).join("\n") + "\n核对每个空的位置，以及保留部分有没有读漏或写漏。")
    ];
  }

  function outline(v) {
    const points = lines("points",v.points,1,6).map((line,i)=>columns("points",line,2,i));
    const budget=v.minutes*60;
    const intro=Math.round(budget*.1), close=budget-Math.round(budget*.1);
    const blocks=points.map(([teaching,practice],i)=>{
      const start=intro+Math.floor((close-intro)*i/points.length);
      const end=intro+Math.floor((close-intro)*(i+1)/points.length);
      const switchAt=start+Math.round((end-start)*.6);
      return interval(start,switchAt) + "　讲解　" + teaching + "\n" + interval(switchAt,end) + "　带练　" + practice;
    });
    return [
      section("开场与目标",interval(0,intro) + "　告诉学员最后要独立完成的任务\n" + v.goal + "\n请大家先试一次，留意自己在哪一步停住。"),
      section(points.length + " 段讲练时间表",blocks.join("\n\n")),
      section("收尾检查",interval(close,budget) + "　请学员再独立做一次\n" + v.goal + "\n给出一条能当场改的反馈。整场共 " + v.minutes + " 分钟，时间表使用“分:秒”。")
    ];
  }

  function rehearsal(v) {
    const people = Number(v.people), turn = Number(v.turn);
    const budget=v.minutes*60, remaining=Math.max(0,budget-turn);
    const slots=Math.floor(remaining/turn), rounds=Math.floor(slots/people);
    const needed=(people+1)*turn;
    let grouping;
    if (slots===0) {
      grouping="当前时段容不下示范和一个完整练习回合。要让所有人同时试一次，至少预留 " + clock(2*v.turn) + "，或先缩短单回合。";
    } else if (rounds>0) {
      grouping="可以让老师逐人听完 " + rounds + " 整轮。之后剩余 " + clock(remaining-rounds*v.people*v.turn) + "，可给需要再试的学员或用于收尾。";
    } else {
      const groups=Math.ceil(v.people/slots);
      const base=Math.floor(v.people/groups), larger=v.people%groups;
      const composition=[larger ? larger + " 组各 " + (base+1) + " 人" : "",groups-larger ? (groups-larger)+" 组各 "+base+" 人" : ""].filter(Boolean).join("，");
      grouping="若大家同时练，至少并行 " + groups + " 组（" + composition + "）。" + (groups===people ? "每人独立练并自查，老师能抽听部分学员。" : "组内轮换并互相反馈，单人组自查，老师轮流旁听。") + "想由老师逐人听完，还需增加 " + clock(needed-budget) + "。";
    }
    return [
      section("这轮带练的口令",v.action + "\n老师示范按 " + v.turn + " 秒预算。学员每个回合也有 " + v.turn + " 秒，包含练习与一次简短反馈。"),
      section("全班逐个练要多久",v.people + " 人完成一轮，加老师示范，共需 " + clock(needed) + "。本段可用 " + clock(budget) + "。" + (budget<v.turn ? "当前时长连完整示范也放不下。" : "示范后可放入 " + slots + " 个完整回合。")),
      section("这一轮怎么安排",grouping)
    ];
  }

  function feedback(v) {
    const rows=lines("marks",v.marks,1,8).map((line,i)=>{
      const [quote,type,comment]=columns("marks",line,3,i);
      if (!["已做到","再练"].includes(type)) invalid("marks","第 " + (i+1) + " 行的中间一项请填「已做到」或「再练」。");
      const at=v.work.indexOf(quote);
      return {quote,type,comment,line:at<0 ? 0 : v.work.slice(0,at).split(/\r\n?|\n/).length};
    });
    const matched=rows.filter(r=>r.line), missing=rows.filter(r=>!r.line);
    const keep=matched.filter(r=>r.type==="已做到"), retry=matched.filter(r=>r.type==="再练");
    const draft=[];
    if(keep.length) draft.push("这次已经做到了这一点。你写的「" + keep[0].quote + "」——" + keep[0].comment);
    if(retry.length) draft.push("下一遍先改这里。「" + retry[0].quote + "」——" + retry[0].comment);
    if(keep.length && !retry.length) draft.push("下一次可以换一个相关例子，再用同样的方法完成。");
    const result=[
      section("逐条对回作业原文",matched.length ? matched.map(r=>"第 " + r.line + " 行 · " + r.type + "\n「" + r.quote + "」\n" + r.comment).join("\n\n") : "没有在作业原文找到逐字对应的批注片段。复制一小段原句填入批注后再运行。")
    ];
    if(draft.length) result.push(section("可以发给学员的反馈",draft.join("\n\n")));
    if(missing.length) result.push(section("老师先核对这 " + missing.length + " 条引句",missing.map(r=>"「" + r.quote + "」").join("\n") + "\n这些片段未逐字匹配原文，反馈草稿只采用能定位的句子。"));
    if(retry.length) result.push(section("重交时只查一处","对照原句「" + retry[0].quote + "」，核对老师留下的练法。\n" + retry[0].comment + (retry.length>1 ? "\n其余 " + (retry.length-1) + " 条再练项可留到下一轮。" : "")));
    return result;
  }

  const runners={audience,interview,title,cover,example,outline,rehearsal,feedback};
  function run(id, values) {
    if (!Object.hasOwn(runners,id)) throw new Error("找不到这项课堂练习。");
    return runners[id](values);
  }
  return {skills,run};
});
