# Contributing Guide

## Development Workflow

1. Create a feature branch from `main` or `develop`.
2. Make focused, well-typed changes following the feature-based architecture.
3. Add or update unit/integration tests for any new logic or UI behavior.
4. Ensure all checks pass before committing:

```bash
npm run format:check
npm run lint
npm run type-check
npm run test
npm run build
```

## Commit Message Convention

This repository enforces [Conventional Commits](https://www.conventionalcommits.org/) via `.husky/commit-msg`:

```text
<type>(optional-scope): <short imperative description>
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

Examples:

- `feat(projects): add priority filter to project table`
- `fix(axios): prevent duplicate refresh calls on 401`
- `docs(api): document CSRF and cookie headers`
