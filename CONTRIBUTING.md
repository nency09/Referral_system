# Contributing to Referral System

Thank you for considering contributing to this project! 🎉

## How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:
- Clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, etc.)

### Suggesting Features

Feature suggestions are welcome! Please:
- Check if the feature already exists
- Describe the feature clearly
- Explain the use case
- Consider implementation complexity

### Pull Requests

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the existing code style
   - Add comments for complex logic
   - Update documentation if needed

4. **Test your changes**
   ```bash
   npm run dev
   npm run test-api
   ```

5. **Commit your changes**
   ```bash
   git commit -m "feat: add new feature"
   ```
   
   Use conventional commits:
   - `feat:` - New feature
   - `fix:` - Bug fix
   - `docs:` - Documentation changes
   - `refactor:` - Code refactoring
   - `test:` - Adding tests
   - `chore:` - Maintenance tasks

6. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request**
   - Describe your changes
   - Reference any related issues
   - Wait for review

## Code Style

- Use **2 spaces** for indentation
- Use **camelCase** for variables and functions
- Use **PascalCase** for classes and models
- Add **JSDoc comments** for functions
- Keep functions **small and focused**
- Follow **DRY principle**

## Project Structure

```
src/
├── config/       # Configuration files
├── controllers/  # Request handlers
├── models/       # Database models
├── routes/       # API routes
├── services/     # Business logic
├── middleware/   # Express middleware
├── validators/   # Input validation
└── utils/        # Utility functions
```

## Testing

- Write tests for new features
- Ensure existing tests pass
- Test edge cases
- Test error handling

## Documentation

- Update README.md if needed
- Add JSDoc comments
- Update API documentation
- Add examples for new features

## Questions?

Feel free to open an issue for any questions or clarifications.

Thank you for contributing! 🚀
