from peewee import SqliteDatabase

# Deferred: the path is supplied by create_app() so tests can point it at a temp file.
db = SqliteDatabase(None)


def init_db(path):
    db.init(path, pragmas={"foreign_keys": 1})


def create_tables():
    from app import models

    with db:
        db.create_tables(models.ALL)
