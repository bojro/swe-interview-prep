from contextlib import asynccontextmanager

from fastapi import FastAPI

import app.models  # noqa: F401  (registers tables on Base)
from app.db import Base, engine
from app.routers import coupons, customers, invoices, plans, subscriptions


def create_app(create_tables: bool = True) -> FastAPI:
    @asynccontextmanager
    async def lifespan(_: FastAPI):
        if create_tables:
            Base.metadata.create_all(engine)
        yield

    api = FastAPI(title="Billing API", version="2.0.0", lifespan=lifespan)
    api.include_router(customers.router)
    api.include_router(plans.router)
    api.include_router(coupons.router)
    api.include_router(subscriptions.router)
    api.include_router(invoices.router)
    return api


app = create_app()
