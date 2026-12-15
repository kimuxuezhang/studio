(function (root, build) {
  const tools = build();
  if (root) root.KimuCreatorTools = tools;
  if (typeof module !== "undefined" && module.exports) module.exports = tools;
})(typeof window === "undefined" ? null : window, function () {
  "use strict";
  const line = (key,label,placeholder) => ({key,label,placeholder,kind:"text",maxLength:220});
  const prose = (key,label,placeholder) => ({key,label,placeholder,kind:"textarea",maxLength:3000});
  const count = (key,label,placeholder,min=0,max=1000000) => ({key,label,placeholder,kind:"number",min,max,step:1});
  const part = (title,body) => ({title,body});
  const skills = [
    {id:"voice",title:"文案去套话",category:"内容创作",description:"在原稿中定位空泛表达，用你真正做过的事改写一句。",outputLabel:"原句修改单",
     fields:[prose("draft","待检查的文案","贴一小段口播稿或招募文案"),line("detail","你能拿出来讲的具体细节","一个实际动作、观察或作品")],
     sample:{draft:"这堂课将全方位赋能你的英语表达。我们一起解锁更多可能。最后请交一段录音。",detail:"把你第一遍和第三遍的自我介绍录音放在一起，听听哪里少停顿了一次。"},
     instruction:"从老师提供的稿子里找出缺少对象、动作或证据的表达。逐句解释哪里读不懂，用所给细节改出一个版本。只评价文字，不推断作者身份。"},
    {id:"resonance",title:"听众共鸣检查",category:"内容创作",description:"拿一条学员原话核对开头，看看他们在哪里能认出自己的问题。",outputLabel:"开场核对单",
     fields:[line("quote","学员怎么说","保留学员用的词"),line("marker","从原话中选一个关键短语","例如 一开口就忘"),prose("draft","你的开场稿","贴准备对手机说的前几句")],
     sample:{quote:"我背了半页，一开口就忘。",marker:"一开口就忘",draft:"今天我们聊聊面试准备。很多人写了很长的自我介绍，一开口就忘。先试试只说你的名字。"},
     instruction:"核对学员表达的处境与稿子真正描述的处境，引用对应原句。判断开头有没有给出具体回应，给一版保留事实的开头；不能把文字相似度说成听众的真实反馈。"},
    {id:"value",title:"选题取舍",category:"内容创作",description:"两条选题只能先讲一条时，对照近期真实提问次数和手头材料。",outputLabel:"双选题比较单",
     fields:[line("a","候选题 A","写成学员会问的一句话"),count("mentionsA","同一时段内 A 被几位学员问过","按去重人数填"),line("b","候选题 B","换一个候选题"),count("mentionsB","同一时段内 B 被几位学员问过","按相同渠道与人数口径填"),line("proof","手上已经有的演示材料","例如一份征得同意的匿名录音")],
     sample:{a:"英文自我介绍第一句怎么说？",mentionsA:"6",b:"听不懂面试官的问题怎样请对方重复？",mentionsB:"4",proof:"两版自我介绍的试讲录音，可以现场放给学员对照。"},
     instruction:"比较两个选题，分别检查需求证据、材料适用性与老师可演示的一步。区分已经发生的提问与对播放表现的猜测，给一个先试题目及改选条件。"},
    {id:"benchmark",title:"对标拆解",category:"工作室经营",description:"把参考账号的一项做法拆出来，按你每周的时间算一次试做成本。",outputLabel:"对标试做单",
     fields:[line("practice","想借鉴的一个具体做法","例如每周拆三段学员试讲"),count("times","想尝试的每周次数","例如 3",1,168),count("minutes","你实做一次预计用几分钟","含准备、制作与发布",1,10080),count("budget","这周可给试做多少分钟","从真实课表里扣出来",0,10080)],
     sample:{practice:"截取一段得到授权的练习录音，指出一句能说得更清楚的地方",times:"3",minutes:"50",budget:"100"},
     instruction:"根据所选做法分析哪些环节可以在单人条件下复做，按老师的实作时长核算计划与缺口。给出一次小规模试做记录，不推断对方账号的营收或团队配置。"},
    {id:"positioning",title:"课程定位",category:"课堂教学",description:"写清谁在什么场合需要这门课，以及结课时能拿出什么作品。",outputLabel:"课程介绍草稿",
     fields:[line("learner","谁会来，在什么场合用","例如下周有英文面试的转岗学员"),line("start","学员现有的作品或起点","例如一段背诵式的自我介绍"),line("end","课后要完成的可检查成果","例如一段 30 秒的脱稿介绍"),line("check","怎么现场验收","例如抽一张岗位卡，录一遍，再听回放")],
     sample:{learner:"下周有英文面试、能写但一开口就卡的转岗学员",start:"一段照着稿子念的自我介绍",end:"一段 30 秒的脱稿岗位介绍",check:"换一张岗位卡，录一遍新版本，再听回放核对是否提到了岗位"},
     instruction:"据实写出课程适用人群、已有基础、具体成果和验收办法。指出一处仍含糊的承诺，给可以向首批学员核验的问题。不要承诺面试、收入或考试结果。"},
    {id:"diagnosis",title:"招生漏斗检查",aliases:["经营诊断"],category:"工作室经营",description:"从咨询、约试听到正式报名，找出本期值得先查看的一段。",outputLabel:"招生环节检查单",
     fields:[count("asked","来咨询的去重人数","同一期、同一批学员"),count("tried","其中完成试听的人数","只统计已咨询的人"),count("paid","试听后付费报名的人数","沿用同一观察期"),line("note","这次听到的一条原话","例如试听时间正好撞上晚自习")],
     sample:{asked:"28",tried:"12",paid:"5",note:"周三晚上有课，能不能换个时间试听？"},
     instruction:"检查一人工作室从咨询到试听再到报名的记录，区分人数、条件比例与学员原话。挑出可验证的一个阻碍，给出下一次观察的动作，不把漏斗数字当成原因。"}
  ];
  function reject(key, message) { const e = new Error(message); e.field = key; throw e; }
  const segments = text => text.split(/(?<=[。！？!?])|\n+/u).map(s => s.trim()).filter(Boolean);
  const fillers = ["赋能","全方位","解锁更多可能","颠覆性","实现跃迁","闭环","全面提升","重塑","保驾护航"];
  const runners = {
    voice(v) {
      const sentences = segments(v.draft);
      const matches = sentences.map(sentence => ({sentence,words:fillers.filter(w => sentence.includes(w))})).filter(hit => hit.words.length);
      return [part("原稿里的具体位置", matches.length ? matches.map(hit => "「" + hit.sentence + "」\n检查“" + hit.words.join("、") + "”具体对应哪个动作。").join("\n\n") : "这次词表没有命中。读出首句「" + sentences[0] + "」，请一个学员复述老师要做什么。"),
        part("试录一版", matches.length ? sentences.map(s => s === matches[0].sentence ? v.detail : s).join("\n") : v.draft + "\n" + v.detail),
        part("听回放时核对", "只替换或补充了一处细节。听听「" + v.detail + "」与前后两句是否在讲同一件事。词表命中只用于找修改位置。")];
    },
    resonance(v) {
      if (!v.quote.includes(v.marker)) reject("marker","请从你填写的学员原话中直接复制一个短语。");
      const lines = segments(v.draft), index = lines.findIndex(s => s.includes(v.marker));
      return [part("学员的原话","「" + v.quote + "」"),part("原稿中的落点",index < 0 ? "全段没有逐字出现“" + v.marker + "”。先检查是否已经用同义说法回应了它。" : "第 " + (index+1) + " 句出现了“" + v.marker + "”\n「" + lines[index] + "」"),
        part("开头怎么试",index === 0 ? "保留首句，接一句可演示的动作，再请学员说说刚才哪句话像自己的处境。" : "先读学员这句「" + v.quote + "」，再从原稿接一句回应。把这个开场与原来的「" + lines[0] + "」分别读给一位目标学员。")];
    },
    value(v) {
      if (v.a.trim() === v.b.trim()) reject("b","请给 B 填一个不同的选题。");
      const d = v.mentionsA - v.mentionsB;
      return [part("同一时段的提问记录","A「" + v.a + "」 " + v.mentionsA + " 人\nB「" + v.b + "」 " + v.mentionsB + " 人"),
        part("这一轮先讲什么",d ? "先试「" + (d>0?v.a:v.b) + "」。这批学员中，它多被 " + Math.abs(d) + " 人问过。试讲前确认材料能直接示范它。" : (v.mentionsA ? "两题被问到的人数相同，优先试能直接用现有材料演示的一题。" : "两题都还没有真实提问记录。各发给一位目标学员，请他们挑一个现在真想解决的。")),
        part("材料能不能用","现有材料「" + v.proof + "」。用它分别试答 A、B，各讲 30 秒。记下哪一题可以直接展示，哪一题仍缺材料。")];
    },
    benchmark(v) {
      const need=v.times*v.minutes, fits=Math.floor(v.budget/v.minutes), run=Math.min(fits,v.times);
      return [part("试做对象",v.practice),part("本周的时间账",v.times + " 次 × " + v.minutes + " 分钟 = " + need + " 分钟。你能拿出 " + v.budget + " 分钟，" + (need>v.budget ? "还差 " + (need-v.budget) + " 分钟。" : "排完后余 " + (v.budget-need) + " 分钟。")),
        part("这周如何试",run ? "先排 " + run + " 次。第一次把准备、执行、发布分别计时，再用真实耗时重算。" : "当前时间放不下一次。先把单次做法拆小，或给本周多排 " + (v.minutes-v.budget) + " 分钟，再决定是否试做。")];
    },
    positioning(v) {
      const checkable = /\d|分钟|秒|一[段份篇张次]|两[句次]|录|写|完成|交付|提交/u.test(v.end);
      return [part("可以这样介绍","这门课适合" + v.learner + "。带着「" + v.start + "」来，课上练习完成「" + v.end + "」。"),
        part("课堂验收","开始时保留「" + v.start + "」。结课时请学员做一次「" + v.check + "」，将结果和起点放在一起核对。"),
        part("发招募前再问一句",checkable ? "把「" + v.end + "」发给一位目标学员，问他在什么场合用得上，记录原话。" : "目前的成果「" + v.end + "」还需要一个可观察的单位。写明完成几份什么作品，以及谁来判断完成。")];
    },
    diagnosis(v) {
      if (v.tried > v.asked) reject("tried","完成试听的人数不能大于同批咨询人数。");
      if (v.paid > v.tried) reject("paid","试听后报名人数不能大于完成试听人数。");
      const percent=(n,d) => d ? (100*n/d).toFixed(1) + "%" : "暂无比例";
      const before=v.asked-v.tried, after=v.tried-v.paid;
      return [part("这批学员走到哪一步","咨询 " + v.asked + " 人 → 试听 " + v.tried + " 人 → 报名 " + v.paid + " 人。\n咨询到试听 " + percent(v.tried,v.asked) + "；试听到报名 " + percent(v.paid,v.tried) + "。"),
        part("先翻哪份记录",v.asked===0 ? "先核实咨询记录有没有漏记，并明确这一期从哪天算起。" : (before===after ? "两个环节各有 " + before + " 人没有进入下一步。" : before>after ? "咨询后没有试听的有 " + before + " 人，先看邀约与可约时段。" : "试听后没有报名的有 " + after + " 人，先看课后反馈与报名说明。")),
        part("下一条可查的线索","一条真实反馈是「" + v.note + "」。回到相应环节，记录下一批有几人主动说到同一件事，再决定要不要调整。")];
    }
  };
  return {skills,run:(id,values) => runners[id](values)};
});
