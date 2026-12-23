from pathlib import Path

from flask import Flask

from app.db import db

DEFAULT_DATABASE = Path(__file__).resolve().parent.parent / "app.db"


def create_app(config=None):
    app = Flask(__name__)
    app.config.from_mapping(
        SQLALCHEMY_DATABASE_URI="sqlite:///" + DEFAULT_DATABASE.as_posix(),
        SECRET_KEY="dev-only",  # signs the cookie that carries flash messages
    )
    if config:
        app.config.update(config)

    db.init_app(app)

    from app.api import api
    from app.views import format_day, views

    app.register_blueprint(views)
    app.register_blueprint(api, url_prefix="/api")
    app.jinja_env.filters["day"] = format_day
    return app
