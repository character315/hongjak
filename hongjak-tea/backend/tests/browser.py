"""Run with Python Playwright and Chromium. Only uses a temporary local demo."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright, expect

frontend = Path(__file__).resolve().parents[2] / "frontend"
handler = partial(SimpleHTTPRequestHandler, directory=str(frontend))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as p:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = p.chromium.launch(executable_path=which("chromium"))
    for width in (320, 390, 1280):
        page = browser.new_page(viewport={"width":width,"height":800})
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("dialog", lambda dialog: dialog.accept())
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1:") else r.abort())
        page.set_default_timeout(3000)
        # Keep the demo isolated even when the checkout has production settings.
        def demo_config(route):
            source = (frontend / "js/config.js").read_text()
            before, rest = source.split("export const firebaseConfig = ", 1)
            route.fulfill(content_type="text/javascript",
                          body=before + "export const firebaseConfig = {};" + rest.split(";", 1)[1])
        page.route("**/js/config.js", demo_config)
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        find = page.locator
        expect(find("#mode")).to_have_text("미리보기")
        expect(find("#admin-bar")).to_be_hidden()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
        page.get_by_text("허브티", exact=True).first.click()
        expect(find(".tea-open")).to_have_count(1)
        page.get_by_text("전체", exact=True).click()
        find("#admin-toggle").click()
        find("#demo-admin").click()
        find("#new-tea").click()
        find("[name=name]").fill("테스트 홍차")
        find("[name=brand]").fill("Hongjak")
        find("#tea-form button").click()
        find("#search").fill("hongjak")
        expect(find(".tea-open")).to_have_count(1)
        find(".card-actions button").first.click()
        find("[name=stock]").select_option("low")
        find("#tea-form button").click()
        expect(find(".stock")).to_have_text("소량 남음")
        find("#admin-toggle").click()
        find(".tea-open").click()
        find("[name=author]").fill("부원")
        for body in ("향긋함", "산뜻한 향"):
            find("[name=body]").fill(body)
            find("#review-form button").click()
            expect(find(".review")).to_contain_text(body)
        find("#tea-dialog .close").click()
        find("#admin-toggle").click()
        find("#demo-admin").click()
        find(".card-actions button").last.click()
        expect(find(".tea-open")).to_have_count(0)
        find("#show-archived").check()
        page.get_by_text("복원", exact=True).click()
        page.reload()
        find("#search").fill("테스트")
        find(".tea-open").click()
        expect(find(".review")).to_have_count(1)
        expect(find("[name=body]")).to_have_value("산뜻한 향")
        assert not errors, errors
        print(width, "OK")
        page.context.close()
    browser.close()
    server.shutdown()
