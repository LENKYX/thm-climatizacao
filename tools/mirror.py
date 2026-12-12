#!/usr/bin/env python3
"""Mirror the live THM Climatização static site into this folder (GitHub-ready)."""
import os, re, sys, urllib.parse, urllib.request

BASE = "https://thm-climatizacao.netlify.app"
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEED_PAGES = ["/", "/laudo-tecnico", "/pmoc", "/art", "/instalacao", "/manutencao"]

HDRS = {"User-Agent": "Mozilla/5.0 (site-mirror; THM project transfer)"}
seen_assets = set()
saved_pages = []


def fetch(url):
    req = urllib.request.Request(url, headers=HDRS)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def norm_path(url, page_url):
    """Return local relative path for a same-site URL, or None if external/skip."""
    p = urllib.parse.urlparse(url)
    if p.scheme in ("http", "https"):
        if urllib.parse.urlparse(BASE).netloc != p.netloc:
            return None
    if url.startswith("//"):
        return None
    path = p.path or "/"
    if path.startswith("/.netlify/"):
        return None
    if not path or path == "/":
        return "index.html"
    path = urllib.parse.unquote(path)
    # assets & files with extension stay as-is; extensionless pages become dir/index.html
    last = path.rstrip("/").split("/")[-1]
    if "." in last:
        return path.lstrip("/")
    return path.strip("/") + "/index.html"


def extract_refs(html, page_url):
    refs = set()
    # href/src/srcset attributes
    for m in re.finditer(r'''(?:href|src)\s*=\s*["']([^"']+)["']''', html, re.I):
        refs.add(m.group(1))
    for m in re.finditer(r'''srcset\s*=\s*["']([^"']+)["']''', html, re.I):
        for part in m.group(1).split(","):
            u = part.strip().split(" ")[0]
            if u:
                refs.add(u)
    # css url(...)
    for m in re.finditer(r'''url\(\s*['"]?([^'")]+)['"]?\s*\)''', html, re.I):
        refs.add(m.group(1))
    # assets referenced inside inline JS strings
    for m in re.finditer(r'''["'](assets/[A-Za-z0-9_./-]+)["']''', html):
        refs.add("/" + m.group(1))
    return refs


def localize(url, page_url):
    if url.startswith("#") or url.startswith("mailto:") or url.startswith("tel:"):
        return None
    if url.startswith("data:") or url.startswith("javascript:"):
        return None
    if url.startswith("//") or url.startswith("https://") or url.startswith("http://"):
        netloc = urllib.parse.urlparse(url).netloc
        if netloc != urllib.parse.urlparse(BASE).netloc:
            return None
    absu = urllib.parse.urljoin(page_url, url)
    return absu


def save_page(path_rel, data):
    dest = os.path.join(OUT, path_rel)
    os.makedirs(os.path.dirname(dest) or OUT, exist_ok=True)
    if isinstance(data, str):
        data = data.encode("utf-8")
    with open(dest, "wb") as f:
        f.write(data)
    saved_pages.append(path_rel)


def save_asset(path_rel, data):
    if path_rel in seen_assets:
        return
    seen_assets.add(path_rel)
    dest = os.path.join(OUT, path_rel)
    os.makedirs(os.path.dirname(dest) or OUT, exist_ok=True)
    with open(dest, "wb") as f:
        f.write(data)


def main():
    queue = list(SEED_PAGES)
    visited = set()
    while queue:
        slug = queue.pop(0)
        if slug in visited:
            continue
        visited.add(slug)
        url = BASE + slug
        try:
            data = fetch(url)
        except Exception as e:
            print(f"[skip] {slug}: {e}", file=sys.stderr)
            continue
        try:
            html = data.decode("utf-8")
        except UnicodeDecodeError:
            html = data.decode("latin-1")
        # strip Netlify-only script (404s outside Netlify)
        html = re.sub(r'''\s*<script[^>]*src="/\.netlify/scripts/[^"]*"[^>]*>\s*</script>''', "", html)
        rel = norm_path(slug, url)
        save_page(rel, html)
        print(f"[page] {slug} -> {rel} ({len(data)} bytes)")
        for ref in extract_refs(html, url):
            absu = localize(ref, url)
            if not absu:
                continue
            p = urllib.parse.urlparse(absu)
            path = p.path
            last = path.rstrip("/").split("/")[-1]
            is_asset = "." in last and not path.startswith("/.netlify")
            if is_asset:
                a_rel = norm_path(absu, url)
                if a_rel and a_rel not in seen_assets:
                    try:
                        adata = fetch(BASE + path if not p.scheme else absu)
                        save_asset(a_rel, adata)
                        print(f"[asset] {path} ({len(adata)} bytes)")
                    except Exception as e:
                        print(f"[asset-fail] {path}: {e}", file=sys.stderr)
            else:
                # internal page link -> crawl too
                if path not in visited and path.split("#")[0] not in visited:
                    if re.fullmatch(r"/[a-z0-9-]+/?", path):
                        queue.append(path if path.startswith("/") else "/" + path)
    print(f"\nDone: {len(saved_pages)} pages, {len(seen_assets)} assets")


if __name__ == "__main__":
    main()
