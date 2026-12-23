# Part 2: new requirements

Two things have come up from the ops and support teams. Neither is fully specified; please ask
whatever you need to and then sketch or build what you can in the time left.

1. **Ops wants a daily low-stock email.** Every morning the ops lead wants an email listing what is
   running low so they can place purchase orders. The low-stock report already exists; they want it
   delivered to them rather than having to open the admin page.

2. **When a carrier marks a shipment lost we need to put the stock back and tell the customer.**
   Right now a lost shipment just sits in the "lost" status. Ops has to fix the inventory by hand and
   support only finds out when the customer complains.
