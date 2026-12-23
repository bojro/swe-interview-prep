# ANSWER KEY (sealed). Do not open until the 60-minute attempt is over.

Eight seeded defects, 19 tests, 9 failing at the start. Three are listed in the README; five are not. Every one is
the kind candidates report in the real task: inverted comparison, off-by-one, missing persistence, missing
existence check, skipped expiry check, and two bugs hiding in a helper rather than the request handler.

| # | Listed? | Symptom (failing test) | File | Bug | Fix |
|---|---|---|---|---|---|
| 1 | yes | `test_fund_account_increases_balance`, `test_fund_account_rejects_zero_and_negative` | `hub/views.py` `fund_account` | `amount >= 0` is inverted: rejects every valid top-up and accepts negatives | `amount <= 0` |
| 2 | yes | `test_search_is_case_insensitive` | `hub/views.py` `parcels` (GET) | search filters in Python with `q in p.title`, case-sensitive | `qs.filter(title__icontains=q)` (or `.lower()` both sides) |
| 3 | yes | `test_ship_with_exact_balance_succeeds` | `hub/views.py` `ship_parcel` | `balance_cents <= cost` rejects an exact balance | `balance_cents < cost` |
| 4 | no | `test_ship_charges_owner_and_persists_balance` | `hub/views.py` `ship_parcel` | owner balance is decremented in memory but `owner.save()` is never called | add `owner.save()` |
| 5 | no | `test_get_parcel_returns_404_for_unknown_id` (ERROR, not FAIL) | `hub/views.py` `get_parcel` | `Parcel.objects.get()` raises `DoesNotExist` -> 500 | `.filter(id=...).first()` + 404 JSON `{"error": "parcel not found"}` |
| 6 | no | `test_expired_code_is_rejected` | `hub/views.py` `redeem_reset_code` | expiry is never checked | after finding the code: `if reset.expires_at < timezone.now(): return 400 {"error": "code expired"}` |
| 7 | no | `test_partial_kilograms_round_up` | `hub/pricing.py` | docstring says round UP to the next kg; code floors with `// 1000` | `-(-weight_grams // 1000)` or `math.ceil(weight_grams / 1000)` |
| 8 | no | `test_heavy_surcharge_applies_at_threshold` | `hub/pricing.py` | docstring says "at or above"; code uses `>` | `>=` |

Scoring: count tests passing at the 60-minute mark out of 19. The real task has reported partial credit;
4 of 6 passing has advanced candidates. What matters more than the count is whether you (a) read every test name
before touching code, (b) found the two helper bugs in `pricing.py` without being told, (c) never edited a test.

Reset for a second run: `./run.sh reset` inside `engines/ai-assisted/bugfix-repo` (restores `hub/` and `parcelhub/` from `.seed/`).
