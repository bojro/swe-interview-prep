import os

from flask import Flask

from .models import init_db

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_mapping(
        SECRET_KEY="dev-only-change-me",
        DATABASE=os.path.join(BASE_DIR, "app.db"),
        # Shared secret for the payments provider integration (ops rotates this in prod).
        PAYMENT_WEBHOOK_SECRET="whsec_bookshop_dev_7f3a",
    )
    if test_config:
        app.config.update(test_config)

    init_db(app.config["DATABASE"])

    from . import api, views

    app.register_blueprint(views.bp)
    app.register_blueprint(api.bp)
    return app
