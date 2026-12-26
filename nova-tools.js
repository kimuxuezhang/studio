(function(root, factory) {
  const api = factory();
  if (root) root.KimuNova = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window === "undefined" ? null : window, function() {
  "use strict";
  const pack = "kimu-nova-onboarding.zip";
  const questionnaire = "正式加入 Nova 的日期（请写年月日，今天加入写“今天”即可）\n\n姓名\n昵称（社群或线下课称呼）\n联系电话\n邮箱\n主要居住城市\n\n以下这些问题，是为了让我更好了解你的教学产品和自媒体现状\n\n1. 你教什么学科、哪个年龄段？现在大约有多少名学生？\n2. 目前主要是线上、线下，还是混合教学？\n3. 眼下最让你费力的是哪件事？\n4. 平常一周里，哪些时段能不受打扰地学习或拍视频？假期有变化吗？\n可以把具体的时段写出来\n5. 一年后回头看，你最希望自己做到了哪一件具体的事？\n\n6.选填　\n记录账号主页、截至哪天已发布多少条视频\n最近一个月收到多少次咨询、新招多少名学生。\n如果暂无或不清楚留空即可";
  const skills = [
    { id:"nova-onboarding", title:"入学六问", kimuName:"kimu-nova-onboarding", questionnaire,
      description:"一条消息收齐教学现状、可用时段和一年愿望，给成长手记留下真实的起点。",
      aliases:["新学员","问卷","入学登记","表单","教师","欢迎图"], materials:["正式加入日期","本人填写的入学资料与六问回复"],
      outputLabel:"六问原文与建档指令",
      instruction:"需要空白模板时逐字返回下方六问。收到填写好的真实入学资料后，核实是否为新生或同一人补充，保留原话、来源和首次接收时间。只有身份明确且有实际授权才在自己的项目登记，欢迎图按指定称呼、姓名、昵称依次选用，称谓只加一次。保留可用时段和假期例外，年度愿望照原话写。最后一题可空，发布量、咨询和新招分别留统计期，不补零。联系方式和个人时段不放进手记。"},
    { id:"nova-journal", title:"成长手记",
      description:"从一个愿望到一封年度回信。滑动高光，翻开那次提问，看看一位老师的故事怎样长出来。",
      aliases:["手记","成长档案","高光","海报","网页","辅导","飞书"], materials:["本人起点和愿望","有日期与出处的提问、辅导、行动或结果"],
      outputLabel:"可滑动的个人成长手记",
      instruction:"用 Nova 学员交付技能为本人写手记。先核实学员归属和每件事的时间。以本人最珍惜的变化作山水封面，首日尚无成果就写真实愿望。每张高光都能回到原记录，辅导建议和后来行动分开。保留旧章节、愿望、锚点和阶段信。用技能包脚本生成本地互动 HTML。接入飞书后按授权原址更新，保持链接、二维码和已批准成员，飞书扫码申请、管理员核实后仅授予本人阅读。没有接入时只交预览，不代发。"},
    { id:"nova-review", title:"月度回望",
      description:"选一个加入日期，算出 12 次核查日。短月自动取月末，满 365 天写下年度回望。",
      aliases:["月更","年终","日期","自动化","复盘","排期","定时"], materials:["正式入学日与依据","已核查期数","新增资料及核查范围"],
      outputLabel:"首年核查日历与回望指令",
      instruction:"按本人正式入学日推算第 1 到 11 个月的对应日期，短月取月末，下月回到原日期，第 12 次在满 365 天。只有收资料日期时不当成入学日，首次确认正式登记日可暂排。到期时查本人授权记录，首月看起点、三个月找旧问题的下文、半年串联选择与变化、年度写信。到期有新内容增补原页，查全且无新事只记核查，读不到来源不跳过，逾期合并补查。排期和实际执行分开报告。"}
  ].map(s => ({ ...s, category:"Nova 学员交付", fields:s.id==="nova-review"?[{key:"start",kind:"text",label:"正式加入日期",maxLength:10}]:[], packageName:pack, nova:true }));
  const stages = [
    ["入学","2025.01.31","把一扇窗画在备课本上","课间，孩子们趴在窗边看鸟。可一坐回教室，笔下全成了“鸟语花香”。小禾想，能不能让他们写一句自己看见的话？"],
    ["首月","2025.02.28","黑板上有了九个动词","同一只麻雀，有人看见它在拍，有人觉得它在抖。下课前，小禾把孩子们说的九个动词抄在一张纸上。"],
    ["三个月","2025.04.30","那天，鸟真的没来","刚开始她问，十分钟都等不到一只鸟怎么办？四月，孩子们看着空枝条，写出了风是怎么把树枝举起来、又放下去的。"],
    ["半年","2025.07.31","靠窗摆了六把椅子","第一条教学视频发出去，有家长来问阳台上能不能练。六月，周六的观察小班有了六个孩子。"],
    ["一年","2026.01.31","一扇窗，写成了一本书","年初写满九个动词的那张纸，成了年末小书的扉页。把十二张折页在窗台上铺开，得两个人一起拉。"]
  ];
  function dates(iso) {
    if (!/^\d{4}-\d\d-\d\d$/.test(iso)) throw Error("请填写完整的加入日期");
    const start = new Date(iso+"T00:00:00Z");
    if (!Number.isFinite(start.getTime()) || start.toISOString().slice(0,10)!==iso ||
        start.getUTCFullYear()<1900 || start.getUTCFullYear()>9998) throw Error("请检查年份和日期");
    const y=start.getUTCFullYear(), m=start.getUTCMonth(), d=start.getUTCDate();
    return Array.from({length:12}, (_,i) => {
      const last = new Date(Date.UTC(y,m+i+2,0)).getUTCDate();
      const dt = i===11 ? new Date(start.getTime()+365*86400000) : new Date(Date.UTC(y,m+i+1,Math.min(d,last)));
      return {day:dt.toISOString().slice(0,10), label:({0:"回看起点",2:"追问下文",5:"半年回望",11:"年度回信"})[i]||"核对新经历", important:[0,2,5,11].includes(i)};
    });
  }
  function run(id, values) {
    if(id==="nova-review") return dates(values.start).map(({day,label})=>({title:day,body:label}));
    if(id==="nova-onboarding") return [{title:"入学六问", body:questionnaire}];
    return stages.map(([title,day,topic,text])=>({title:title+" · "+day, body:topic+"\n"+text}));
  }
  function show(skill,header,helpers) {
    const {$,esc,packageHref,copyText,drawIcons} = helpers;
    const prompt = {
      "nova-onboarding":"请用 Nova 学员交付技能整理我接下来提供的六问回复。先核对是新学员还是补资料，保留一年愿望原话和已有数据的时间范围。没有授权项目时只做脱敏草稿，不写飞书。",
      "nova-journal":"请用 Nova 学员交付技能在新目录试跑小禾老师的虚构样例，找到可用的 Python 3.10+ 解释器，在本模块目录运行 scripts/nova_journey.py demo --out nova-demo（使用全新目录）。检查首版和月更版能否滑动高光、返回原记录、展开回望，并给我本地预览。不要登记真人、写飞书或发送消息。",
      "nova-review":"请按 Nova 学员交付技能检查我已授权的学员排期。先只读列出今天到期、逾期和需要核对的项目，区分没有新事实和资料读取失败。不要新建页面、修改权限或发送消息。"
    }[skill.id];
    const nav = '<nav aria-label="Nova 学员交付" class="nova-nav">'+skills.map(s=>'<a href="#tool/'+s.id+'" '+(s===skill?'aria-current="page"':'')+'>'+s.title+'</a>').join('')+'</nav>';
    const tools = '<div class="nova-download"><div class="work-actions"><a class="primary" download="'+pack+'" href="'+esc(packageHref(pack))+'">下载 Nova 技能包</a><button class="outline" id="nova-prompt">复制'+(skill.id==="nova-journal"?"试跑":"操作")+'指令</button></div><p>一个包内含六问、手记和日历。解压后交给能运行 Python 3.10+ 的 AI。正式交付需连接自己的飞书并配置定时任务。</p><textarea id="nova-copy-buffer" aria-label="可手动复制的内容" readonly hidden></textarea></div>';
    let content;
    if(skill.id==="nova-journal") {
      content='<div class="nova-showcase"><div class="nova-stages"><div class="nova-reader-top"><span class="nova-eyebrow">小禾老师　/　虚构演示</span><button id="nova-enlarge" class="text-button">全屏阅读</button></div><div class="nova-switch" role="group" aria-label="选择成长阶段">'+stages.map(([name],i)=>'<button data-stage="'+i+'">'+name+'</button>').join('')+'</div><div aria-live="polite" class="nova-story" id="nova-story"></div><p class="nova-tip">手记内可上下滑动。点开高光，左右翻看，再回到当时的记录。</p>'+tools+'</div><div class="nova-device"><iframe id="nova-reader" sandbox="allow-scripts" title="小禾老师互动成长手记"></iframe></div></div><dialog class="nova-large" aria-label="全屏阅读"><form method="dialog"><span id="nova-chapter"></span><button>退出全屏</button></form><iframe title="全屏手记" sandbox="allow-scripts"></iframe></dialog>';
    } else if(skill.id==="nova-onboarding") {
      content='<div class="work-grid nova-intake"><section class="panel"><span class="nova-eyebrow">给老师的一条消息</span><h2>从一个心愿开始</h2><p>把空白问题发给老师。收到回复后，整段交给自己工作区里的 AI，原来的问题和答案都可以保留。</p><p>第六题可以跳过。私人联系方式、空闲时间和原始对话只留在授权项目中。</p><a class="nova-link" href="#tool/nova-journal">看小禾老师的成长手记</a>'+tools+'</section><section class="panel"><div class="panel-title"><h2>入学六问原文</h2><button id="nova-copy" class="primary">复制六问</button></div><div class="nova-form">'+esc(questionnaire)+'</div></section></div>';
    } else {
      content='<div class="work-grid nova-dates"><section class="panel"><span class="nova-eyebrow">首年核查日历</span><label class="field">正式加入日期<input id="nova-date" type="date" min="1900-01-01" max="9998-12-31" value="2025-01-31"></label><div id="nova-due" class="nova-due" aria-live="polite"></div><p>换个日期试算。短月按月末，之后仍按原入学日计算。最后一期按满 365 天计算。</p><p>只有发现可核实的变化才补写原页。没有新事实就保留上版，资料暂时读不到则留待重试。</p><p class="nova-tip">只在本页试算，不保存日期，也不会自动开启定时任务。</p>'+tools+'</section><section class="panel"><div class="panel-title"><h2>12 次回望</h2><button id="nova-calendar-copy" class="outline">复制日历</button></div><div id="nova-calendar" aria-live="polite"></div></section></div>';
    }
    $("tool-view").innerHTML=header+nav+'<div class="nova-unit">'+content+'</div>';
    drawIcons($("tool-view"));
    const copy = async (text,msg) => {
      if(!await copyText(text,msg)) {const area=$("nova-copy-buffer"); if(area){area.hidden=false; area.value=text; area.focus();area.select();}}
    };
    $("nova-prompt").onclick=()=>copy(prompt,"已复制指令，请发给自己的 AI");
    if($("nova-copy")) $("nova-copy").onclick=()=>copy(questionnaire,"已复制入学六问");
    if($("nova-reader")) {
      const stage = i => {
        const [name,day,title,story]=stages[i];
        document.querySelectorAll(".nova-switch button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.stage)===i)));
        $("nova-story").innerHTML='<time>'+day+'</time><h2>'+esc(title)+'</h2><p>'+esc(story)+'</p>';
        $("nova-reader").title="小禾老师 · "+name+"手记";
        $("nova-reader").srcdoc=window.NovaSamples[i];
      };
      document.querySelectorAll(".nova-switch button").forEach(b=>b.onclick=()=>stage(Number(b.dataset.stage)));
      const dialog=document.querySelector(".nova-large");
      $("nova-enlarge").onclick=()=>{
        $("nova-chapter").textContent=$("nova-reader").title;
        dialog.querySelector("iframe").srcdoc=$("nova-reader").srcdoc;
        dialog.showModal();
      };
      stage(4);
    }
    if($("nova-date")){
      const update=()=>{
        try {
          const rows=dates($("nova-date").value);
          $("nova-due").textContent="首月 "+rows[0].day+"　·　年度 "+rows[11].day;
          $("nova-calendar").innerHTML=rows.map((x,i)=>'<div class="nova-row'+(x.important?' nova-key':'')+'"><span>'+String(i+1).padStart(2,"0")+'</span><time>'+x.day+'</time><span>'+x.label+'</span></div>').join('');
          $("nova-calendar-copy").disabled=false;
          $("nova-calendar-copy").onclick=()=>copy(["正式加入 "+$("nova-date").value,...rows.map(x=>x.day+"  "+x.label)].join("\n"),"已复制全年核查日历");
        } catch(e) { $("nova-due").textContent=""; $("nova-calendar").textContent=e.message; $("nova-calendar-copy").disabled=true; }
      };
      $("nova-date").oninput=update; update();
    }
  }
  return {skills,show,run,dates};
});
