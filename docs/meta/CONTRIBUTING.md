# Contributing to SciCollab

Thank you for considering contributing to SciCollab! This document provides guidelines and instructions for contributing.

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Workflow](#development-workflow)
4. [Coding Standards](#coding-standards)
5. [Testing](#testing)
6. [Submitting Changes](#submitting-changes)
7. [Reporting Bugs](#reporting-bugs)
8. [Feature Requests](#feature-requests)

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect differing viewpoints and experiences

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB 5.0+
- Git
- Code editor (VS Code recommended)

### Setup Development Environment

```bash
# Clone the repository
git clone <repository-url>
cd SciCollab

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install

# Copy environment files
cp server/.env.example server/.env
cp client/.env.example client/.env

# Edit .env files with your configuration
```

### Run Development Servers

```bash
# Terminal 1: Start MongoDB
mongod

# Terminal 2: Start backend
cd server
npm run dev

# Terminal 3: Start frontend
cd client
npm run dev
```

## Development Workflow

### Branching Strategy

- `main` - Production-ready code
- `develop` - Development branch
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Urgent production fixes

### Creating a New Branch

```bash
# Update your local repository
git checkout develop
git pull origin develop

# Create a new branch
git checkout -b feature/your-feature-name
```

### Making Changes

1. Make your changes in your feature branch
2. Test your changes locally
3. Commit with meaningful messages
4. Push to your fork
5. Create a Pull Request

## Coding Standards

### JavaScript/Node.js

- Use ES6+ features
- Follow ESM import/export syntax
- Use meaningful variable and function names
- Add JSDoc comments for functions
- Keep functions small and focused

**Example:**

```javascript
/**
 * Create a new annotation in the session
 * @param {string} sessionId - The session ID
 * @param {Object} coords - 3D coordinates
 * @param {string} text - Annotation text
 * @returns {Promise<Object>} Created annotation
 */
export const createAnnotation = async (sessionId, coords, text) => {
  // Implementation
};
```

### React/JSX

- Use functional components with hooks
- Follow naming conventions (PascalCase for components)
- Keep components small and reusable
- Use PropTypes or TypeScript for type checking
- Organize imports: external → internal → styles

**Example:**

```javascript
import { useState, useEffect } from 'react';
import { FileIcon } from 'lucide-react';
import useAuthStore from '../store/authStore';

const MyComponent = ({ title, onAction }) => {
  const [state, setState] = useState(null);
  
  useEffect(() => {
    // Effect logic
  }, []);
  
  return (
    <div className="container">
      <h1>{title}</h1>
    </div>
  );
};

export default MyComponent;
```

### CSS/Tailwind

- Use Tailwind utility classes
- Keep custom CSS minimal
- Follow mobile-first approach
- Use consistent spacing scale

### File Organization

```
server/
  src/
    controllers/   # Request handlers
    models/        # Database models
    routes/        # API routes
    middleware/    # Custom middleware
    utils/         # Helper functions
    sockets/       # Socket.IO handlers

client/
  src/
    components/    # Reusable components
    pages/         # Page components
    store/         # State management
    utils/         # Helper functions
```

## Testing

### Backend Tests

```bash
cd server
npm test
```

Write tests for:
- API endpoints
- Database operations
- Socket.IO events
- Utility functions

**Example:**

```javascript
describe('Auth API', () => {
  it('should register a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'test@example.com', password: '123456' })
      .expect(201);
    
    expect(response.body.success).toBe(true);
  });
});
```

### Frontend Tests

```bash
cd client
npm test
```

Write tests for:
- Component rendering
- User interactions
- State management
- API calls

### Manual Testing

Before submitting:
1. Test in Chrome, Firefox, and Edge
2. Test responsive design (mobile, tablet, desktop)
3. Test real-time features with multiple browsers
4. Test file upload with various file types
5. Check console for errors

## Submitting Changes

### Commit Messages

Follow conventional commits format:

```
type(scope): subject

body

footer
```

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Code style changes (formatting)
- `refactor` - Code refactoring
- `test` - Adding tests
- `chore` - Maintenance tasks

**Examples:**

```bash
git commit -m "feat(auth): add password reset functionality"
git commit -m "fix(viewer): resolve camera sync issue"
git commit -m "docs(api): update authentication documentation"
```

### Pull Request Process

1. **Update your branch**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout your-feature-branch
   git rebase develop
   ```

2. **Run tests**
   ```bash
   npm test
   ```

3. **Push to your fork**
   ```bash
   git push origin your-feature-branch
   ```

4. **Create Pull Request**
   - Go to the repository on GitHub
   - Click "New Pull Request"
   - Select your branch
   - Fill out the PR template
   - Request review from maintainers

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] Added new tests
- [ ] Manual testing completed

## Screenshots (if applicable)

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-reviewed code
- [ ] Commented complex code
- [ ] Updated documentation
- [ ] No new warnings
```

## Reporting Bugs

### Before Submitting

1. Check existing issues
2. Verify it's a bug (not a feature)
3. Test with latest version
4. Gather reproduction steps

### Bug Report Template

```markdown
**Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Screenshots**
If applicable

**Environment**
- OS: [e.g., Windows 11]
- Browser: [e.g., Chrome 120]
- Node Version: [e.g., 18.0.0]
- MongoDB Version: [e.g., 5.0.0]

**Additional Context**
Any other relevant information
```

## Feature Requests

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Proposed Solution**
How you envision the feature working

**Alternatives Considered**
Other solutions you've thought about

**Additional Context**
Mockups, examples, or references
```

## Areas for Contribution

### High Priority

- [ ] Add volumetric data support (.nii, .vtk files)
- [ ] Implement session replay functionality
- [ ] Add measurement tools (distance, angle)
- [ ] Improve mobile experience
- [ ] Add voice chat integration

### Medium Priority

- [ ] OAuth authentication (Google, GitHub)
- [ ] Advanced annotation types
- [ ] Export annotations as PDF report
- [ ] Session templates
- [ ] User roles and permissions

### Documentation

- [ ] Video tutorials
- [ ] API examples
- [ ] Deployment guides
- [ ] Architecture diagrams

### Performance

- [ ] Optimize 3D rendering for large models
- [ ] Implement progressive loading
- [ ] Add model compression
- [ ] Database query optimization

## Code Review Process

### For Reviewers

- Be constructive and respectful
- Focus on code quality and maintainability
- Test the changes locally
- Check for security issues
- Verify documentation is updated

### For Contributors

- Respond to feedback promptly
- Don't take criticism personally
- Ask questions if unclear
- Make requested changes
- Re-request review after updates

## Getting Help

- **Documentation**: Check `/docs` folder
- **Discord/Slack**: Join our community channel
- **GitHub Issues**: Ask questions
- **Email**: contact@scicollab.dev

## Recognition

Contributors will be recognized in:
- README.md Contributors section
- Release notes
- Project website

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to SciCollab! 🚀
