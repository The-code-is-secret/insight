# Contributing to IIITM Insight

Thank you for your interest in contributing to IIITM Insight! This document provides guidelines and instructions for contributing.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing](#testing)
- [Documentation](#documentation)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive experience for everyone. We expect all contributors to:

- Use welcoming and inclusive language
- Be respectful of differing viewpoints and experiences
- Gracefully accept constructive criticism
- Focus on what is best for the community
- Show empathy towards other community members

### Unacceptable Behavior

- Harassment, trolling, or discriminatory comments
- Personal attacks or political discussions
- Publishing others' private information
- Other conduct which could reasonably be considered inappropriate

## Getting Started

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- Git
- Code editor (VS Code recommended)

### Setting Up Development Environment

1. **Fork and clone the repository:**
```bash
git clone https://github.com/your-username/iiitm-insight.git
cd iiitm-insight
```

2. **Install dependencies:**
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

3. **Start development environment:**
```bash
cd ..
./start-dev.sh
```

4. **Create a feature branch:**
```bash
git checkout -b feature/your-feature-name
```

## Development Workflow

### Branch Naming Convention

- `feature/` - New features (e.g., `feature/user-authentication`)
- `bugfix/` - Bug fixes (e.g., `bugfix/login-error`)
- `hotfix/` - Critical fixes for production
- `refactor/` - Code refactoring
- `docs/` - Documentation updates
- `test/` - Adding or updating tests

### Working on Issues

1. Check existing issues or create a new one
2. Comment on the issue you want to work on
3. Wait for assignment before starting work
4. Keep the issue updated with your progress

## Coding Standards

### Backend (Node.js/Express)

- Use ES6+ features
- Follow Airbnb JavaScript Style Guide
- Use async/await over promises
- Always use descriptive variable names
- Add JSDoc comments for functions
- Handle errors properly with try-catch
- Use middleware for cross-cutting concerns
- Keep controllers thin, business logic in services

**Example:**
```javascript
/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @returns {Promise<Object>} Created user object
 * @throws {ValidationError} If validation fails
 */
async function registerUser(userData) {
  try {
    // Implementation
  } catch (error) {
    logger.error('User registration failed:', error);
    throw error;
  }
}
```

### Frontend (React)

- Use functional components and hooks
- Follow React best practices
- Use TypeScript (if applicable)
- Component names in PascalCase
- Use descriptive prop names
- Extract reusable logic into custom hooks
- Use proper folder structure

**Example:**
```javascript
import React, { useState, useEffect } from 'react';

/**
 * UserProfile component displays user information
 * @param {Object} props - Component props
 * @param {string} props.userId - User ID to display
 */
const UserProfile = ({ userId }) => {
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    // Fetch user data
  }, [userId]);
  
  return (
    // JSX
  );
};

export default UserProfile;
```

### Database

- Use migrations for schema changes
- Never commit migration rollbacks
- Use descriptive column names
- Add indexes for frequently queried fields
- Use foreign keys for relationships
- Document complex queries

### Code Style

We use ESLint and Prettier for code formatting:

```bash
# Run linter
npm run lint

# Fix auto-fixable issues
npm run lint:fix

# Format code
npm run format
```

## Commit Guidelines

### Commit Message Format

Follow the Conventional Commits specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Code style changes (formatting)
- `refactor` - Code refactoring
- `test` - Adding or updating tests
- `chore` - Build process or auxiliary tool changes
- `perf` - Performance improvements

**Examples:**
```
feat(auth): add password reset functionality

Implement password reset feature with email verification.
Users can now request password reset via email.

Closes #123
```

```
fix(notes): resolve file upload error

Fix issue where large PDF files failed to upload.
Increased max file size limit and added proper error handling.

Fixes #456
```

### Atomic Commits

- Make small, focused commits
- Each commit should represent a single logical change
- Don't mix refactoring with feature changes
- Test your code before committing

## Pull Request Process

### Before Submitting

- [ ] Code follows project style guidelines
- [ ] Self-review of code completed
- [ ] Comments added for complex logic
- [ ] Documentation updated (if needed)
- [ ] Tests added/updated
- [ ] All tests passing
- [ ] No console.log or debugging code
- [ ] Branch is up to date with main

### PR Title Format

Use the same format as commit messages:
```
feat(scope): description
```

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issues
Fixes #(issue number)

## Testing
Describe how you tested your changes

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Review Process

1. At least one reviewer must approve
2. All comments must be resolved
3. CI/CD pipeline must pass
4. No merge conflicts
5. Squash commits if requested

### After Merge

- Delete your feature branch
- Update your local main branch
- Close related issues

## Testing

### Backend Tests

```bash
cd server

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch

# Specific test file
npm test -- auth.test.js
```

### Frontend Tests

```bash
cd client

# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Update snapshots
npm test -- -u
```

### Test Guidelines

- Write tests for new features
- Maintain >80% code coverage
- Test edge cases and error handling
- Use descriptive test names
- Mock external dependencies

**Example:**
```javascript
describe('AuthService', () => {
  describe('register', () => {
    it('should create a new user with valid data', async () => {
      // Test implementation
    });
    
    it('should throw error for duplicate email', async () => {
      // Test implementation
    });
  });
});
```

## Documentation

### Code Documentation

- Add JSDoc comments for all functions
- Document complex algorithms
- Explain why, not just what
- Keep comments up to date

### README Updates

- Update README for new features
- Add examples for new APIs
- Update environment variables section
- Keep installation instructions current

### API Documentation

- Document all API endpoints
- Include request/response examples
- Document error codes
- Use OpenAPI/Swagger if possible

## Questions or Need Help?

- Open an issue for bugs
- Use discussions for questions
- Check existing documentation
- Join our community chat (if available)

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Annual contributor highlights

Thank you for contributing to IIITM Insight! 🎉
