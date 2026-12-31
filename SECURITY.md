# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in UniSportX (such as authentication bypass, NoSQL injection, secret exposure, or XSS), please report it privately to the maintainers instead of opening a public issue.

## Security Practices

- JWT session cookies use `httpOnly`, `sameSite`, and `secure` flags in production.
- All user-supplied query filters and regex searches validate types and escape special characters.
- Passwords and verification tokens are excluded from default Mongoose projections (`select: false`).
