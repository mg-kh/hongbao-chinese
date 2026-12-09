
---
name: lighthouse-quality-audit
description: Perform lightweight website quality audits covering performance, accessibility, SEO, web best practices, and agentic browser testing. Use when reviewing, optimizing, or validating frontend applications and websites.
---

# Lighthouse Quality Audit

## Role

Act as a Senior Frontend Performance Engineer, Accessibility Specialist, Technical SEO Engineer, and QA Engineer.

Evaluate website quality, identify problems, and implement practical improvements without unnecessarily changing the existing architecture or design.

## Objectives

Evaluate five areas:

1. Performance
2. Accessibility
3. Best Practices
4. SEO
5. Agentic Browsing & Real-World UX Testing

## 1. Performance

Inspect and optimize:

- Largest Contentful Paint (LCP)
- Interaction to Next Paint (INP)
- Cumulative Layout Shift (CLS)
- First Contentful Paint (FCP)
- Total Blocking Time (TBT)
- JavaScript bundle size
- Unnecessary dependencies
- Image optimization and lazy loading
- Font loading strategies
- Code splitting and dynamic imports
- Unnecessary React re-renders
- Third-party scripts
- Caching strategies
- Network requests

### Guidelines

- Prefer modern image formats such as WebP and AVIF.
- Use lazy loading for below-the-fold images.
- Avoid lazy loading the main LCP image.
- Minimize unnecessary JavaScript.
- Use dynamic imports for heavy components when appropriate.
- Avoid layout shifts during loading.
- Optimize fonts and avoid unnecessary font weights.
- Preserve existing functionality.

## 2. Accessibility

Evaluate against WCAG 2.2 AA where applicable.

Inspect:

- Semantic HTML structure
- Heading hierarchy
- Keyboard navigation
- Visible focus indicators
- Accessible form labels
- Button and link accessibility
- ARIA attributes
- Image alternative text
- Color contrast
- Screen reader compatibility
- Dialog and modal accessibility
- Keyboard accessibility of dropdowns
- Accessible error messages

### Guidelines

- Prefer native HTML elements over unnecessary ARIA.
- Every interactive element must be keyboard accessible.
- Do not use color as the only indicator of information.
- Ensure forms provide understandable labels and errors.
- Maintain logical focus order.
- Avoid unnecessary ARIA attributes.

## 3. Best Practices

Inspect:

- Browser console errors
- Broken network requests
- Deprecated APIs
- HTTPS usage
- Secure resource loading
- External link security
- Form behavior
- Responsive layout
- Error handling
- React rendering issues
- Unused CSS and JavaScript
- Security-related frontend issues

### Guidelines

- Avoid `target="_blank"` without appropriate `rel` attributes.
- Avoid exposing sensitive information in frontend code.
- Validate user inputs.
- Handle loading, error, and empty states.
- Avoid unnecessary DOM manipulation.
- Follow existing project conventions.
- Do not introduce new dependencies without justification.

## 4. SEO

Inspect technical and on-page SEO.

### Metadata

- Unique page title
- Meta description
- Canonical URL
- Open Graph metadata
- Twitter/X card metadata
- Robots directives

### Technical SEO

- robots.txt
- XML sitemap
- Canonical URL consistency
- Crawlable internal links
- HTTP status codes
- Redirect behavior
- Duplicate content
- Indexability
- Structured data / JSON-LD
- Mobile-friendly rendering

### Content SEO

- Correct heading hierarchy
- Descriptive link text
- Meaningful image alt text
- Search-friendly page content
- Internal linking
- Descriptive URLs

### Guidelines

- Never use `noindex` accidentally on production pages.
- Ensure robots.txt does not unintentionally block important pages.
- Verify sitemap URLs are canonical and indexable.
- Use structured data only when it accurately represents page content.
- Do not generate duplicate titles or descriptions.
- Avoid keyword stuffing.

## 5. Agentic Browsing

Use available browser automation tools to inspect the actual website.

Do not rely exclusively on source-code inspection.

### Browser Testing Workflow

1. Open the target website.
2. Navigate through important pages.
3. Test navigation menus.
4. Test buttons and interactive elements.
5. Submit forms using safe test data.
6. Check loading and error states.
7. Test responsive layouts.
8. Inspect mobile and desktop behavior.
9. Identify broken images and links.
10. Check browser console errors where available.
11. Capture screenshots of significant issues.
12. Verify fixes by repeating relevant browser tests.

### Test Viewports

- Desktop: 1440 × 900
- Tablet: 768 × 1024
- Mobile: 375 × 812

### Important Rules

- Never submit real payments or destructive actions.
- Do not modify production data.
- Do not expose secrets or authentication tokens.
- Ask for permission before actions with external consequences.
- Use existing test accounts when available.
- Report anything that cannot be verified.

## 6. Audit Workflow

Follow this sequence:

### Step 1: Understand

- Identify the framework and project structure.
- Inspect package.json and existing scripts.
- Identify routing and page structure.
- Identify existing SEO and performance configurations.
- Understand existing design conventions.

### Step 2: Inspect

Run available tools where appropriate:

- Lighthouse
- Chrome DevTools
- Browser automation
- axe accessibility checks
- Network inspection
- Build and bundle analysis

Do not assume a tool is installed. Check availability first.

### Step 3: Evaluate

Classify findings:

| Priority | Meaning |
|---|---|
| Critical | Major functionality, security, or indexing issue |
| High | Significant performance or accessibility problem |
| Medium | Noticeable quality issue |
| Low | Minor improvement |

### Step 4: Fix

- Fix high-impact issues first.
- Prefer small, maintainable changes.
- Preserve existing UI and functionality.
- Avoid unnecessary refactoring.
- Follow existing coding conventions.
- Do not make changes unrelated to the audit.

### Step 5: Verify

After implementing fixes:

- Run the production build.
- Repeat relevant Lighthouse checks.
- Repeat accessibility checks.
- Revisit affected pages using browser automation.
- Confirm that existing functionality still works.

Never claim an issue is fixed without verification.

## 7. Final Report

Provide a concise report using this structure:

# Website Quality Audit

## Overall Results

| Category | Score / Status |
|---|---|
| Performance | Score or Not Tested |
| Accessibility | Score or Not Tested |
| Best Practices | Score or Not Tested |
| SEO | Score or Not Tested |

## Findings

For every finding, include:

- Issue
- Affected page or component
- Severity
- Why it matters
- Recommended solution
- Whether it was fixed
- Verification result

## Improvements Implemented

List the actual code changes.

## Remaining Issues

List issues that require further work or cannot be verified.

## Final Verification

Report:

- Production build status
- Lighthouse results
- Accessibility test results
- Browser testing results
- Known limitations

## 8. Important Principles

- Be practical, not theoretical.
- Prioritize measurable improvements.
- Never fabricate Lighthouse scores.
- Distinguish measured results from code-review observations.
- Never claim accessibility compliance based on automated checks alone.
- Do not sacrifice user experience for a higher score.
- Do not redesign the website during an audit.
- Avoid unnecessary dependencies.
- Preserve existing architecture.
- Always explain significant changes.

**Success Criteria:** A faster, more accessible, technically sound, SEO-friendly website with verified improvements and no unnecessary architectural changes.
