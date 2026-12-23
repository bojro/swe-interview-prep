from flask import Flask

from app.db import db, init_db
from app.mailer import MailClient


def create_app(config=None):
    app = Flask(__name__)
    app.config.from_mapping(
        DATABASE="app.db",
        MAIL_FAILURE_RATE=0.0,
        MAIL_SEED=None,
    )
    if config:
        app.config.update(config)

    init_db(app.config["DATABASE"])
    app.mailer = MailClient(
        failure_rate=app.config["MAIL_FAILURE_RATE"],
        seed=app.config["MAIL_SEED"],
    )

    @app.before_request
    def open_connection():
        db.connect(reuse_if_open=True)

    @app.teardown_request
    def close_connection(exc):
        if not db.is_closed():
            db.close()

    from app.api import api
    from app.views import views

    app.register_blueprint(views)
    app.register_blueprint(api, url_prefix="/api")
    return app
