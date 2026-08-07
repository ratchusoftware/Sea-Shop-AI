---
name: Sea-Shop auth contract
description: Durable authentication behavior for the Sea-Shop web client and API.
---

Sea-Shop authentication is bearer-token based. The API returns a token from login/register and protected routes require `Authorization: Bearer <token>`; browser cookies alone do not authenticate requests.

**Why:** The admin dashboard initially appeared not to load because the UI held the user only in React state while generated admin queries were sent without the token.

**How to apply:** Any new protected web query or mutation must use the shared API client's auth-token getter, and logout or invalid-token handling must clear the persisted token.