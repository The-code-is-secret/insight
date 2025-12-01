# Security Policy

## Supported Versions

We release patches for security vulnerabilities. Which versions are eligible for receiving such patches depends on the CVSS v3.0 Rating:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to security@iiitm-insight.com (replace with actual security email).

You should receive a response within 48 hours. If for some reason you do not, please follow up via email to ensure we received your original message.

Please include the following information in your report:

* Type of issue (e.g., buffer overflow, SQL injection, cross-site scripting, etc.)
* Full paths of source file(s) related to the manifestation of the issue
* The location of the affected source code (tag/branch/commit or direct URL)
* Any special configuration required to reproduce the issue
* Step-by-step instructions to reproduce the issue
* Proof-of-concept or exploit code (if possible)
* Impact of the issue, including how an attacker might exploit the issue

## Preferred Languages

We prefer all communications to be in English.

## Security Update Process

1. **Report received**: Security team acknowledges receipt within 48 hours
2. **Verification**: Team verifies the vulnerability (2-5 days)
3. **Fix development**: Patch is developed and tested (1-2 weeks)
4. **Disclosure**: Security advisory is published
5. **Release**: Patched version is released

## Security Best Practices

### For Contributors

* Never commit sensitive data (API keys, passwords, tokens)
* Use environment variables for configuration
* Keep dependencies up to date
* Follow secure coding practices
* Run security scans before submitting PR

### For Deployment

* Change all default passwords
* Use strong JWT secrets (minimum 64 characters)
* Enable HTTPS/TLS in production
* Keep all services and dependencies updated
* Use environment-specific configurations
* Enable rate limiting
* Implement proper input validation
* Use prepared statements for database queries
* Sanitize user inputs
* Set up monitoring and alerts

### Database Security

* Use strong passwords for database users
* Restrict database access by IP
* Enable SSL for database connections
* Regular backups with encryption
* Principle of least privilege for database users

### API Security

* JWT token expiration (15 minutes for access tokens)
* Refresh token rotation
* Rate limiting on all endpoints
* CORS configuration
* Security headers (Helmet.js)
* Input validation on all endpoints
* SQL injection prevention
* XSS protection

## Known Security Considerations

### Authentication
- JWT tokens are stored in HTTP-only cookies
- Refresh tokens have longer expiration (7 days)
- Email verification required for new accounts
- Password strength requirements enforced

### File Upload
- File type validation
- File size limits enforced
- Virus scanning recommended for production
- Storage in isolated directory

### Rate Limiting
- Redis-backed rate limiting
- Different limits for different endpoint types
- IP-based tracking

## Security Testing

We recommend running the following security tests:

```bash
# NPM audit
npm audit

# OWASP Dependency Check
npm install -g owasp-dependency-check
owasp-dependency-check --scan ./

# Trivy container scanning
trivy image iiitm-server:latest
```

## Security Headers

The application implements the following security headers:

- `Strict-Transport-Security`
- `X-Frame-Options`
- `X-Content-Type-Options`
- `X-XSS-Protection`
- `Referrer-Policy`
- `Content-Security-Policy`

## Compliance

This project aims to comply with:

* OWASP Top 10 security risks mitigation
* JWT Best Current Practices
* Node.js Security Best Practices
* Express.js Security Best Practices

## Disclosure Policy

* Security issues will be disclosed responsibly
* Users will be notified of critical vulnerabilities
* Patch will be released before public disclosure
* Credit will be given to security researchers (if desired)

## Contact

For security concerns, please contact:
- Email: security@iiitm-insight.com
- Do not use public GitHub issues for security reports

Thank you for helping keep IIITM Insight and our users safe!
