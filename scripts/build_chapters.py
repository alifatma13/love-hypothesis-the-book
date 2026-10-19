"""Build app-ready chapter files from the translation output.

Reads   <src>/korean_book/*.json, <src>/english book/*.json, <src>/reader_data/message_tags.json
Writes  public/chapters/index.json, public/chapters/NN.json, public/img/*.webp

Fails loudly if a Korean chapter and its English original don't line up, because
bookmarks, highlights and resume positions are stored against paragraph ids.

Usage:  python scripts/build_chapters.py [path-to-LoveHypothesis-folder]
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "OneDrive/Desktop/LoveHypothesis"
OUT = ROOT / "public/chapters"
IMG_OUT = ROOT / "public/img"
PINS = SRC / "love_hypothesis_visual_research/pinterest/love_hypothesis"
STILLS = SRC / "reader/assets/stills"

# One polaroid per chapter opener, chosen by eye to fit each hypothesis.
# Chapters 17-18 deliberately avoid couple imagery (design plan §7.3).
PIN = lambda p: PINS / p  # noqa: E731
STILL = lambda p: STILLS / p  # noqa: E731
IMAGES = {
    "cover-hero": (PIN("the-love-hypothesis-fanart/9ab77b1872f3.jpg"), "Juliana Arte"),
    "cover-kiss": (STILL("the_kiss_hallway.jpg"), "Prime Video"),
    "cover-coffee": (PIN("love-hypothesis-art-shop-on-pinterest/1d64a28add6b.jpg"), "Pinterest"),
    "cover-cheek": (PIN("the-love-hypothesis-fanart/4cb36fe1f51c.jpg"), "AndreaVFloresD"),
    "report": (PIN("the-love-hypothesis-fanart/6a75e5db26d0.jpg"), "Pinterest"),
    "00": (PIN("olive-smith-aesthetic/4ceb8f1b0404.jpg"), "Pinterest"),
    "01": (STILL("the_kiss_hallway.jpg"), "Prime Video"),
    "02": (STILL("olive_lab_mouse.jpg"), "Prime Video"),
    "03": (PIN("adam-carlsen-fan-art/417761cb29a4.jpg"), "Pinterest"),
    "04": (STILL("campus_bench.jpg"), "Prime Video"),
    "04-coffee": (PIN("love-hypothesis-art-shop-on-pinterest/1d64a28add6b.jpg"), "Pinterest"),
    "05": (PIN("the-love-hypothesis-aesthetic/9509e22fa610.jpg"), "Pinterest"),
    "06": (PIN("the-love-hypothesis-fanart/21b08243b6eb.jpg"), "Pinterest"),
    "07": (PIN("the-love-hypothesis-fanart/4988c20aab0d.jpg"), "Pinterest"),
    "08": (PIN("olive-smith-aesthetic/1dcbd486f368.jpg"), "Pinterest"),
    "09": (PIN("olive-the-love-hypothesis/445cb2a0ab9e.jpg"), "Pinterest"),
    "10": (PIN("the-love-hypothesis-aesthetic/0eb33cdb7e57.jpg"), "Pinterest"),
    "11": (PIN("olive-smith-aesthetic/2ed2b45c12a5.jpg"), "Pinterest"),
    "12": (PIN("the-love-hypothesis-aesthetic/8796db900cce.jpg"), "Pinterest"),
    "13": (PIN("the-love-hypothesis-fanart/c36cf6fed20a.jpg"), "Pinterest"),
    "14": (PIN("the-love-hypothesis-fanart/4496d33d36b5.jpg"), "Pinterest"),
    "15": (STILL("adam_dinner.jpg"), "Prime Video"),
    "15-park": (STILL("park_night_carry.jpg"), "Prime Video"),
    "16": (PIN("the-love-hypothesis-fanart/c60ce06a839a.jpg"), "Pinterest"),
    "17": (PIN("olive-smith-aesthetic/e71f59a27ee1.jpg"), "Pinterest"),
    "18": (PIN("love-hypothesis-art-shop-on-pinterest/ecde4fde8a99.jpg"), "Pinterest"),
    "19": (STILL("friends_porch.jpg"), "Prime Video"),
    "20": (PIN("the-love-hypothesis-aesthetic/6c8b1c3db532.jpg"), "Pinterest"),
    "21": (PIN("the-love-hypothesis-aesthetic/a802f4bc021d.jpg"), "Pinterest"),
    "22": (PIN("the-love-hypothesis-fanart/c7a3eaa61b6a.jpg"), "Pinterest"),
    "23": (PIN("the-love-hypothesis-fanart/e94df5303481.jpg"), "Pinterest"),
}

# Optional crops (left, top, right, bottom as fractions), e.g. to cut a shop logo off the edge.
CROPS = {
    "12": (0, 0.065, 1, 1),  # "Signature Espresso" strip and logo corner along the top
}

# Handwritten polaroid captions (Nanum Pen Script on screen).
CAPTIONS = {
    "00": "면접 날의 복도.",
    "01": "그 키스.",
    "02": "오늘의 실험 파트너.",
    "03": "가짜 연애, 계약 성립.",
    "04": "공통점 0%… 아마도.",
    "05": "머리가 하얘지는 중.",
    "06": "의자보다 편안함 (검증 중)",
    "07": "문자 전쟁 개시.",
    "08": "금요일 밤, 보고서 마감 중.",
    "09": "자전거 도로 없음.",
    "10": "독감 주사 맞은 날.",
    "11": "거짓말 × 743.",
    "12": "펌킨 스파이스의 계절.",
    "13": "침대는 하나뿐.",
    "14": "학회 첫날 밤.",
    "15": "그 특유의 미소.",
    "16": "오. 오.",
    "17": "다시, 실험실.",
    "18": "수소 결합보다 약한 것.",
    "19": "친구들의 반응.",
    "20": "Women in STEM.",
    "21": "렌즈는 소중하니까.",
    "22": "이번에는, 진실.",
    "23": "결론.",
}

# Extra images placed after a given paragraph index (index in the source file).
INLINE = {
    "04": [{"after": 3, "key": "04-coffee", "caption": "수요일 오전 10시, 커피.", "style": "polaroid"}],
    "15": [{"after": 86, "key": "15-park", "caption": "학회의 밤.", "style": "cinema"}],
}

KIND = {0: "prologue", 23: "epilogue", 24: "note"}
LABEL_EN = {0: "Prologue", 23: "Epilogue", 24: "Author's Note"}
HEADER_RE = re.compile(r"^(FROM|TO|CC|BCC|SUBJECT):\s*(.*)$", re.I)
KO_CHARS_PER_MIN = 700


def fail(msg):
    sys.exit(f"build_chapters: {msg}")


def export_image(key, max_w=900):
    path, credit = IMAGES[key]
    if not path.exists():
        fail(f"image for {key} not found: {path}")
    im = Image.open(path).convert("RGB")
    if key in CROPS:
        l, tp, r, b = CROPS[key]
        im = im.crop((round(l * im.width), round(tp * im.height), round(r * im.width), round(b * im.height)))
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    name = f"{key}.webp"
    im.save(IMG_OUT / name, "WEBP", quality=80, method=6)
    return {"src": f"img/{name}", "w": im.width, "h": im.height, "credit": credit}


def strip_hyp(h, prefix):
    if not h:
        return None
    return h[len(prefix):].strip() if h.startswith(prefix) else h.strip()


def build_blocks(slug, ko, en, tags):
    emails = {e["start"]: e for e in tags.get("emails", [])}
    texts = {t["i"]: t for t in tags.get("texts", [])}
    inline = {i["after"]: i for i in INLINE.get(slug, [])}
    blocks, i, n = [], 0, len(ko)
    while i < n:
        pid = f"p{i:03d}"
        if i in emails:
            e = emails[i]
            body, ids = [], []
            for j in range(e["start"], e["end"] + 1):
                ids.append(f"p{j:03d}")
                line = ko[j].strip()
                if j == e["start"] and line == e.get("time", "").strip():
                    continue
                if HEADER_RE.match(line):
                    continue
                body.append(line)
            blocks.append({"type": "email", "id": pid, "ids": ids, "time": e.get("time"),
                           "headers": e["headers"], "body": body})
            i = e["end"] + 1
            continue
        if i in texts:
            msgs = []
            while i in texts:
                t = texts[i]
                text = ko[i].strip()
                prefix = f"{t['sender']}:"
                body = text[len(prefix):].strip() if text.startswith(prefix) else t["body"]
                msgs.append({"id": f"p{i:03d}", "sender": t["sender"], "me": t["me"], "body": body})
                i += 1
            blocks.append({"type": "sms", "id": msgs[0]["id"], "messages": msgs})
            continue
        if not ko[i].strip():
            fail(f"{slug}: empty paragraph {i}")
        blocks.append({"type": "prose", "id": pid, "text": ko[i].strip(), "en": en[i].strip()})
        if i in inline:
            spec = inline[i]
            blocks.append({"type": "image", "id": f"img-{spec['key']}", "style": spec["style"],
                           "caption": spec["caption"], **export_image(spec["key"], 1200 if spec["style"] == "cinema" else 900)})
        i += 1
    return blocks


def main():
    ko_dir, en_dir = SRC / "korean_book", SRC / "english book"
    tags = json.loads((SRC / "reader_data/message_tags.json").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    IMG_OUT.mkdir(parents=True, exist_ok=True)

    index = []
    for f in sorted(ko_dir.glob("[0-9][0-9]_*.json")):
        ko = json.loads(f.read_text(encoding="utf-8"))
        en = json.loads((en_dir / f.name).read_text(encoding="utf-8"))
        order = ko["order"]
        slug = f"{order:02d}"
        kp, ep = ko["paragraphs"], en["paragraphs"]
        if len(kp) != len(ep):
            fail(f"{f.name}: {len(kp)} Korean paragraphs vs {len(ep)} English")
        kind = KIND.get(order, "chapter")
        if kind == "chapter" and not ko.get("hypothesis"):
            fail(f"{f.name}: chapter has no hypothesis")

        blocks = build_blocks(slug, kp, ep, tags.get(f.name, {}))
        chars = sum(len(p) for p in kp)
        meta = {
            "slug": slug,
            "order": order,
            "kind": kind,
            "title": ko["title"],
            "titleEn": LABEL_EN.get(order, f"Chapter {order}"),
            "hypothesis": strip_hyp(ko.get("hypothesis"), "가설:"),
            "hypothesisEn": strip_hyp(en.get("hypothesis"), "HYPOTHESIS:"),
            "paragraphs": len(kp),
            "chars": chars,
            "minutes": max(1, round(chars / KO_CHARS_PER_MIN)),
            "image": ({**export_image(slug), "caption": CAPTIONS[slug]} if slug in CAPTIONS else None),
        }
        (OUT / f"{slug}.json").write_text(
            json.dumps({**meta, "blocks": blocks}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        index.append(meta)
        print(f"  {slug} {ko['title']:<6} {len(blocks):>4} blocks  {meta['minutes']:>3} min")

    covers = {k: export_image(k, 900) for k in ("cover-hero", "cover-kiss", "cover-coffee", "cover-cheek", "report")}
    (OUT / "index.json").write_text(json.dumps({
        "title": "러브 하이포시스", "titleEn": "The Love Hypothesis", "author": "Ali Hazelwood",
        "authorKo": "알리 헤이즐우드", "covers": covers, "sections": index,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {len(index)} sections to {OUT}")


if __name__ == "__main__":
    main()
