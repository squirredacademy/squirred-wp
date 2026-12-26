#!/usr/bin/env python3
"""Copy the latest Instagram posts into assets/instagram/ for the home page.

.github/workflows/instagram.yml runs this once a day. The posts come from a free
Behold (https://behold.so) JSON feed. Pictures are saved here, so visitors' browsers
never contact Behold or Instagram. If anything fails, the current posts stay.
"""
import json
import re
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

FEED_ID = "13Wwdib9RKch9CwZMqZg"  # The last part of the feed address: https://feeds.behold.so/FEED_ID

FOLDER = Path(__file__).resolve().parent.parent / "assets" / "instagram"


def get(url, limit):
    host = urlparse(url).hostname or ""
    if not url.startswith("https://") or not f".{host}".endswith((".behold.so", ".behold.pictures")):
        sys.exit(f"Unexpected address: {url}")
    request = urllib.request.Request(url, headers={"User-Agent": "website-feed-updater"})
    with urllib.request.urlopen(request, timeout=30) as reply:
        body = reply.read(limit + 1)
    if len(body) > limit:
        sys.exit(f"File too large: {url}")
    return body


def main():
    if not FEED_ID:
        print("No feed is connected yet: set FEED_ID.")
        return
    feed = json.loads(get(f"https://feeds.behold.so/{FEED_ID}", 2_000_000))
    posts, pictures = [], {}
    for post in feed["posts"]:
        size = post["sizes"]["medium"]
        number = re.sub(r"\D", "", post["id"])
        if not post["permalink"].startswith("https://www.instagram.com/"):
            sys.exit(f"Unexpected post link: {post['permalink']}")
        saved = next(FOLDER.glob(number + ".*"), None)
        body = saved.read_bytes() if saved else get(size["mediaUrl"], 3_000_000)
        if body[:4] == b"RIFF" and body[8:12] == b"WEBP":
            name = number + ".webp"
        elif body[:3] == b"\xff\xd8\xff":
            name = number + ".jpg"
        else:
            sys.exit(f"Not a WebP or JPEG picture: {size['mediaUrl']}")
        pictures[name] = body
        caption = " ".join((post.get("prunedCaption") or post.get("caption") or "").split())
        posts.append({"link": post["permalink"], "picture": name, "width": size["width"], "height": size["height"],
                      "caption": caption[:200], "alt": post.get("altText") or ""})
    if not posts:
        sys.exit("The feed has no posts, so nothing was changed.")
    FOLDER.mkdir(exist_ok=True)
    for name, body in pictures.items():
        (FOLDER / name).write_bytes(body)
    for old in FOLDER.iterdir():
        if old.suffix in (".webp", ".jpg") and old.name not in pictures:
            old.unlink()
    (FOLDER / "posts.json").write_text(json.dumps(posts, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"Saved {len(posts)} posts.")


if __name__ == "__main__":
    main()
