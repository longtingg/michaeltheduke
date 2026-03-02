from datetime import date
from http import HTTPStatus
from pathlib import Path
from urllib.parse import urlparse
from wsgiref.simple_server import make_server

POSTS = [
    {
        "id": 1,
        "title": "Getting Started with Python",
        "author": "Alex",
        "date": date(2026, 2, 3),
        "excerpt": "Python is a beginner-friendly language that can power web apps, automation, and data tools.",
        "content": [
            "Python is known for readable syntax and a huge package ecosystem.",
            "In this blog, we use Python with HTML templates and dynamic URL routing.",
            "You can extend this starter by adding a database and an admin dashboard.",
        ],
    },
    {
        "id": 2,
        "title": "Why HTML Templates Matter",
        "author": "Rina",
        "date": date(2026, 2, 10),
        "excerpt": "Templates keep structure consistent so your site remains clean and maintainable.",
        "content": [
            "Template files help avoid repeating headers, nav, and footers.",
            "You can combine Python data with HTML loops and conditions.",
            "This makes your blog easier to maintain as content grows.",
        ],
    },
]

BASE_DIR = Path(__file__).parent
TEMPLATE_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"


def render_template(name: str, **context: str) -> str:
    html = (TEMPLATE_DIR / name).read_text(encoding="utf-8")
    for key, value in context.items():
        html = html.replace(f"{{{{{key}}}}}", str(value))
    return html


def render_layout(page_title: str, body: str) -> bytes:
    full_html = render_template("base.html", page_title=page_title, content=body)
    return full_html.encode("utf-8")


def render_home_page() -> bytes:
    items = []
    for post in POSTS:
        items.append(
            render_template(
                "post_card.html",
                title=post["title"],
                author=post["author"],
                date=post["date"].strftime("%b %d, %Y"),
                excerpt=post["excerpt"],
                id=post["id"],
            )
        )
    body = "\n".join(items)
    return render_layout("Home | Python Blog", body)


def render_post_page(post_id: int) -> bytes | None:
    post = next((entry for entry in POSTS if entry["id"] == post_id), None)
    if post is None:
        return None

    paragraphs = "\n".join(f"<p>{paragraph}</p>" for paragraph in post["content"])
    body = render_template(
        "post_detail.html",
        id=post["id"],
        title=post["title"],
        author=post["author"],
        date=post["date"].strftime("%b %d, %Y"),
        paragraphs=paragraphs,
    )
    return render_layout(f"{post['title']} | Python Blog", body)


def serve_css() -> bytes:
    return (STATIC_DIR / "styles.css").read_bytes()


def app(environ, start_response):
    path = urlparse(environ.get("PATH_INFO", "/")).path

    if path == "/":
        body = render_home_page()
        start_response(f"{HTTPStatus.OK.value} {HTTPStatus.OK.phrase}", [("Content-Type", "text/html; charset=utf-8")])
        return [body]

    if path.startswith("/post/"):
        slug = path.removeprefix("/post/")
        if slug.isdigit():
            body = render_post_page(int(slug))
            if body is not None:
                start_response(f"{HTTPStatus.OK.value} {HTTPStatus.OK.phrase}", [("Content-Type", "text/html; charset=utf-8")])
                return [body]

    if path == "/static/styles.css":
        css = serve_css()
        start_response(f"{HTTPStatus.OK.value} {HTTPStatus.OK.phrase}", [("Content-Type", "text/css; charset=utf-8")])
        return [css]

    start_response(f"{HTTPStatus.NOT_FOUND.value} {HTTPStatus.NOT_FOUND.phrase}", [("Content-Type", "text/html; charset=utf-8")])
    return [b"<h1>404 Not Found</h1>"]


if __name__ == "__main__":
    with make_server("127.0.0.1", 5000, app) as server:
        print("Serving on http://127.0.0.1:5000")
        server.serve_forever()
