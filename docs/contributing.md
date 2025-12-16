# Contributing to SatSight

Thank you for your interest in contributing to SatSight! This guide will help you get started.

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow

## Getting Started

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/your-username/satsight.git
   cd satsight
   ```
3. **Install dependencies**
   ```bash
   pnpm install
   ```
4. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Workflow

### Running the Apps

```bash
# Web
pnpm dev:web

# Mobile
pnpm dev:mobile
```

### Code Style

We use ESLint and Prettier for code formatting:

```bash
# Lint
pnpm lint

# Format (if configured)
pnpm format
```

### Type Checking

```bash
pnpm typecheck
```

## Project Structure

```
satsight/
├── apps/
│   ├── web/          # React web app
│   └── mobile/       # React Native app
├── packages/
│   └── shared/       # Shared code
├── supabase/
│   ├── migrations/   # Database migrations
│   └── functions/    # Edge functions
└── docs/             # Documentation
```

## Making Changes

### 1. Shared Code (`packages/shared/`)

For changes that affect both web and mobile:
- Types: `src/types/`
- Utilities: `src/utils/`
- API: `src/api/`
- Stores: `src/stores/`

### 2. Web App (`apps/web/`)

- Components: `src/components/`
- Pages: `src/pages/`
- Hooks: `src/hooks/`
- Styles: `src/index.css` + TailwindCSS

### 3. Mobile App (`apps/mobile/`)

- Screens: `app/` (Expo Router)
- Components: `src/components/`
- Theme: `src/constants/theme.ts`

### 4. Database (`supabase/`)

- New migrations: `migrations/XXXXX_description.sql`
- Edge functions: `functions/function-name/index.ts`

## Commit Guidelines

Use conventional commits:

```
feat: add budget creation modal
fix: correct sats conversion for negative amounts
docs: update API reference
refactor: simplify transaction list component
style: format code with prettier
test: add unit tests for sats utils
```

## Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new features
3. **Ensure all checks pass**
   ```bash
   pnpm lint
   pnpm typecheck
   ```
4. **Write a clear PR description**
   - What changes were made
   - Why the changes were necessary
   - Screenshots (for UI changes)

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Screenshots
(if applicable)

## Checklist
- [ ] Code follows project style
- [ ] Self-reviewed the code
- [ ] Added/updated tests
- [ ] Updated documentation
```

## Testing

### Unit Tests (Planned)

```bash
pnpm test
```

### Manual Testing

1. Test on web (Chrome, Safari, Firefox)
2. Test on mobile (iOS and Android)
3. Test dark and light modes
4. Test sats and USD views

## Feature Requests

Open an issue with:
- Clear description of the feature
- Use case / problem it solves
- Proposed implementation (optional)

## Bug Reports

Open an issue with:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots/logs
- Environment (OS, browser, device)

## Questions?

- Open a GitHub Discussion
- Check existing issues/PRs
- Read the documentation

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.


