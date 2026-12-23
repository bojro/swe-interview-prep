import json
import random
from datetime import timedelta

from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from .models import Account, Parcel, ResetCode
from .pricing import shipping_cost_cents

RESET_CODE_TTL_MINUTES = 10


def _body(request):
    try:
        return json.loads(request.body or b"{}")
    except json.JSONDecodeError:
        return None


def _account_json(account):
    return {"id": account.id, "email": account.email, "balance_cents": account.balance_cents}


def _parcel_json(parcel):
    return {
        "id": parcel.id,
        "owner_id": parcel.owner_id,
        "title": parcel.title,
        "weight_grams": parcel.weight_grams,
        "status": parcel.status,
    }


@csrf_exempt
@require_POST
def create_account(request):
    data = _body(request)
    if data is None or not data.get("email"):
        return JsonResponse({"error": "email is required"}, status=400)
    if Account.objects.filter(email=data["email"]).exists():
        return JsonResponse({"error": "email already registered"}, status=409)
    account = Account.objects.create(email=data["email"])
    return JsonResponse(_account_json(account), status=201)


@require_GET
def get_account(request, account_id):
    account = Account.objects.filter(id=account_id).first()
    if account is None:
        return JsonResponse({"error": "account not found"}, status=404)
    return JsonResponse(_account_json(account))


@csrf_exempt
@require_POST
def fund_account(request, account_id):
    account = Account.objects.filter(id=account_id).first()
    if account is None:
        return JsonResponse({"error": "account not found"}, status=404)
    data = _body(request)
    if data is None or "amount_cents" not in data:
        return JsonResponse({"error": "amount_cents is required"}, status=400)
    amount = data["amount_cents"]
    if not isinstance(amount, int) or amount >= 0:
        return JsonResponse({"error": "amount_cents must be a positive integer"}, status=400)
    account.balance_cents += amount
    account.save()
    return JsonResponse(_account_json(account))


@csrf_exempt
@require_http_methods(["GET", "POST"])
def parcels(request):
    if request.method == "POST":
        data = _body(request)
        if data is None:
            return JsonResponse({"error": "invalid json"}, status=400)
        missing = [k for k in ("owner_id", "title", "weight_grams") if k not in data]
        if missing:
            return JsonResponse({"error": f"missing fields: {', '.join(missing)}"}, status=400)
        owner = Account.objects.filter(id=data["owner_id"]).first()
        if owner is None:
            return JsonResponse({"error": "owner not found"}, status=404)
        if not isinstance(data["weight_grams"], int) or data["weight_grams"] <= 0:
            return JsonResponse({"error": "weight_grams must be a positive integer"}, status=400)
        parcel = Parcel.objects.create(owner=owner, title=data["title"], weight_grams=data["weight_grams"])
        return JsonResponse(_parcel_json(parcel), status=201)

    qs = Parcel.objects.all().order_by("id")
    status = request.GET.get("status")
    if status:
        qs = qs.filter(status=status)
    results = list(qs)
    q = request.GET.get("q")
    if q:
        results = [p for p in results if q in p.title]
    return JsonResponse({"results": [_parcel_json(p) for p in results]})


@require_GET
def get_parcel(request, parcel_id):
    parcel = Parcel.objects.get(id=parcel_id)
    return JsonResponse(_parcel_json(parcel))


@csrf_exempt
@require_POST
def ship_parcel(request, parcel_id):
    parcel = Parcel.objects.filter(id=parcel_id).first()
    if parcel is None:
        return JsonResponse({"error": "parcel not found"}, status=404)
    if parcel.status != "created":
        return JsonResponse({"error": f"parcel already {parcel.status}"}, status=409)
    owner = parcel.owner
    cost = shipping_cost_cents(parcel.weight_grams)
    if owner.balance_cents <= cost:
        return JsonResponse(
            {"error": "insufficient balance", "cost_cents": cost, "balance_cents": owner.balance_cents},
            status=402,
        )
    owner.balance_cents -= cost
    parcel.status = "shipped"
    parcel.save()
    return JsonResponse({"parcel": _parcel_json(parcel), "charged_cents": cost, "balance_cents": owner.balance_cents})


@csrf_exempt
@require_POST
def issue_reset_code(request, account_id):
    account = Account.objects.filter(id=account_id).first()
    if account is None:
        return JsonResponse({"error": "account not found"}, status=404)
    code = f"{random.randint(0, 999999):06d}"
    expires_at = timezone.now() + timedelta(minutes=RESET_CODE_TTL_MINUTES)
    ResetCode.objects.create(account=account, code=code, expires_at=expires_at)
    # The code itself is returned here only because this drill has no email transport.
    return JsonResponse({"code": code, "expires_at": expires_at.isoformat()}, status=201)


@csrf_exempt
@require_POST
def redeem_reset_code(request, account_id):
    account = Account.objects.filter(id=account_id).first()
    if account is None:
        return JsonResponse({"error": "account not found"}, status=404)
    data = _body(request)
    if data is None or not data.get("code"):
        return JsonResponse({"error": "code is required"}, status=400)
    reset = ResetCode.objects.filter(account=account, code=data["code"], used=False).order_by("-id").first()
    if reset is None:
        return JsonResponse({"error": "invalid code"}, status=400)
    reset.used = True
    reset.save()
    return JsonResponse({"ok": True})
