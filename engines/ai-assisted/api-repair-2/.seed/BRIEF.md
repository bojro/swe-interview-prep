# Ticket: inventory service, things merchants are reporting

Hi team. A few complaints came in through support this week about the warehouse side and I want to
get them sorted before the holiday ramp. I have grouped what I heard; the engineers who looked said
the test suite already catches some of it, so start there.

1. **Can't reserve the last units.** A merchant with 5 units of a sku on the shelf tried to hold all
   5 for a wholesale order and got "insufficient stock". Holding 4 works. They can see 5 on the stock
   page.

2. **Released holds don't come back.** When a hold is released, the API says "released" but the
   available number on the stock page does not move. Merchants are working around it by re-entering
   stock counts, which is making the numbers wrong.

3. **The carrier integration is noisy.** Our carrier retries their status webhooks a few times when
   they do not get a fast reply, and our side answers the retries with "conflict". The carrier's
   support team has asked us to accept retries quietly. Separately, a few of their updates are being
   rejected outright and never show on the shipment at all.

4. **Low-stock page is slow for big merchants.** One account with a few thousand skus says the report
   takes long enough that the admin page times out. It is quick for small catalogs.

Please fix what the tests point at and anything else you spot while in there. Keep changes small; we
are deploying on Thursday.
