# Hosted integration

The build produces browser assets in `dist/web/` and an ES module in `dist/server/app.mjs`. A host calls `handleRequest(request, bindings, verifiedUserId, serveAsset)`. The host authenticates the session or OAuth token and supplies the verified user ID, or `null` for anonymous requests. Configure the sign-in endpoint on that host. Running the portable file needs no account.

Test a return visit with the same account. Open `/journal?lang=he` twice and verify the saved trip appears in Hebrew both times with no sign-in prompt. In a guest browser, check that the public host offers a device-local journal and that the private host sends the visitor through its sign-in flow. An unreadable guest draft should stay on the device while a signed-in traveler uses their saved trips.

Provide a private R2-compatible `BUCKET` and your HTTPS `PUBLISHER_ORIGIN`. To enable hosted sharing, set `HAYITI_SHARE_RELAY` as a host secret. An optional companion journal can set the same secret and use its own origin as `RELAY_ORIGIN` on the publisher. Use the same publisher origin on both hosts. See [the binding types](../src/server/storage.ts).
