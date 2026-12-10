# Changelog

## [0.2.0](https://github.com/luthfiabdllh/next-boilerplate/compare/next-boilerplate-v0.1.0...next-boilerplate-v0.2.0) (2026-12-10)


### Features

* add API contract verification workflow and management scripts ([67a4e4a](https://github.com/luthfiabdllh/next-boilerplate/commit/67a4e4a8ee4e2f228affeb86af53df4f6fb91d6c))
* add authentication, user management, and UI components with RBAC and tests ([f5eeb16](https://github.com/luthfiabdllh/next-boilerplate/commit/f5eeb16c256bd140c0fcc645ea32d1497a1d159b))
* add dashboard analytics components, charts, and formatting utilities ([c569f6b](https://github.com/luthfiabdllh/next-boilerplate/commit/c569f6b4ca6a369db379efe8760fa8a26e538fb2))
* add dashboard layout, sidebar components, and UI primitives ([eeb75f7](https://github.com/luthfiabdllh/next-boilerplate/commit/eeb75f7c2afa258d9b9251f8daa05ae35c742ff1))
* add Docker support, health check endpoint, and release-please workflow ([036af2c](https://github.com/luthfiabdllh/next-boilerplate/commit/036af2cdd2fa810be832c65b51b08baf3c8bea2c))
* add E2E selector contracts and error handling for login and user forms ([1103c7d](https://github.com/luthfiabdllh/next-boilerplate/commit/1103c7d9635777587e0c25c52ac465b0884065d9))
* add hydration marker for E2E tests and prevent duplicate effect triggers in auth components ([027d3fb](https://github.com/luthfiabdllh/next-boilerplate/commit/027d3fb674e22ff4951cef6e9a3b026b7057ae15))
* add leads API endpoints and RBAC permissions ([2d17326](https://github.com/luthfiabdllh/next-boilerplate/commit/2d1732664b6d33b4b7190ea594bd157f801899ed))
* add live theme customizer with TweakCN presets and next-themes integration ([ff25128](https://github.com/luthfiabdllh/next-boilerplate/commit/ff2512892d0c60e084b5bdc565d7ef6a9dec359f))
* **api:** add backendFetch() as the canonical BFF pattern ([fac72f6](https://github.com/luthfiabdllh/next-boilerplate/commit/fac72f62941c4aa7db00d0089da7fc8c55c767f4))
* **auth:** add dev-only AUTH_BYPASS flag ([b2c6be0](https://github.com/luthfiabdllh/next-boilerplate/commit/b2c6be0e26814804a25f68cce1ceecc1ba9a4520))
* **auth:** return to the original page after login; use settings:manage ([64e612c](https://github.com/luthfiabdllh/next-boilerplate/commit/64e612c8e755ac60fe695076268de811d6e72ff4))
* **auth:** support JWKS and issuer/audience verification ([bc76792](https://github.com/luthfiabdllh/next-boilerplate/commit/bc76792798e449b655c37fad6cad8f4035fa160b))
* **branding:** centralize app name and logo ([0886984](https://github.com/luthfiabdllh/next-boilerplate/commit/08869848b4e56338cd694e8e795d61aa4ecd8b67))
* enable React Compiler ([efcf497](https://github.com/luthfiabdllh/next-boilerplate/commit/efcf49705316ce14d02b75013e5b1b95feb44958))
* enable typed routes ([d43dcf9](https://github.com/luthfiabdllh/next-boilerplate/commit/d43dcf9b1aaa5c7dcd8d831e649f5a9744e494db))
* forward client IP to backend via X-Forwarded-For and TRUSTED_PROXY_COUNT ([25491ce](https://github.com/luthfiabdllh/next-boilerplate/commit/25491ce841eae14dc8068d8ef125206cb47a66f0))
* implement multi-factor authentication, OAuth, user invitations, and audit logs ([e638715](https://github.com/luthfiabdllh/next-boilerplate/commit/e6387153ec0b4943a5530113f2d737c21061bd51))
* **rbac:** enforce permissions in Route Handlers ([6a0bdf4](https://github.com/luthfiabdllh/next-boilerplate/commit/6a0bdf414291c2414cbaa53ab0e3f660662061bf))
* scaffold project architecture with auth system, i18n support, and CI/CD pipelines ([b666a22](https://github.com/luthfiabdllh/next-boilerplate/commit/b666a22bff2b173188ad6704fcc8fc6da2f233f8))
* **security:** add baseline security headers ([ee1953e](https://github.com/luthfiabdllh/next-boilerplate/commit/ee1953e3d2516cbddb58a03c67432c3632aaed4f))


### Bug Fixes

* **auth:** revoke session on logout and support token rotation ([b917da9](https://github.com/luthfiabdllh/next-boilerplate/commit/b917da9838bd00c889a251569b79377a380d73ac))
* **dashboard:** theme-aware chart colors ([a75747e](https://github.com/luthfiabdllh/next-boilerplate/commit/a75747ed1504b88c360da341e9b360542f833e95))
* **deps:** patch vulnerable dependencies ([58c7175](https://github.com/luthfiabdllh/next-boilerplate/commit/58c7175e56e61ba981aae06e101712e6c2e0624e))
* lock playwright test version in package.json ([4e02f04](https://github.com/luthfiabdllh/next-boilerplate/commit/4e02f047b26041385465a57370d2c7833962e256))
* point useCurrentUser at /api/auth/profile and update husky hook ([72c867f](https://github.com/luthfiabdllh/next-boilerplate/commit/72c867f2e397995dd04f5acc8f733fcc13fd67d3))
