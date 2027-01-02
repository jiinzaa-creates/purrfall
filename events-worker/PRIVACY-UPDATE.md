# Privacy page update — draft for coordinator to merge into dist/privacy.html

Do not publish until BOTH are true: (1) the analytics client is integrated
(opt-in prompt + pause toggle live), and (2) the `purrfall-events` worker is
deployed. Until then the current page ("never sent to us", "no ads and no
in-app purchases") is the honest one. If the shop/ads ship at a different
time than analytics, merge only the matching section and keep the rest.

Also bump "Last updated" to the merge date.

---

## Replacement section: "What stays on your device" (analytics merged)

> ## What stays on your device
>
> Your progress, streak, quilt, guest-room days, and sound and motion
> settings are stored only in your browser on your device (localStorage).
> Clearing your browser data deletes them. The "Copy test data" button in
> the pause menu copies a local play log to your clipboard only when you tap
> it, so you can choose to share it for playtesting.
>
> ## Anonymous play stats (opt-in only)
>
> Purrfall asks once whether you'd like to share anonymous play stats, and
> nothing is sent unless you say yes. The pause menu shows the current
> setting ("Share anonymous play stats: ON/OFF") and you can change it
> anytime. Turning it off stops all sending and deletes any stats still
> waiting on your device.
>
> If you opt in, the game sends small gameplay events to a YSJ Studio
> server: things like a session starting, a room being won or lost, the
> level and room, how long the session had been active, the game version,
> and a random install code that is scrambled (hashed) before it leaves
> your device. The events contain no name, email, location, or anything
> from other apps or websites, and we don't store your IP address with
> them. We use them only to understand where players get stuck and whether
> the game is fun, in aggregate.
>
> Sent events are kept for up to 90 days and then deleted automatically.
> Because they carry no identity, we can't look up or delete one person's
> events individually — opting out plus the 90-day expiry is the deletion
> path.

## Replacement section: "Ads and purchases" (only when shop/ads actually ship)

Adjust to whichever is live; delete the sentence for anything not shipped.
Never claim interstitial removal is sold unless interstitials exist.

> ## Ads and purchases
>
> Purrfall may show optional ads (for example, watching an ad for one extra
> tap after a loss). Ad providers may use cookies or device identifiers to
> serve and measure ads, under their own privacy policies.
>
> Optional purchases (such as a theme or music pack) are processed by
> Stripe; we never see or store your card details. To deliver a purchase,
> our server checks the payment with Stripe and records that the payment
> was claimed, so it can't be redeemed twice. That record is kept for up
> to one year and contains no card or contact details.

## Unchanged sections

"Accounts and personal information" and "Contact" stay as-is — still true:
no accounts, no name/email asked.
