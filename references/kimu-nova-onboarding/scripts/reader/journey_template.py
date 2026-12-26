"""Render one student’s approved, public-facing text into an offline Nova keepsake.

The caller chooses the cover and introduction, and supplies stable IDs, ISO dates
and any verified links from moments to entries. No storage or publication here.
"""
from base64 import b64encode
from datetime import date
from hashlib import sha256
from html import escape
from pathlib import Path
import re
from urllib.parse import quote

if __package__:
    from .scape import art
else:
    from scape import art


_BASE = Path(__file__).resolve().parent
_PALETTE = ("#254b47", "#577871", "#f3eee4", "#f4c999", "#ffeed3",
            "#c9b8a1", "#93a99b", "#53807a", "#24534e")
_STAR = ('<svg width="29" height="29" viewBox="0 0 34 34" aria-hidden="true">'
         '<path d="M14 3Q15 17 28 18Q15 19 14 33Q13 19 0 18Q13 17 14 3" fill="currentColor"/>'
         '<path d="M27 0Q27 6 34 7Q27 8 27 14Q26 8 20 7Q26 6 27 0" fill="#bf6837"/></svg>')
_STYLE = """
:root{--ink:#254b47;--mid:#577871;--mist:#f3eee4}
body{overflow-wrap:anywhere}
.frame{max-width:990px}
.hero .by,.hero .actions{display:flex;flex-wrap:wrap}
.hero .cover>h1{max-width:54%;white-space:pre-line}
.hero .cover>p{max-width:50%;white-space:pre-line}
.logo{white-space:nowrap}
.era{display:flex;align-items:center;gap:9px;margin:16px 0 0;
     font-weight:bold;color:#954924;font-size:14px;letter-spacing:.14em}
.hero .cover>h1{margin-top:6px}
.moment{min-width:0;align-items:flex-start;gap:10px;color:var(--ink)}
.momentText{min-width:0;overflow-wrap:anywhere}
.momentText>span,.entry p,.promise p,.read p{white-space:pre-line}
.momentText .readlink{font-size:14px;color:var(--tone);margin-top:12px;opacity:1}
.momentText .excerpt,.letterCard .excerpt{display:-webkit-box;-webkit-box-orient:vertical;
 -webkit-line-clamp:3;overflow:hidden}
.moments{grid-template-columns:repeat(auto-fit,minmax(min(100%,295px),1fr))}
#journal,#letters,#keepsake{max-width:805px;margin:34px auto}
#journal h2,#letters h2{color:var(--ink);margin:0 0 19px}
.entry .copy{padding-top:17px}
.entry h3{color:var(--ink);margin:0 0 9px}
.day .date{white-space:nowrap}
.read{border:1px solid var(--line);border-radius:18px;background:#fffdfa;
      margin:0 0 18px;border-top:3px solid #bc8860}
.read h3{font:700 23px/1.55 var(--serif);color:var(--ink);margin:7px 0 14px}
.read p:last-child{margin:0}.read time{color:#86502f;font-size:14px}
.wishes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr))}
.wishes article{padding:24px 26px;box-shadow:0 0 0 1px #eee5d7;min-width:0}
.wishes article:last-child{background:var(--mist)}
.wishes h3{font:700 21px/1.55 var(--serif);color:var(--ink);margin:7px 0 9px}
.wishes small{color:#875333}.wishes p{font-size:16px;white-space:pre-line;color:#424f4b}
.wishes article:nth-last-child(1):nth-child(odd){grid-column:1/-1}
footer{display:flex;justify-content:space-between;align-items:center;gap:14px}
footer a{min-height:44px}
:target.entry,:target.moment{outline:2px solid #b87845;outline-offset:2px}
@media screen{
 #journal-scroll{height:100vh;height:100dvh;overflow:auto;scroll-padding-top:88px;
                 -webkit-overflow-scrolling:touch}
}
@media(max-width:630px){
 .hero .cover>h1,.hero .cover>p{max-width:none}
 .hero .cover{padding-bottom:145px}
 .hero .art{height:163px;width:100%}
 .hero .mist{background:linear-gradient(to top,transparent 80px,var(--mist) 159px)}
 .era{margin-top:12px;font-size:13px}.actions a,.primary{min-height:40px}
 #journal,#letters,#keepsake{margin:24px auto}
 .wishes article{padding:20px}.read h3,.wishes h3{font-size:20px}
 .wishes p{font-size:15.5px}
 #journal-scroll{scroll-padding-top:73px}
 .hero .actions{gap:9px 17px}
}
.entry summary{display:flex;justify-content:space-between;align-items:center;gap:14px}
.entry .copy{padding-top:0}.entry h3{margin:0}.entry .chev{font:20px Arial}
.entry[open] summary{padding-bottom:14px}
.sequence{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:13px}
#journal .sequence h2{margin:0 auto 0 0}
.sequence .expand{position:static}.sequence button{padding:0 3px}
.actions a:not(.solid),.momentText .readlink,.letterCard .readlink,dialog .jump,footer a{text-decoration:underline;text-underline-offset:.28em}
.hero .cover>p,.copy>p,.momentText>span,.story .read p,.wishes p{font-size:16px}
.story .turn button{font-weight:700}
@media(max-width:355px){.bar .logo span{font-size:12px}.bar .logo svg{width:18px}.bar .logo b{font-size:16px}.bar .primary{font-size:12px}.sequence{gap:5px}}
.sequence button{font-size:14px;color:var(--ink);min-height:42px}
.sequence button:hover,.letterCard:hover b{text-decoration:underline}
html:not(.enhanced) .sequence button{display:none}
html:not(.dialogs) .letterCard .excerpt{display:block}
.letterCard{display:block;color:var(--fg);padding:19px 22px}
.letterCard b{display:block;font:700 21px/1.55 var(--serif);margin:6px 0;color:var(--ink)}
.letterCard .excerpt{white-space:pre-line}.letterCard small{color:#86502f}
.letterCard .readlink{font-size:14px;margin-top:10px;color:var(--ink);display:none}
.dialogs .letterCard .readlink{display:block}
dialog:not([open]){display:none}dialog{overflow-y:auto;overscroll-behavior:contain;
 -webkit-overflow-scrolling:touch;touch-action:pan-y pinch-zoom;max-height:88vh;max-height:88dvh}
dialog .dialogbar{z-index:1;gap:6px}
dialog .dialogbar button{min-height:42px;min-width:42px;justify-content:center;font-size:24px}
dialog .read{border:0;border-radius:0;margin:0;background:transparent}
dialog .turn{position:sticky;bottom:0;background:var(--off);padding:3px 6%}
dialog .turn button{min-height:48px}
dialog .jump{display:block;min-height:44px;line-height:1.7;padding:6px 0}
dialog .storyStamp{display:flex;align-items:center;gap:10px}
.reading #journal-scroll{overflow:hidden}
@media(max-width:450px){
 .sequence{gap:12px}.sequence button{font-size:13px}
 .letterCard{padding:16px 18px}.letterCard b{font-size:18px}
 .story .dialogbar small{font-size:13px}
}
@media print{.readlink,footer a,dialog,.dialogs .letterCard .readlink{display:none!important}
 .momentText .excerpt,.letterCard .excerpt{display:block}
 .entry,.wishes article{break-inside:avoid}}
"""


def _anchor(value):
    """Keep ordinary author IDs verbatim. Escape other IDs and avoid layout/SVG collisions."""
    if not isinstance(value, str) or not value.strip():
        raise ValueError("每篇手记都需要固定的 id")
    if re.fullmatch(r"[\w.-]+", value) and not re.fullmatch(
        r"top|journal|journal-scroll|highlights|letters|keepsake|paper|warm|sky|n\d+|safe-.*", value
    ):
        return value
    return "safe-" + value.encode("utf-8").hex()


def _link(row):
    return "#" + quote(_anchor(row["id"]))


def _date(row):
    if row.get("label"):
        return escape(row["label"])
    if len(row["date"]) == 7:
        return escape(row["date"].replace("-", " 年 ")+" 月")
    d = date.fromisoformat(row["date"])
    return f'<time datetime="{d.isoformat()}">{d.year} 年 {d.month} 月 {d.day} 日</time>'


def _moment(row, n):
    return f'''<a id="{_anchor(row['id'])}" class="moment m{n % 3}"
 data-story="{n}" aria-haspopup="dialog" href="#{quote(_anchor(row['ref']))}">{_STAR}
 <span class="momentText"><small>{_date(row)}</small><b>{escape(row['title'])}</b>
 <span class="excerpt">{escape(row['text'])}</span><span class="readlink">重温这一刻</span></span></a>'''


def _entry(row, single):
    stamp = row["date"]
    short = stamp[5:7] + (" 月" if len(stamp) == 7 else f"<i>/</i>{stamp[8:10]}")
    label = f'<div class="origin">{_date(row)}</div>' if row.get("label") else ""
    return f'''<div class="day" data-date="{escape(stamp)}"><time class="date" datetime="{escape(stamp)}">
 <span>{short}</span><small>{stamp[:4]}</small></time>
 <div class="cluster"><details class="entry" id="{_anchor(row['id'])}"{' open' if single else ''}>
 <summary><h3>{escape(row['title'])}</h3><span class="chev" aria-hidden="true">⌄</span></summary>
 <div class="copy">{label}<p>{escape(row['text'])}</p></div></details></div></div>'''


def _letter(row, n):
    return f'''<a class="letterCard read" id="{_anchor(row['id'])}" href="{_link(row)}"
 data-letter="{n}" aria-haspopup="dialog"><small>{_date(row)}</small>
 <b>{escape(row['title'])}</b><span class="excerpt">{escape(row['text'])}</span>
 <span class="readlink">展开这封信</span></a>'''


def _reader(row, n, total, source=None):
    story = source is not None
    kind, name = ("story", "高光时刻") if story else ("letter", "写给你的回望")
    progress = f"<small>{n+1:02} / {total:02}</small>" if total > 1 else ""
    related = turns = ""
    if story:
        related = f'''<div class="related"><small>回到那一天</small>
 <a class="jump" href="{_link(source)}">{_date(source)} · {escape(source['title'])}</a></div>'''
        if total > 1:
            turns = f'''<div class="turn">
 <button data-story="{(n-1)%total}">上一刻</button>
 <button data-story="{(n+1)%total}">下一刻</button></div>'''
    paragraphs = "".join(f"<p>{escape(p)}</p>" for p in row["text"].split("\n\n") if p.strip())
    return f'''<dialog class="{kind}" data-index="{n}" aria-label="{name} · {escape(row['title'])}">
 <div class="dialogbar"><span>{name}</span>{progress}<button data-close aria-label="关闭">×</button></div>
 <div class="read"><div class="storyStamp">{_STAR}{_date(row)}</div>
 <h2>{escape(row['title'])}</h2>{paragraphs}{related}</div>{turns}</dialog>'''


def _wish(row, index):
    label = "最初的心愿" if index == 0 else "后来的心愿"
    return f'''<article id="{_anchor(row['id'])}"><small>{label} · {_date(row)}</small>
 <h3>{escape(row['title'])}</h3><p>{escape(row['text'])}</p></article>'''


def render(model: dict) -> str:
    """Build a deterministic HTML document. All input is text, never markup."""
    def ordered(key):
        return sorted(model.get(key, []), key=lambda row: date.fromisoformat(row["date"]+"-01" if len(row["date"])==7 else row["date"]))

    moments, entries, letters, goals = map(ordered, ("moments", "entries", "letters", "goals"))
    ids = [_anchor(row["id"]) for row in moments + entries + letters + goals]
    if len(ids) != len(set(ids)):
        raise ValueError("手记中存在重复的 id")
    records = {row["id"]: row for row in entries}
    if any(row.get("ref") not in records for row in moments):
        raise ValueError("高光时刻需要关联一条真实历程")

    name = escape(model["name"])
    field = escape(model.get("field", ""))
    byline = f"<b>{name}</b>" + (f"<i></i><span>{field}</span>" if field else "")
    era = "高光时刻" if moments else "我的起点"
    cover = escape(model.get("cover") or (moments[-1]["title"] if moments else
                   goals[0]["title"] if goals else entries[0]["title"] if entries else name))
    intro = escape(model.get("intro", ""))
    nav = ""
    if letters:
        nav = f'<a class="primary" href="{_link(letters[-1])}" data-letter="{len(letters)-1}" aria-haspopup="dialog">读回望</a>'
    actions, chapters, readers = [], [], []
    if moments:
        selected = next((n for n, row in enumerate(moments) if escape(row["title"]) == cover), len(moments)-1)
        actions.append(f'<a class="solid" href="#highlights" data-story="{selected}" aria-haspopup="dialog">重温高光</a>')
        actions.append('<a href="#highlights">高光时刻</a>')
        cards = "".join(_moment(row, n) for n, row in enumerate(moments))
        chapters.append(f'<section id="highlights"><div class="heading"><h2>{_STAR}高光时刻</h2>'
                        f'<a href="#journal">完整历程</a></div><div class="moments">{cards}</div></section>')
        readers.extend(_reader(row, n, len(moments), records[row["ref"]]) for n, row in enumerate(moments))
    if entries:
        if not moments:
            actions.append('<a href="#journal">翻看历程</a>')
        controls = ""
        if len(entries) > 1:
            sort_id = '' if 'sort' in ids else ' id="sort"'
            expand_id = '' if 'expand' in ids else ' id="expand"'
            controls = f'''<button{sort_id} data-sort data-order="early"><span>最早在前</span></button>
 <button{expand_id} data-expand class="expand">全部展开</button>'''
        history = "".join(_entry(row, len(entries) == 1) for row in entries)
        chapters.append(f'<section id="journal"><div class="sequence"><h2>我的历程</h2>{controls}</div>'
                        f'<div class="days">{history}</div></section>')
    if letters:
        chapters.append('<section id="letters"><h2>写给你的回望</h2>'
                        + "".join(_letter(row, n) for n, row in enumerate(letters)) + '</section>')
        readers.extend(_reader(row, n, len(letters)) for n, row in enumerate(letters))
    if goals:
        if not moments:
            actions.insert(0, '<a class="solid" href="#keepsake">读我的心愿</a>')
        wishes = "".join(_wish(row, n) for n, row in enumerate(goals))
        chapters.append(f'<section id="keepsake" aria-label="我的心愿"><div class="wishes">{wishes}</div></section>')
    buttons = '<div class="actions">' + "".join(actions) + '</div>' if actions else ""
    styles = "".join((_BASE / f).read_text(encoding="utf-8-sig") for f in ("page.css", "highlights.css"))
    script = (_BASE / "journey_reader.js").read_text(encoding="utf-8-sig")
    digest = b64encode(sha256(script.encode("utf-8")).digest()).decode("ascii")
    return f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="use-iframe" content="true"><meta name="html-box-height-mode" content="viewport">
<meta name="description" content="Nova 成长手记 · {era}">
<meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-{digest}'; img-src data:; base-uri 'none'; form-action 'none'">
<title>{name} · Nova 成长手记</title><style>{styles}{_STYLE}</style></head>
<body><div id="journal-scroll"><header><div class="bar frame">
<a class="logo" href="#top">{_STAR}<b>NOVA</b><span>成长手记</span></a>{nav}</div></header>
<main class="frame" id="top"><div class="hero">{art({"color": _PALETTE})}
<div class="mist"></div><div class="cover"><div class="by">{byline}</div>
<div class="era">{era}</div><h1>{cover}</h1><p>{intro}</p>{buttons}</div></div>
{''.join(chapters)}
<footer><span>Nova　·　{name}的成长手记</span><a href="#top">回到开头</a></footer>
</main></div>{''.join(readers)}<script>{script}</script></body></html>'''
