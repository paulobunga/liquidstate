# Contributing to Liquidstate

Thank you for your interest in contributing to Liquidstate! This document provides guidelines and information for contributors.

## 🤝 How to Contribute

### Reporting Issues

- Use the [GitHub issue tracker](https://github.com/paulobunga/liquidstate/issues)
- Search existing issues before creating a new one
- Provide a clear description of the problem
- Include steps to reproduce the issue
- Specify your environment (Node.js version, SolidJS version, etc.)

### Suggesting Features

- Open a [GitHub issue](https://github.com/paulobunga/liquidstate/issues) with the "enhancement" label
- Describe the feature and its use case
- Explain why it would be valuable to the community
- Consider implementation complexity and maintenance burden

### Submitting Pull Requests

1. **Fork the repository**
   ```bash
   git clone https://github.com/paulobunga/liquidstate.git
   cd liquidstate
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the existing code style
   - Add tests for new functionality
   - Update documentation as needed
   - Ensure all tests pass

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "Add: brief description of changes"
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request**
   - Provide a clear description of your changes
   - Reference any related issues
   - Include screenshots for UI changes

## 📋 Development Setup

### Prerequisites

- Node.js 16+
- npm or yarn
- Git

### Setup

```bash
# Clone the repository
git clone https://github.com/paulobunga/liquidstate.git
cd liquidstate

# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

### Project Structure

```
liquidstate/
├── src/                    # Source code
│   ├── liquidstate.ts     # Main library code
│   └── index.ts           # Entry point
├── examples/              # Example applications
│   ├── CounterDemo.tsx    # Counter example
│   ├── TodoListDemo.tsx   # Todo list example
│   └── ...                # Other examples
├── tests/                 # Test files
├── docs/                  # Documentation
└── dist/                  # Built files
```

## 🎯 Code Style Guidelines

### TypeScript

- Use TypeScript for all new code
- Define proper interfaces and types
- Use strict type checking
- Prefer explicit types over `any`

### Code Formatting

- Use consistent indentation (2 spaces)
- Use meaningful variable and function names
- Add comments for complex logic
- Follow existing patterns in the codebase

### Testing

- Write tests for new functionality
- Ensure all existing tests pass
- Use descriptive test names
- Test edge cases and error conditions

## 📝 Documentation

### Code Documentation

- Add JSDoc comments for public APIs
- Include examples in documentation
- Keep documentation up to date with code changes

### README Updates

- Update README.md for new features
- Add examples for new functionality
- Keep installation and usage instructions current

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Environment Information**
   - Node.js version
   - SolidJS version
   - Operating system
   - Browser (if applicable)

2. **Steps to Reproduce**
   - Clear, numbered steps
   - Minimal code example
   - Expected vs actual behavior

3. **Additional Context**
   - Screenshots or error messages
   - Related issues or discussions
   - Workarounds (if any)

## 💡 Feature Requests

When suggesting features:

1. **Describe the Problem**
   - What problem does this solve?
   - Why is the current solution insufficient?

2. **Propose a Solution**
   - How should this work?
   - What would the API look like?

3. **Consider Alternatives**
   - Are there other ways to solve this?
   - What are the trade-offs?

## 🏷️ Release Process

### Versioning

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

### Release Checklist

- [ ] All tests pass
- [ ] Documentation is updated
- [ ] CHANGELOG.md is updated
- [ ] Version is bumped in package.json
- [ ] Release notes are prepared

## 🤔 Questions?

If you have questions about contributing:

- Open a [GitHub discussion](https://github.com/paulobunga/liquidstate/discussions)
- Check existing [issues](https://github.com/paulobunga/liquidstate/issues)
- Review the [documentation](./README.md)

## 💖 Recognition

Contributors will be recognized in:

- README.md contributors section
- Release notes
- GitHub contributors page

Thank you for contributing to Liquidstate! 🧊

---

Made with ❤️ by [Paul Obunga](https://github.com/paulobunga)
