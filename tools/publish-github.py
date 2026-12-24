#!/usr/bin/env python3
"""Publish open source + release to morstq1/yandex-smart-home-pc.

Uses the registered custom.github credential through the dynamic-credential
surrogate; the real token never appears here. Commands:
  repo                 create the public repo if missing, print it
  push                 push source tree (no build output) to main
  release <setup.exe>  create v<version> release and upload installer asset
"""
import base64, json, os, sys, urllib.error, urllib.request

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

API = "https://api.github.com"
OWNER, REPO, CREDENTIAL = "morstq1", "yandex-smart-home-pc", "custom.github"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXCLUDE_DIRS = {"build", "node_modules", ".git"}
INCLUDE_SCREENSHOTS = {"home-dark.png", "devices-dark.png", "detail-lamp-dark.png",
                       "detail-station-dark.png", "login-dark.png", "settings-dark.png"}

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")

def call(method, path, payload=None, expect=(200, 201), host="api.github.com", raw=None, ctype=None):
    url = f"https://{host}{path}"
    data = raw if raw is not None else (json.dumps(payload).encode() if payload is not None else None)
    request = urllib.request.Request(url, data=data, method=method)
    request.add_header("Accept", "application/vnd.github+json")
    request.add_header("X-GitHub-Api-Version", "2022-11-28")
    request.add_header("User-Agent", "Muse-YandexHomePC/1.0")
    if data is not None:
        request.add_header("Content-Type", ctype or "application/json")
    add_surrogate_to_request(request, CREDENTIAL, allowed_hosts=[host])
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=300) as resp:
            if resp.status not in expect:
                raise RuntimeError(f"{method} {path} -> HTTP {resp.status}")
            return read_json_response(resp)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"{method} {path} -> HTTP {e.code}: {body[:600]}")

def version():
    with open(os.path.join(ROOT, "app", "package.json")) as f:
        return json.load(f)["version"]

def cmd_repo():
    try:
        repo = call("GET", f"/repos/{OWNER}/{REPO}")
        print("exists:", repo["html_url"], "private:", repo["private"])
        return repo
    except RuntimeError as e:
        if "404" not in str(e):
            raise
    repo = call("POST", "/user/repos", {
        "name": REPO,
        "description": "Дом с Алисой для ПК — умный дом Яндекса на Windows: OAuth-вход, Liquid Glass, звонки станций и радионяня, автообновление.",
        "homepage": f"https://github.com/{OWNER}/{REPO}/releases",
        "private": False, "has_issues": True, "has_wiki": False,
    })
    print("created:", repo["html_url"])
    return repo

def collect():
    files = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        rel_dir = os.path.relpath(dirpath, ROOT)
        if rel_dir == ".":
            rel_dir = ""
            dirnames[:] = sorted(d for d in dirnames if d not in EXCLUDE_DIRS)
        else:
            dirnames[:] = sorted(d for d in dirnames if d not in EXCLUDE_DIRS)
        # build scripts are source; only the packaged app dir is excluded
        if rel_dir == "" and "build" not in dirnames:
            dirnames.append("build")
        for name in sorted(filenames):
            rel = os.path.join(rel_dir, name) if rel_dir else name
            rel = rel.replace(os.sep, "/")
            if rel.startswith("build/") and rel not in ("build/installer.nsi", "build/patch-exe.js"):
                continue
            if rel.startswith("screenshots/") and name not in INCLUDE_SCREENSHOTS:
                continue
            if name.endswith((".zip", ".exe")):
                continue
            files.append((rel, os.path.join(dirpath, name)))
    return sorted(files)

def cmd_push():
    cmd_repo()
    files = collect()
    print("files:", len(files), [f for f, _ in files])
    try:
        ref = call("GET", f"/repos/{OWNER}/{REPO}/git/ref/heads/main")
        base = ref["object"]["sha"]
        print("existing main:", base[:7])
    except RuntimeError as e:
        if "404" not in str(e) and "empty" not in str(e):
            raise
        with open(os.path.join(ROOT, "README.md"), "rb") as f:
            content = base64.b64encode(f.read()).decode()
        first = call("PUT", f"/repos/{OWNER}/{REPO}/contents/README.md",
                     {"message": "Дом с Алисой для ПК", "content": content, "branch": "main"})
        base = first["commit"]["sha"]
        print("bootstrap:", base[:7])
    entries = []
    for rel, full in files:
        with open(full, "rb") as f:
            blob = call("POST", f"/repos/{OWNER}/{REPO}/git/blobs",
                        {"content": base64.b64encode(f.read()).decode(), "encoding": "base64"})
        entries.append({"path": rel, "mode": "100644", "type": "blob", "sha": blob["sha"]})
    tree = call("POST", f"/repos/{OWNER}/{REPO}/git/trees", {"tree": entries})
    import time
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    author = {"name": "morstq", "email": "morstq1@users.noreply.github.com", "date": now}
    commit = call("POST", f"/repos/{OWNER}/{REPO}/git/commits", {
        "message": f"Дом с Алисой для ПК {version()}: без демо, связь станций сценариями",
        "tree": tree["sha"], "parents": [base], "author": author})
    try:
        call("POST", f"/repos/{OWNER}/{REPO}/git/refs",
             {"ref": "refs/heads/main", "sha": commit["sha"]})
    except RuntimeError as e:
        if "already exists" not in str(e):
            raise
        call("PATCH", f"/repos/{OWNER}/{REPO}/git/refs/heads/main",
             {"sha": commit["sha"], "force": False})
    print("commit:", commit["sha"])
    return commit["sha"]

def cmd_release(setup_path):
    ver = version()
    tag = f"v{ver}"
    try:
        rel = call("GET", f"/repos/{OWNER}/{REPO}/releases/tags/{tag}")
        print("release exists:", rel["html_url"])
    except RuntimeError as e:
        if "404" not in str(e):
            raise
        rel = call("POST", f"/repos/{OWNER}/{REPO}/releases", {
            "tag_name": tag, "target_commitish": "main",
            "name": f"Дом с Алисой для ПК {ver}",
            "body": ("Умный дом Яндекса на Windows: вход через официальный OAuth (без кодов), "
                     "комнаты, устройства, группы и сценарии, Liquid Glass.\n\n"
                     f"Новое в {ver}: настоящие иконки Lucide вместо самодельных, "
                     "автообновление приложения через GitHub Releases, новая плоская иконка, "
                     "демо-режим убран полностью. Звонок и радионяня запускаются сценариями "
                     "с голосовой командой из мобильного «Дома с Алисой» — напрямую API Яндекса "
                     "такие команды отклоняет.\n\n"
                     "Установка: скачайте Yandex-Smart-Home-PC-Setup.exe и запустите. "
                     "Права администратора не нужны. Сборка не подписана, SmartScreen может предупредить."),
            "draft": False, "prerelease": False})
        print("release created:", rel["html_url"])
    names = [a["name"] for a in rel.get("assets", [])]
    if "Yandex-Smart-Home-PC-Setup.exe" in names:
        print("asset already uploaded")
        return rel
    with open(setup_path, "rb") as f:
        data = f.read()
    print("uploading asset bytes:", len(data))
    asset = call("POST",
                 f"/repos/{OWNER}/{REPO}/releases/{rel['id']}/assets?name=Yandex-Smart-Home-PC-Setup.exe",
                 host="uploads.github.com", raw=data, ctype="application/octet-stream")
    print("asset:", asset["name"], asset["size"], asset["browser_download_url"])
    return rel

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "repo":
        cmd_repo()
    elif cmd == "push":
        cmd_push()
    elif cmd == "release":
        cmd_release(sys.argv[2])
    else:
        print(__doc__); raise SystemExit(2)
