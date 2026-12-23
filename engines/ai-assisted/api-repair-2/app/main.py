from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.db import Base, engine
from app.routers import products, reports, reservations, shipments, warehouses, webhooks
from app.services.errors import Conflict, NotFound, UnknownEvent


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


def _error_handler(status_code: int):
    async def handler(request: Request, exc: Exception):
        return JSONResponse(status_code=status_code, content={"detail": str(exc)})

    return handler


def create_app() -> FastAPI:
    app = FastAPI(title="Inventory service", lifespan=lifespan)
    app.include_router(warehouses.router)
    app.include_router(products.router)
    app.include_router(reservations.router)
    app.include_router(shipments.router)
    app.include_router(webhooks.router)
    app.include_router(reports.router)
    app.add_exception_handler(NotFound, _error_handler(404))
    app.add_exception_handler(Conflict, _error_handler(409))
    app.add_exception_handler(UnknownEvent, _error_handler(422))
    return app


app = create_app()
