import json
from datetime import timedelta

from django.test import TestCase
from django.utils import timezone

from .models import Account, Parcel, ResetCode


def post_json(client, url, payload):
    return client.post(url, data=json.dumps(payload), content_type="application/json")


class AccountTests(TestCase):
    def test_create_account_returns_201_with_zero_balance(self):
        resp = post_json(self.client, "/api/accounts/", {"email": "a@example.com"})
        self.assertEqual(resp.status_code, 201)
        body = resp.json()
        self.assertEqual(body["email"], "a@example.com")
        self.assertEqual(body["balance_cents"], 0)

    def test_duplicate_email_returns_409(self):
        Account.objects.create(email="a@example.com")
        resp = post_json(self.client, "/api/accounts/", {"email": "a@example.com"})
        self.assertEqual(resp.status_code, 409)

    def test_fund_account_increases_balance(self):
        acct = Account.objects.create(email="a@example.com")
        resp = post_json(self.client, f"/api/accounts/{acct.id}/fund/", {"amount_cents": 2500})
        self.assertEqual(resp.status_code, 200, resp.content)
        self.assertEqual(resp.json()["balance_cents"], 2500)
        acct.refresh_from_db()
        self.assertEqual(acct.balance_cents, 2500)

    def test_fund_account_rejects_zero_and_negative(self):
        acct = Account.objects.create(email="a@example.com")
        for bad in (0, -100):
            resp = post_json(self.client, f"/api/accounts/{acct.id}/fund/", {"amount_cents": bad})
            self.assertEqual(resp.status_code, 400, bad)
        acct.refresh_from_db()
        self.assertEqual(acct.balance_cents, 0)

    def test_fund_unknown_account_returns_404(self):
        resp = post_json(self.client, "/api/accounts/999/fund/", {"amount_cents": 100})
        self.assertEqual(resp.status_code, 404)


class ParcelTests(TestCase):
    def setUp(self):
        self.owner = Account.objects.create(email="o@example.com", balance_cents=10000)

    def _parcel(self, title="Widget", weight_grams=1200):
        return Parcel.objects.create(owner=self.owner, title=title, weight_grams=weight_grams)

    def test_create_parcel_returns_201(self):
        resp = post_json(
            self.client, "/api/parcels/", {"owner_id": self.owner.id, "title": "Lamp", "weight_grams": 3000}
        )
        self.assertEqual(resp.status_code, 201, resp.content)
        self.assertEqual(resp.json()["status"], "created")

    def test_get_parcel_returns_404_for_unknown_id(self):
        resp = self.client.get("/api/parcels/4242/")
        self.assertEqual(resp.status_code, 404)
        self.assertEqual(resp.json()["error"], "parcel not found")

    def test_search_is_case_insensitive(self):
        self._parcel(title="Garden Hose")
        self._parcel(title="Desk lamp")
        resp = self.client.get("/api/parcels/?q=hose")
        self.assertEqual(resp.status_code, 200)
        titles = [p["title"] for p in resp.json()["results"]]
        self.assertEqual(titles, ["Garden Hose"])

    def test_filter_by_status(self):
        self._parcel(title="A")
        shipped = self._parcel(title="B")
        shipped.status = "shipped"
        shipped.save()
        resp = self.client.get("/api/parcels/?status=shipped")
        self.assertEqual([p["title"] for p in resp.json()["results"]], ["B"])


class ShippingTests(TestCase):
    def setUp(self):
        self.owner = Account.objects.create(email="o@example.com", balance_cents=0)

    def _parcel(self, weight_grams):
        return Parcel.objects.create(owner=self.owner, title="Box", weight_grams=weight_grams)

    def test_ship_charges_owner_and_persists_balance(self):
        self.owner.balance_cents = 1000
        self.owner.save()
        parcel = self._parcel(weight_grams=1000)  # base 500 + 1 kg * 150 = 650
        resp = post_json(self.client, f"/api/parcels/{parcel.id}/ship/", {})
        self.assertEqual(resp.status_code, 200, resp.content)
        self.assertEqual(resp.json()["charged_cents"], 650)
        self.assertEqual(resp.json()["balance_cents"], 350)
        self.owner.refresh_from_db()
        self.assertEqual(self.owner.balance_cents, 350)
        parcel.refresh_from_db()
        self.assertEqual(parcel.status, "shipped")

    def test_ship_with_exact_balance_succeeds(self):
        self.owner.balance_cents = 650
        self.owner.save()
        parcel = self._parcel(weight_grams=1000)
        resp = post_json(self.client, f"/api/parcels/{parcel.id}/ship/", {})
        self.assertEqual(resp.status_code, 200, resp.content)
        self.assertEqual(resp.json()["balance_cents"], 0)

    def test_ship_with_insufficient_balance_returns_402(self):
        self.owner.balance_cents = 100
        self.owner.save()
        parcel = self._parcel(weight_grams=1000)
        resp = post_json(self.client, f"/api/parcels/{parcel.id}/ship/", {})
        self.assertEqual(resp.status_code, 402)
        self.assertEqual(resp.json()["cost_cents"], 650)
        parcel.refresh_from_db()
        self.assertEqual(parcel.status, "created")

    def test_ship_twice_returns_409(self):
        self.owner.balance_cents = 5000
        self.owner.save()
        parcel = self._parcel(weight_grams=1000)
        post_json(self.client, f"/api/parcels/{parcel.id}/ship/", {})
        resp = post_json(self.client, f"/api/parcels/{parcel.id}/ship/", {})
        self.assertEqual(resp.status_code, 409)

    def test_partial_kilograms_round_up(self):
        # 2.5 kg bills as 3 kg: 500 + 3 * 150 = 950
        self.owner.balance_cents = 5000
        self.owner.save()
        parcel = self._parcel(weight_grams=2500)
        resp = post_json(self.client, f"/api/parcels/{parcel.id}/ship/", {})
        self.assertEqual(resp.json()["charged_cents"], 950)

    def test_heavy_surcharge_applies_at_threshold(self):
        # exactly 10 kg: 500 + 10 * 150 + 800 surcharge = 2800
        self.owner.balance_cents = 5000
        self.owner.save()
        parcel = self._parcel(weight_grams=10000)
        resp = post_json(self.client, f"/api/parcels/{parcel.id}/ship/", {})
        self.assertEqual(resp.json()["charged_cents"], 2800)


class ResetCodeTests(TestCase):
    def setUp(self):
        self.acct = Account.objects.create(email="r@example.com")

    def test_issue_and_redeem_code(self):
        issued = post_json(self.client, f"/api/accounts/{self.acct.id}/reset-code/", {})
        self.assertEqual(issued.status_code, 201)
        code = issued.json()["code"]
        resp = post_json(self.client, f"/api/accounts/{self.acct.id}/reset/", {"code": code})
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.json()["ok"])

    def test_code_cannot_be_redeemed_twice(self):
        code = post_json(self.client, f"/api/accounts/{self.acct.id}/reset-code/", {}).json()["code"]
        post_json(self.client, f"/api/accounts/{self.acct.id}/reset/", {"code": code})
        resp = post_json(self.client, f"/api/accounts/{self.acct.id}/reset/", {"code": code})
        self.assertEqual(resp.status_code, 400)

    def test_expired_code_is_rejected(self):
        ResetCode.objects.create(
            account=self.acct, code="123456", expires_at=timezone.now() - timedelta(minutes=1)
        )
        resp = post_json(self.client, f"/api/accounts/{self.acct.id}/reset/", {"code": "123456"})
        self.assertEqual(resp.status_code, 400)
        self.assertEqual(resp.json()["error"], "code expired")

    def test_wrong_code_is_rejected(self):
        post_json(self.client, f"/api/accounts/{self.acct.id}/reset-code/", {})
        resp = post_json(self.client, f"/api/accounts/{self.acct.id}/reset/", {"code": "000000"})
        self.assertEqual(resp.status_code, 400)
