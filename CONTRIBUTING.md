# Contributing to UniSportX

Thank you for contributing to UniSportX!

## Development Workflow

1. Fork or branch from `dev`.
2. Keep pull requests small, focused, and atomic.
3. Run checks before opening a PR:
   - Server syntax & tests: `cd server && node --check index.js && node --test`
   - Client checks: `cd client && npm run typecheck && npm run lint && npm test`
4. Use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `a11y:`).
