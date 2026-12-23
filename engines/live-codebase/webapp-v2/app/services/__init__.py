class ServiceError(Exception):
    """Base for errors the routes turn into 4xx responses."""

    status = 400
