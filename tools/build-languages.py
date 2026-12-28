#!/usr/bin/env python3
"""Rebuild the Chinese (zh/) and Arabic (ar/) pages from the English ones.

Run from anywhere:  python3 tools/build-languages.py
Translations are in tools/zh.json and tools/ar.json. If an English sentence
has no translation, the script lists it and changes nothing.

In the JSON files, <1>...</1> marks the first link or bold part of a sentence,
<2>...</2> the second, and so on. They can move, but each must stay in.
"""
import hashlib
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://squirred.com/"
PAGES = ["", "about/", "services/", "faq/", "contact/", "privacy/", "form/student-feedback-form/"]
LANGS = {  # folder: (language code, direction, name in the menu, name in form emails)
    "en": ("en-GB", "ltr", "English", "English"),
    "zh": ("zh-Hans", "ltr", "中文", "Chinese"),
    "ar": ("ar", "rtl", "العربية", "Arabic"),
}
# Kept as they are in every language.
KEEP = {"Squirred House", "Instagram", "admin@squirred.com", "@squirredhouse", "Instagram: @squirredhouse",
        "WhatsApp", "WeChat", "DELTA", "Trinity CertTESOL", "PGCE", "20 Wenlock Road, London, England, N1 7GU"}
INLINE = r"a|b|strong|br"
TOKEN = re.compile(r"<!--.*?-->|<[^>]+>|[^<]+", re.S)


def folder(lang):
    return "" if lang == "en" else lang + "/"


def switcher(lang, page):
    up = "../" * (folder(lang) + page).count("/")
    items = []
    for code, (tag, direction, name, _) in LANGS.items():
        here = ' aria-current="true"' if code == lang else ""
        href = (up + folder(code) + page) or "./"
        items.append(f'<li><a href="{href}" lang="{tag}" hreflang="{tag}" dir="{direction}"{here}>{name}</a></li>')
    return f'<ul class="langs" aria-label="{{label}}">{"".join(items)}</ul>'


def alternates(page):
    links = [f'<link rel="alternate" hreflang="{tag}" href="{SITE}{folder(code)}{page}">'
             for code, (tag, *_) in LANGS.items()]
    links.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}{page}">')
    return "<!-- languages -->" + "".join(links) + "<!-- /languages -->"


def set_countries(text, lang):
    """Fill the country menu from countries.json. Answers are sent in English from every language."""
    countries = json.loads((ROOT / "tools" / "countries.json").read_text("utf-8"))[lang]
    options = "".join(f'<option value="{html.escape(value)}">{html.escape(name)}</option>' for value, name in countries)
    return re.sub(r"<!-- countries -->.*?<!-- /countries -->",
                  lambda _: f"<!-- countries -->{options}<!-- /countries -->", text, flags=re.S)


def refresh_assets(text):
    """Mark the CSS and JS links with their contents, so browsers never mix new pages with old styles."""
    def link(match):
        mark = hashlib.sha256((ROOT / "assets" / match[1]).read_bytes()).hexdigest()[:8]
        return f"assets/{match[1]}?v={mark}"
    return re.sub(r"assets/(site\.(?:css|js))(?:\?v=\w+)?", link, text)


def set_language_links(text, lang, page, label):
    text = re.sub(r'<ul class="langs".*?</ul>', lambda _: switcher(lang, page).replace("{label}", label), text, flags=re.S)
    return re.sub(r"<!-- languages -->.*?<!-- /languages -->", lambda _: alternates(page), text, flags=re.S)


class Translator:
    def __init__(self, lang):
        data = json.loads((ROOT / "tools" / f"{lang}.json").read_text("utf-8"))
        self.courses, self.text = data["courses"], data["text"]
        self.lang, self.missing, self.used = lang, set(), set()

    def plain(self, english):
        """Translate text that can't hold tags: attributes, titles and menu options."""
        key = html.unescape(english)
        if key in KEEP:
            return english
        if key in self.courses:
            return f"{english} – {self.courses[key]}"
        if key not in self.text:
            self.missing.add(key)
            return english
        self.used.add(key)
        return html.escape(self.text[key])

    def title(self, english):
        return f'<bdi lang="en">{english}</bdi> <small class="tr">{self.courses[english]}</small>'

    def unit(self, tokens, in_option):
        """Translate one run of text with its links and bold parts."""
        # Set aside tags whose other half is outside this run, or that wrap all of it.
        before, after = [], []
        while tokens:
            stack, pairs = [], {}
            for i, t in enumerate(tokens):
                if t.startswith("</"):
                    if stack:
                        pairs[stack.pop()] = i
                    else:
                        pairs[i] = None
                elif t.startswith("<") and not t.startswith("<br"):
                    stack.append(i)
            for i in stack:
                pairs[i] = None
            last = len(tokens) - 1
            if not tokens[0].strip() or (0 in pairs and pairs[0] in (None, last)):
                before.append(tokens.pop(0))
            elif not tokens[-1].strip() or (last in pairs and pairs[last] is None):
                after.insert(0, tokens.pop())
            else:
                break
        if not tokens:
            return "".join(before + after)
        first, final = tokens[0], tokens[-1]
        lead = first[:len(first) - len(first.lstrip())]
        trail = final[len(final.rstrip()):]
        tags, stack, key = {}, [], ""
        for t in tokens:
            if t.startswith("</"):
                key += f"</{stack.pop()}>"
            elif t.startswith("<"):
                n = len(tags) + 1
                tags[n] = t
                key += f"<{n}>"
                if not t.startswith("<br"):
                    stack.append(n)
            else:
                key += html.unescape(t)
        key = key.strip()
        if key in KEEP:
            out = f'<bdi dir="ltr">{key}</bdi>' if self.lang == "ar" else "".join(tokens).strip()
        elif key in self.courses:
            out = f"{key} – {self.courses[key]}" if in_option else self.title(key)
        elif key not in self.text:
            self.missing.add(key)
            out = key
        else:
            self.used.add(key)
            out = self.text[key]
            marks = re.findall(r"<(\d+)>", out)
            if sorted(marks) != sorted(map(str, tags)):
                sys.exit(f"{self.lang}.json: the <1> marks don't match in: {key}")
            out = re.sub(r"\[\[(.+?)\]\]", lambda m: self.title(m[1]), out)
            out = out.replace("&", "&amp;")
            out = re.sub(r"<(\d+)>", lambda m: tags[int(m[1])], out)
            out = re.sub(r"</(\d+)>", lambda m: "</" + re.match(r"<(\w+)", tags[int(m[1])])[1] + ">", out)
        return "".join(before) + lead + out + trail + "".join(after)

    def attributes(self, tag):
        if re.match(r"<(meta|html|link)\b", tag):
            if re.search(r'(name="description"|property="og:(title|description)")', tag):
                tag = re.sub(r'content="([^"]*)"', lambda m: f'content="{self.plain(m[1])}"', tag)
            return tag
        return re.sub(r'\b(alt|aria-label)="([^"]+)"', lambda m: f'{m[1]}="{self.plain(m[2])}"', tag)

    def page(self, text, page):
        tag, direction, _, name = LANGS[self.lang]
        out, run, option = [], [], False

        def flush():
            if any(t.strip() and not t.startswith("<") for t in run):
                out.append(self.unit(run[:], option))
            else:
                out.extend(run)
            run.clear()

        # The language menu, head links and countries are rebuilt afterwards, so hide them here.
        text = re.sub(r"<!-- countries -->.*?<!-- /countries -->", "<!-- countries --><!-- /countries -->", text, flags=re.S)
        text = re.sub(r'<ul class="langs".*?</ul>', '<ul class="langs"></ul>', text, flags=re.S)
        text = re.sub(r"<option>([^<]+)</option>", r'<option value="\1">\1</option>', text)
        for token in TOKEN.findall(text):
            if not token.startswith("<") or re.match(rf"</?({INLINE})\b", token):
                run.append(token)
                continue
            flush()
            option = token.startswith("<option")
            out.append(self.attributes(token))
        flush()
        text = "".join(out)

        text = text.replace('<html lang="en-GB">', f'<html lang="{tag}" dir="{direction}">')
        text = re.sub(r'(href|src)="((?:\.\./)*)assets/', r'\1="../\2assets/', text)
        text = text.replace(f'rel="canonical" href="{SITE}', f'rel="canonical" href="{SITE}{self.lang}/')
        text = re.sub(r'(name="_subject" value="[^"]*)"', rf'\1 ({name} page)"', text)
        return set_countries(set_language_links(text, self.lang, page, self.plain("Language")), self.lang)


def main():
    files, failed = {}, False
    for page in PAGES:
        path = ROOT / page / "index.html"
        files[path] = refresh_assets(set_countries(set_language_links(path.read_text("utf-8"), "en", page, "Language"), "en"))
    english = {page: files[ROOT / page / "index.html"] for page in PAGES}
    for lang in ("zh", "ar"):
        translator = Translator(lang)
        for page, text in english.items():
            files[ROOT / lang / page / "index.html"] = translator.page(text, page)
        for key in sorted(translator.missing):
            failed = True
            print(f"{lang}.json needs: {json.dumps(key, ensure_ascii=False)}")
        for key in sorted(set(translator.text) - translator.used):
            print(f"{lang}.json no longer uses: {json.dumps(key, ensure_ascii=False)}")
    if failed:
        sys.exit("Nothing was changed. Add the missing translations and run this again.")
    urls = "\n".join(f"  <url><loc>{SITE}{folder(lang)}{page}</loc></url>"
                     for lang in LANGS for page in PAGES if not page.startswith("form/"))
    files[ROOT / "sitemap.xml"] = ('<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n')
    for path, text in files.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, "utf-8")
    print(f"Wrote {len(files)} files.")


main()
