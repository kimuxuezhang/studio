"""Offline Nova reader and first-year calendar. Python >= 3.10, no network access."""
import argparse
import calendar
from contextlib import contextmanager
from datetime import date, datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path
import re
import sys
import tempfile

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent / "reader"))
from journey_template import render

PARTS = ("goals", "entries", "moments", "letters")
BASIC = {"key", "name", "start", "first_seen", "identity_verified", "field", "cover", "intro"}
NOTES = {1: "回看起点", 3: "最初的问题有了哪些下文", 6: "半年的选择与变化", 12: "年度回望"}
PRIVATE = re.compile(
    r"https?://|www\.|[\w.+-]+@[\w.-]+\.|1[3-9](?:[ -]?\d){9}|\d{15,18}|"
    r"手机号|联系电话|微信号|身份证号|详细住址|腾讯会议号|会议密码|学员序号|课件密码|家长姓名|收款码", re.I)
STATE = "journal.private.json"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    require(isinstance(data, dict), "输入必须是 JSON 对象")
    return data


def encode(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def write(path, data):
    require(not path.is_symlink(), "不写入符号链接")
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as file:
        tmp = Path(file.name)
        file.write(data)
    try:
        tmp.replace(path)
    finally:
        tmp.unlink(missing_ok=True)


@contextmanager
def locked(folder):
    lock = folder / ".nova-writing"
    lock.touch(exist_ok=False)
    try:
        yield
    finally:
        lock.unlink()


def iso(text):
    require(isinstance(text, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", text), "日期应为 YYYY-MM-DD")
    return date.fromisoformat(text)


def calendar_days(start):
    dates = []
    for n in range(1, 12):
        year, month = divmod(start.year * 12 + start.month - 1 + n, 12)
        day = min(start.day, calendar.monthrange(year, month + 1)[1])
        dates.append(date(year, month + 1, day))
    return dates + [start + timedelta(days=365)]


def status(state, today):
    dates = calendar_days(iso(state["since"]))
    done = state["completed"]
    require(type(done) is int and 0 <= done <= 12, "无效的进度")
    return {"key": state["key"], "provisional": state["provisional"], "completed": done,
            "next": dates[done].isoformat() if done < 12 else None,
            "due": [i + 1 for i, day in enumerate(dates) if i >= done and day <= today]}


def calendar_file(state):
    lines = ["期次,核查日期,主题,日期依据"]
    for n, day in enumerate(calendar_days(iso(state["since"])), 1):
        lines.append(f"{n},{day},{NOTES.get(n,'核对新增经历')},"
                     + ("首次确认登记日暂排" if state["provisional"] else "正式入学日"))
    return ("\r\n".join(lines) + "\r\n").encode("utf-8-sig")


def verified(data, old=None):
    require(data.get("identity_verified") is True, "请先核实本人身份")
    require(isinstance(data.get("key"), str) and re.fullmatch(r"[a-zA-Z][\w-]{0,62}", data["key"], re.ASCII),
            "使用内部唯一编号 key，以字母开头，勿用姓名或联系方式")
    require(isinstance(data.get("name"), str) and data["name"].strip(), "请提供本人页面称呼 name")
    require(not PRIVATE.search(data["key"]), "编号不能包含联系方式")
    require(bool(data.get("start")) != bool(data.get("first_seen")), "请提供 start 或暂排 first_seen，二选一")
    since = iso(data.get("start") or data.get("first_seen"))
    if old:
        require((data["key"], data["name"], since.isoformat(), not data.get("start")) ==
                (old["key"], old["model"]["name"], old["since"], old["provisional"]),
                "编号、称呼或起算日期与原页不符，先核实")
    return since


def content(data, today, old=None):
    require(set(data) <= BASIC | set(PARTS), "输入含未识别字段，勿放入原始登记材料")
    model = {"name":data["name"], "field":data.get("field",""),
             "cover":data.get("cover"), "intro":data.get("intro")}
    if old:
        for k in ("field", "cover", "intro"):
            model[k] = data.get(k, old["model"][k])
    require(all(isinstance(model[k], str) and model[k].strip() for k in ("cover","intro"))
            and isinstance(model["field"], str), "请提供简短的封面标题 cover 和本人经历 intro")
    sources = dict(old["sources"]) if old else {}
    count = 0
    for part in PARTS:
        rows = data.get(part, [])
        require(isinstance(rows, list), f"{part} 应为数组")
        model[part] = list(old["model"][part]) if old else []
        for row in rows:
            fields = {"id","date","title","text","source"}
            if part == "moments":
                fields.add("ref")
            require(isinstance(row,dict) and fields <= row.keys() <= fields | {"label"}
                    and all(isinstance(x,str) and x.strip() for x in row.values()),
                    f"{part} 需要 id、date、title、text、source，高光另需 ref")
            rid = row["id"]
            require(re.fullmatch(r"[a-zA-Z][\w.-]{0,70}",rid,re.ASCII), "条目编号无效")
            stamp = row["date"]
            if part == "moments" and len(stamp) == 7:
                stamp += "-01"
            require(iso(stamp) <= today, "不能提前写入未来的成果")
            public = {k:v for k,v in row.items() if k != "source"}
            if rid in sources:
                require(public in model[part] and sources[rid] == row["source"],
                        "已有条目被改写或重用了编号，请核对原记录")
                continue
            sources[rid] = row["source"]
            model[part].append(public)
            count += 1
    require(model["goals"] or model["entries"], "缺少真实起点或本人愿望")
    require(count > 0, "没有新条目。完整核实无变化后使用 unchanged")
    require(not PRIVATE.search(json.dumps(model, ensure_ascii=False)), "正文疑似含有链接或私人资料，请核实后去除")
    page = render(model).encode("utf-8")
    return model, sources, page


def load_state(folder):
    state = read(folder / STATE)
    require(state.get("schema") == 1, "暂不支持此版本的档案")
    require(set(state["hashes"]) == {"index.html","calendar.csv"}, "本地校验记录缺失")
    for name, digest in state["hashes"].items():
        require(name in ("index.html","calendar.csv") and not (folder/name).is_symlink()
                and hashlib.sha256((folder/name).read_bytes()).hexdigest() == digest,
                "当前页面或排程已更改，请先核对文件和备份")
    return state


def save(folder, state, page=None):
    files = {"index.html":page}
    if "hashes" not in state:
        files["calendar.csv"] = calendar_file(state)
        state["hashes"] = {}
    for name, blob in files.items():
        if blob is not None:
            write(folder/name, blob)
            state["hashes"][name] = hashlib.sha256(blob).hexdigest()
    write(folder/STATE, encode(state))


def build(folder, data, today):
    since = verified(data)
    require(since <= today, "尚未到入学日")
    model, sources, page = content(data, today)
    state = {"schema":1, "key":data["key"], "since":str(since), "provisional":not data.get("start"),
             "completed":0, "checks":[], "model":model, "sources":sources, "last":str(today)}
    folder.mkdir(parents=True, exist_ok=True)
    with locked(folder):
        require(not any(f.name != ".nova-writing" for f in folder.iterdir()),
                "请用新的空目录。已有档案请先 check")
        save(folder, state, page)
    return status(state,today)


def update(folder, data, today):
    with locked(folder):
        state = load_state(folder)
        verified(data, state)
        due = status(state,today)["due"]
        require(due and iso(state["last"]) <= today, "尚未到期、已核查或日期早于上次处理")
        note = {"day":str(today),"months":due}
        if "unchanged" in data:
            require(set(data) <= {"key","name","start","first_seen","identity_verified","unchanged"}
                    and isinstance(data["unchanged"],str) and data["unchanged"].strip(),
                    "请说明实际查阅范围与无更新原因，不要同时传入新条目")
            note["unchanged"] = data["unchanged"]
            page = None
        else:
            model, sources, page = content(data,today,state)
            note["added"] = sorted(set(sources)-state["sources"].keys())
            state["model"], state["sources"] = model, sources
        state["checks"].append(note)
        state["completed"], state["last"] = max(due), str(today)
        save(folder, state, page)
    return {**status(state,today), "page_updated":page is not None}


def check(folder, today):
    if (folder/STATE).is_file():
        return status(load_state(folder),today)
    folders = sorted(f for f in folder.iterdir() if not f.is_symlink() and (f/STATE).is_file())
    require(folders, "未找到已建档的本地手记")
    return [status(load_state(f),today) for f in folders]


def demo_data():
    """Synthetic learning story. No real roster, platform account or personal information."""
    person = {"key":"sample-he", "name":"小禾老师", "start":"2025-01-31", "identity_verified":True}

    def note(key, day, title, text, ref=None):
        row = {"id":key, "date":day, "title":title, "text":text, "source":"虚构演示 · "+key}
        if ref:
            row["ref"] = ref
        return row

    yield {**person, "field":"小学写作 · 虚构示例", "cover":"想把写作课\n搬到窗边",
           "intro":"你在备课本上写下一个问题。要是先看十分钟麻雀，再打开作文本，会发生什么？",
           "goals":[note("wish","2025-01-31","等一句自己的话","“我想带一个小班，陪孩子看一整年的鸟。哪怕每次只写一句，也得是他自己看到的。”")],
           "entries":[note("window","2025-01-31","备课本上画着一扇窗","课间，孩子们会趴在窗台上看麻雀洗澡。可一坐回座位，他们写下的都是“春天来了，鸟语花香”。你在本子上画了一扇窗，想把课间那十分钟留在课堂里。")]}
    yield {**person, "cover":"第一次推开窗",
           "intro":"第一节观鸟课，你收到了九种不同的动词。你把那张写满铅笔字的纸贴在了窗边。",
           "entries":[note("plan","2025-02-07","没等到鸟怎么办？","第一次交流，你问，万一孩子在窗边等了十分钟，一只鸟也没来，剩下的课该怎么上？你记下了一条建议，先写下眼前有什么。"),
                      note("verbs","2025-02-21","黑板上的九个动词","雨刚停，麻雀在水洼边甩着翅膀。有人说它在抖，有人说它在拍。你一边听一边把词写上黑板。下课铃响的时候，九个动词挨成了一排。")],
           "moments":[note("first","2025-02-21","第一次推开窗","你给孩子们的第一道题很短。只看一只麻雀，写下它刚刚做了什么。\n\n那天没有发范文。你把黑板上的九个动词抄在一张纸上，走到窗边，把它贴在孩子抬眼就能看见的地方。","verbs")],
           "letters":[note("month","2025-02-28","第一个月，那张纸还在","小禾老师，你在课前担心麻雀会不会来，等它真的来了，你忙着记孩子的动词。\n\n备课本里画的那扇窗，今天已经可以推开了。")]}
    yield {**person, "entries":[note("empty","2025-04-18","那天，鸟真的没来","十分钟过去了，树枝还是空的。你没有换题，问大家看见了什么。一个孩子写，风把最长的那根树枝举起来，又放了下去。你把这句话记在二月那个问号的旁边。")],
           "letters":[note("spring","2025-04-30","三个月前的那个问号","二月你担心没有鸟就上不了课。四月这堂课，一只鸟也没来，大家却盯着树枝看了很久。\n\n那句“举起来，又放了下去”让你停笔。你曾经想等的，是这样一句只有靠窗坐下、看过那根树枝才写得出来的话。")]}
    yield {**person, "cover":"窗边有了\n固定的座位",
           "intro":"你把一次试讲变成了每周六的写作小班。第一堂课的九个动词，还贴在教室窗边。",
           "entries":[note("video","2025-05-16","镜头只拍那棵树","你发出的第一条教学视频，画面里只有树枝和一张空白的纸。你在画外读了二月那道题。当天有家长来问，家里的阳台能不能也这样练。"),
                      note("class","2025-06-28","周六上午的六把椅子","你确认第一期小班有六人报名。开课前，你把六把椅子从黑板前搬到窗下。靠墙那把椅子的脚有点晃，你用一张折起来的旧讲义垫住了。"),
                      note("later","2025-07-19","第二次看同一根树枝","大家翻出上个月的笔记，给同一根树枝添了一段新观察。你原来的备课计划写着换一个地方，这个周六，你把那一行轻轻划掉了。")],
           "moments":[note("chairs","2025-06-28","窗边有了\n固定的座位","你一直盼着有个可以慢慢观察的小班。开课那天，六把椅子终于并排摆在窗下。\n\n你记得开课前的最后一个动作，是把一张旧讲义折了又折，塞到晃动的椅脚下面。","class")],
           "letters":[note("summer","2025-07-31","半年后，再看那扇窗","小禾老师，一月的那张纸上，你只画了一扇窗。现在窗下有六把椅子。\n\n二月的课堂有麻雀，也有九个动词。四月没有一只鸟，你把孩子写树枝的句子记到了原先的问题旁边。到了五月，你把镜头架在窗前，只拍那棵树。有人问，阳台也可以吗？\n\n等到周六的小班开课，你又做了一次选择。你划掉了换地方的计划，让大家坐在同一把椅子上，再看一次同一根树枝。时间久一点，一棵树也能给出新题目。")]}
    yield {**person, "cover":"一扇窗，\n写成了一本书",
           "intro":"一年前，你想等孩子写下一句自己的话。今天，十二张折页摊开在窗台上，从第一场雨，一直写到了冬天。",
           "entries":[note("cloud","2025-09-13","一朵被圈起来的云","把春天和秋天的笔记叠在一起，孩子们发现自己写过同一块屋檐。有人用铅笔圈出屋檐旁边的云，说下一次还想看看它会在哪里。"),
                      note("fold","2025-11-22","从一叠散纸到一条长长的路","你把散页摊在地上，试着用线装订。孩子们更喜欢把它们一张张接起来。你们一起把纸折成了可以拉开的风琴页。"),
                      note("book","2026-01-24","十二张折页铺满窗台","你带来了二月那张写着九个动词的纸。孩子们从各自的观察笔记里选出句子，抄在十二张折页上，把那张纸贴成了扉页。阳光透过来，铅笔印在背面也看得见。")],
           "moments":[note("longbook","2026-01-24","一扇窗，\n写成了一本书","第一张纸上，只有九个动词。你留了它快一年，今天它成了这本小书的扉页。\n\n孩子们把折页拉开，麻雀、空树枝、屋檐和云在窗台上排成一行。书太长，两头都要有人帮忙按住。\n\n你站在中间，听他们挨个读自己选的句子。","book")],
           "goals":[note("next","2026-01-31","下一本，留一页给大人","“我想请家长也坐到窗边来，和孩子看同一只鸟，各写一句。”")],
           "letters":[note("year","2026-01-31","写给你，也写给那扇窗","小禾老师，\n\n还记得你画的那扇窗吗？当时你说，只要孩子能写下一句自己的话，哪怕每次只有一句，你也愿意陪他们看一整年的鸟。\n\n二月，麻雀在雨后的水洼边停了一小会儿。你忙着往黑板上写，最后记下了九个动词。那张抄满字的纸，后来一直贴在窗边。\n\n我尤其想替你记住四月。那天一只鸟也没来，恰好是你在开课前最担心的情形。你把原来的问题留给了孩子，等他们自己看。于是你收到了这么一句话，风把最长的那根树枝举起来，又放了下去。\n\n五月你把镜头对准那棵树。六月，你把六把椅子搬到窗下。夏天又去观察同一根树枝的时候，你把备课计划上那行“换一个地方”划掉了。直到秋天，有人翻到了春天那页，认出了同一块屋檐。\n\n十一月，你们围坐在地上，把散页连起来。到了这个冬天，十二张折页铺开，两头都要有人帮忙按住。最早那九个动词，成了书的第一页。\n\n一年前，你想等一句自己的话。如今窗台已经快放不下了。\n\n你说，下一本想请大人也坐到窗边，和孩子看同一只鸟，各写一句。我也很想知道，坐在同一扇窗前的两个人，会看见怎样不同的春天。")]}


def demo(folder):
    months = (0,1,3,6,12)
    dates = [date(2025,1,31)] + calendar_days(date(2025,1,31))
    previous = 0
    for n, data in zip(months, demo_data()):
        if n == 0:
            result = build(folder, data, dates[n])
        else:
            for i in range(previous+1,n):
                blank = {k:data[k] for k in ("key","name","start","identity_verified")}
                blank["unchanged"] = "离线模拟核查完成，本期没有新增故事。"
                update(folder, blank, dates[i])
            result = update(folder, data, dates[n])
        previous = n
        filename = {0:"day1",1:"month1",3:"quarter",6:"half-year",12:"year"}[n]
        write(folder/(filename+".json"), encode(data))
        if n != 12:
            write(folder/(filename+".html"), (folder/"index.html").read_bytes())
    return {**result, "demo":True, "page":"index.html"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    options = parser.add_subparsers(dest="action",required=True)
    for action in ("demo","build","check","update"):
        sub = options.add_parser(action)
        sub.add_argument("--out", required=True, type=Path, help="本人的独立手记目录")
        if action in ("build","update"):
            sub.add_argument("--input", required=True, type=Path, help="已核实的 JSON")
        if action != "demo":
            sub.add_argument("--on", default=datetime.now(timezone(timedelta(hours=8))).date().isoformat(),
                             help="核查日 YYYY-MM-DD，默认北京时间今天")
    args = parser.parse_args()
    try:
        if args.action == "demo":
            result = demo(args.out)
        elif args.action == "check":
            result = check(args.out, iso(args.on))
        else:
            task = build if args.action == "build" else update
            result = task(args.out, read(args.input), iso(args.on))
        print(json.dumps(result,ensure_ascii=False))
    except (KeyError,ValueError,TypeError,OSError) as exc:
        reason = str(exc) if isinstance(exc, ValueError) else type(exc).__name__
        parser.exit(1, f"未完成，请核对输入、输出目录和本地状态。{reason}\n")


if __name__ == "__main__":
    main()
