# Security Policy

## Supported Versions

Security fixes are applied to the latest `main` branch deployed at **[valoguess.fun](https://valoguess.fun)**.

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Instead, report vulnerabilities privately using **GitHub Private Vulnerability Reporting**:

1. Go to the **Security** tab on [Valoguess/valoguess](https://github.com/Valoguess/valoguess/security).
2. Click **Report a vulnerability**.
3. Include a clear description of the issue, steps to reproduce, potential impact, and any affected routes, Server Actions, or components.

## Scope

Examples of issues we especially appreciate reports on:

- Authentication, session handling, or access control bypasses (including `/admin` or Server Actions)
- Exposure of environment variables, tokens, or user data (such as email addresses)
- Injection, XSS, CSRF, or SSRF vulnerabilities
- Rate-limit bypasses or abuse vectors

## What to Expect

- We aim to acknowledge valid reports within **72 hours**.
- Please give us reasonable time to investigate and ship a fix before disclosing the issue publicly.
- If the issue affects the real-time backend (JWT verification, game state masking, rate limits, Redis/DB handling), please report it on [Valoguess/valoguess-socket-server](https://github.com/Valoguess/valoguess-socket-server/security) instead.
