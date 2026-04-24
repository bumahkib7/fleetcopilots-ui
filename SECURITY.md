# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to: [security@fleetcopilots.com](mailto:security@fleetcopilots.com)

You should receive a response within 48 hours. If for some reason you do not, please follow up via email to ensure we received your original message.

Please include the following information:

- Type of issue (e.g., buffer overflow, SQL injection, cross-site scripting, etc.)
- Full paths of source file(s) related to the manifestation of the issue
- The location of the affected source code (tag/branch/commit or direct URL)
- Any special configuration required to reproduce the issue
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the issue, including how an attacker might exploit it

## Security Best Practices

This project follows these security practices:

### Code Security

- Strict TypeScript with no `any` types
- ESLint security rules enabled
- Regular dependency updates
- Automated vulnerability scanning

### Authentication & Authorization

- Secure token storage
- HTTP-only cookies for sensitive data
- CSRF protection
- Rate limiting on authentication endpoints

### Data Protection

- Input validation using Zod schemas
- XSS prevention through React's built-in escaping
- SQL injection prevention through parameterized queries
- Sensitive data encryption at rest and in transit

### Infrastructure

- HTTPS only in production
- Security headers (CSP, HSTS, X-Frame-Options)
- Regular security audits
- Containerized deployment

## Disclosure Policy

When we receive a security bug report, we will:

1. Confirm the problem and determine affected versions
2. Audit code to find similar problems
3. Prepare fixes for all supported versions
4. Release patches as soon as possible

## Comments on this Policy

If you have suggestions on how this process could be improved, please submit a pull request.
