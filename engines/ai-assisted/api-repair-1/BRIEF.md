# Ticket: billing API complaints this week

From: Priya (Product, Billing)
To: Platform on-call
Priority: high, three merchants have escalated

We had a run of support tickets this week against the subscription billing service. Support has been
working around them by hand and that does not scale. Please take a look, figure out what is going on, and
fix what you find. The test suite in the repo was written against how this is supposed to work, so start
there; I have been told several tests already fail.

What customers are telling us:

1. **Coupon math is off by a cent.** A merchant on the $19.99 Starter plan applied SAVE15 and the invoice
   preview showed a $2.99 discount and a $17.00 total. Marketing's email promised $3.00 off. One cent is not the
   problem, trust is: the merchant thinks we are skimming.

2. **Resume does not stick.** Support paused a subscription for a customer who was travelling, then
   resumed it when they got back. The resume call returned success and even showed the subscription as
   active, but when they reloaded the page it was still paused and the next invoice could not be issued.

3. **Coupon codes are case-sensitive.** Customers who type `save10` instead of `SAVE10` are told the code
   does not exist. We print codes in uppercase in emails but people type however they type.

4. **Fully refunded invoices do not say so.** Finance refunded an invoice in two parts. After the second
   refund the balance is zero but the invoice still shows as partially refunded, so it shows up on their
   open-items report every morning.

There may be more than this; support only forwards what gets escalated. Please fix root causes rather
than patching the symptoms, and keep the tests green when you are done.
