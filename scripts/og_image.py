import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

repository = Path(__file__).resolve().parent.parent
photograph = repository / "src" / "assets" / "img" / "fort-laramie-1868.jpg"
output_path = repository / "src" / "assets" / "img" / "og.png"

page = f"""<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;1,400&family=IBM+Plex+Sans:wght@400&display=block" rel="stylesheet">
<style>
html,body{{margin:0;width:2400px;height:1260px;background:#141210;overflow:hidden}}
.title{{position:absolute;left:128px;top:104px;width:1700px;font:400 168px/0.98 'EB Garamond',Georgia,serif;letter-spacing:-.018em;color:#F4EFE6}}
.subtitle{{position:absolute;left:128px;top:472px;font:italic 400 66px/1.2 'EB Garamond',Georgia,serif;color:#B5ACA0}}
.photo{{position:absolute;left:0;top:620px;width:2400px;height:640px;background:url('{photograph.as_uri()}') center 38%/2400px auto no-repeat;filter:contrast(1.04)}}
</style></head><body>
<div class="title">Letters of Blood<br>and Fire</div>
<div class="subtitle">The Bloody Foundations of America</div>
<div class="photo"></div>
</body></html>"""

html = output_path.with_name("og_render.html")
html.write_text(page, encoding="utf-8")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    tab = browser.new_page(viewport={"width": 2400, "height": 1260})
    tab.goto(html.as_uri())
    tab.evaluate("document.fonts.ready")
    tab.wait_for_timeout(500)
    tab.screenshot(path=str(output_path))
    browser.close()
html.unlink(missing_ok=True)
