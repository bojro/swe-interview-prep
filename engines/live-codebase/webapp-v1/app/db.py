from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# The one shared database handle. Models inherit from db.Model, and every query goes
# through db.session. create_app() connects it to the Flask app.
db = SQLAlchemy(model_class=Base)
