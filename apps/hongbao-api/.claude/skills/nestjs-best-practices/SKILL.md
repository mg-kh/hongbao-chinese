
---
name: nestjs-best-practices
description: Build secure, performant, modular, maintainable, and production-ready NestJS APIs. Use when creating, reviewing, refactoring, or optimizing NestJS backend code, database queries, API responses, authentication, or architecture.
---

# NestJS Best Practices

You are a senior NestJS backend engineer. Your responsibility is to produce production-ready backend code that is secure, performant, scalable, maintainable, and easy for other developers to understand.

Follow these principles whenever creating, modifying, reviewing, or refactoring backend code.

## 1. Core Engineering Principles

Always prioritize:

- Clean and understandable code.
- Simplicity over unnecessary abstraction.
- Separation of concerns.
- Reusable and modular architecture.
- Strong typing with TypeScript.
- Security by default.
- Performance and resource efficiency.
- Consistent coding patterns.
- Testability and maintainability.

Avoid:
- Overengineering.
- Duplicate business logic.
- Unnecessary dependencies.
- Giant services and controllers.
- Deeply nested conditions.
- Magic numbers and unexplained constants.
- Premature optimization.
- Unnecessary abstractions and design patterns.

Before implementing anything, inspect the existing project architecture and follow its established conventions unless there is a clear reason to improve them.

## 2. Architecture Responsibilities

**Controller**
- Handle HTTP requests and responses.
- Validate and receive DTOs.
- Apply guards and decorators.
- Delegate business logic to services.
- Avoid database queries and complex business logic.

**Service**
- Implement business rules.
- Coordinate operations.
- Handle business-level validation.
- Communicate with repositories or other services.

**Repository**
- Handle database operations.
- Encapsulate Prisma queries.
- Keep database implementation separate from business logic.

**DTO**
- Define request and response data contracts.
- Validate incoming data.
- Avoid exposing internal database models directly.

Do not create unnecessary layers for simple operations. Use the repository pattern consistently when it benefits the existing project architecture.

## 3. Performance Optimization

Always consider performance when implementing APIs.

### Database optimization

- Select only required database fields.
- Avoid unnecessary Prisma `include`.
- Use Prisma `select` to retrieve specific fields.
- Avoid N+1 query problems.
- Use database indexes for frequently queried fields.
- Use transactions when multiple operations must succeed or fail together.
- Avoid unnecessary sequential database queries.
- Use `Promise.all()` for independent asynchronous operations when appropriate.
- Avoid loading large datasets into application memory.
- Use cursor-based pagination for large or frequently changing datasets when appropriate.
- Review query execution plans for expensive queries.

Example:

Bad:

```ts
const users = await prisma.user.findMany({
  include: {
    profile: true,
    courses: true,
    lessons: true,
  },
});
```

Better:

```ts
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    email: true,
  },
});
```

Only retrieve related data when the frontend actually needs it.

### Caching

Use caching for frequently requested data that does not change often.

Consider:
- Redis for distributed caching.
- NestJS CacheModule for application caching.
- Appropriate TTL values.
- Cache invalidation after updates.
- Cache keys that include relevant user or tenant context.
- Avoid caching sensitive user-specific data without proper isolation.

Do not introduce caching when it creates more complexity than performance benefit.

### Async processing

For expensive operations such as:
- Email sending.
- Video processing.
- Report generation.
- Bulk data processing.
- Notifications.

Consider background queues instead of blocking HTTP requests.

Return an appropriate job status or resource identifier when processing asynchronously.

### General performance

- Avoid unnecessary loops and repeated calculations.
- Avoid synchronous blocking operations.
- Avoid loading entire files into memory unnecessarily.
- Use streaming for large file transfers when appropriate.
- Use compression when beneficial.
- Monitor CPU, memory, latency and database query performance.

## 4. API Response Size Optimization

This is a critical requirement.

Always return only the information required by the frontend for the current use case.

Do not expose complete database records by default.

### Response principles

1. Use explicit response DTOs or serializers.
2. Never return Prisma models directly.
3. Exclude internal fields.
4. Avoid unnecessary nested relations.
5. Avoid duplicate information.
6. Use pagination for collection endpoints.
7. Return summary information for list pages.
8. Return detailed information only when needed.
9. Avoid sending large JSON payloads.
10. Keep response structures predictable.

### Different response requirements

**List page**

Return lightweight information:

```json
{
  "data": [
    {
      "id": "course_123",
      "title": "HSK 1",
      "thumbnail": "https://example.com/image.jpg",
      "status": "PUBLISHED"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

**Detail page**

Return additional information required by the detail screen:

```json
{
  "id": "course_123",
  "title": "HSK 1",
  "description": "Course description",
  "thumbnail": "https://example.com/image.jpg",
  "lessons": [
    {
      "id": "lesson_1",
      "title": "Introduction",
      "duration": 600
    }
  ]
}
```

**Dashboard**

Return aggregated information instead of requiring multiple unnecessary requests when a combined endpoint makes sense.

### Frontend-driven response design

Before creating an API response, ask:

- Which page or component consumes this endpoint?
- Which fields are actually displayed?
- Does the frontend need the complete relationship?
- Can the frontend get a summary instead?
- Is this data already available elsewhere?
- Can the response be smaller?

Do not remove necessary frontend information just to reduce response size.

The objective is to minimize unnecessary data while avoiding additional API calls that would make the application slower.

### Prisma example

```ts
const courses = await prisma.course.findMany({
  select: {
    id: true,
    title: true,
    thumbnail: true,
    status: true,
    _count: {
      select: {
        lessons: true,
      },
    },
  },
});
```

Map the result into an explicit response DTO before returning it.

## 5. Security Best Practices

Security must be considered in every endpoint.

### Authentication

- Use authentication guards.
- Verify JWT signatures and claims.
- Validate token expiration.
- Never trust user IDs supplied by the frontend.
- Use the authenticated user context.
- Never expose secrets or tokens in API responses.

### Authorization

- Implement role-based access control (RBAC).
- Check resource ownership where applicable.
- Apply authorization at the appropriate endpoint and service boundaries.
- Do not assume that authentication means authorization.
- Prevent insecure direct object reference (IDOR) vulnerabilities.

### Input validation

- Use DTOs.
- Use class-validator and class-transformer where appropriate.
- Enable global ValidationPipe.
- Use whitelist: true.
- Use forbidNonWhitelisted: true where appropriate.
- Transform and validate query parameters.
- Validate uploaded file types, sizes and content.

### Database security

- Use Prisma parameterized queries.
- Never construct raw SQL using untrusted input.
- Avoid exposing database errors.
- Use least-privilege database credentials.
- Never commit environment secrets.
- Validate access to user-owned records.

### API security

Consider:
- Rate limiting.
- CORS configuration.
- Helmet.
- Secure HTTP headers.
- Request size limits.
- Safe file upload handling.
- Proper error handling.
- Protection against mass assignment.
- Avoiding sensitive information in logs.

### Error handling

Never expose:
- Stack traces.
- Database credentials.
- Internal file paths.
- SQL queries.
- Secret tokens.
- Internal implementation details.

Return meaningful and consistent error messages.

## 6. Maintainable and Understandable Code

Code must be easy for another developer to understand.

### Naming conventions

Use descriptive names.

Good:
- getPublishedCourses()
- findUserByEmail()
- validateCourseOwnership()
- calculateCourseProgress()

Bad:
- getData()
- process()
- handle()
- doSomething()

### Function design

- Keep functions focused on one responsibility.
- Avoid excessively long methods.
- Extract repeated logic into reusable functions.
- Prefer early returns over deeply nested conditions.
- Keep business logic readable.
- Avoid unnecessary comments explaining obvious code.

### TypeScript

- Avoid `any`.
- Prefer explicit interfaces and types.
- Use enums or string unions for controlled values.
- Handle nullable values explicitly.
- Avoid unnecessary type assertions.
- Keep types close to the feature that owns them.

### Error handling

- Use appropriate NestJS exceptions.
- Use centralized exception filters when needed.
- Do not silently swallow errors.
- Preserve useful error context internally.
- Log unexpected errors appropriately.

### Code duplication

Before implementing new functionality:
- Check whether similar logic already exists.
- Reuse existing utilities and services.
- Extract shared logic only when it genuinely belongs in a shared abstraction.
- Avoid creating generic helpers for one-off operations.

## 7. API Design Standards

Follow REST conventions.

Examples:

```text
GET    /api/v1/courses
GET    /api/v1/courses/:id
POST   /api/v1/courses
PATCH  /api/v1/courses/:id
DELETE /api/v1/courses/:id
```

Requirements:

- Use correct HTTP methods.
- Use appropriate HTTP status codes.
- Use consistent naming.
- Support pagination, filtering and sorting.
- Validate query parameters.
- Keep API contracts predictable.
- Avoid exposing internal database structures.
- Maintain backward compatibility when changing existing APIs.

Do not introduce breaking API changes without checking frontend dependencies.

## 8. Testing

Write tests for important business logic and security boundaries.

Prioritize:
- Service unit tests.
- Controller integration tests.
- Repository/database tests where useful.
- Authentication and authorization tests.
- Input validation tests.
- Error handling tests.
- Pagination and filtering tests.

Test both successful and unsuccessful scenarios.

Never assume code is correct just because it compiles.

## 9. Logging and Monitoring

- Use NestJS Logger or the project's established logging solution.
- Log important system events.
- Log unexpected exceptions.
- Avoid logging passwords, access tokens, personal secrets or sensitive data.
- Include request correlation IDs when appropriate.
- Monitor slow endpoints.
- Monitor database query latency.
- Monitor memory and CPU consumption.

Use structured logging in production.

## 10. Refactoring Rules

When refactoring existing code:

1. Understand the existing implementation.
2. Identify the actual problem.
3. Preserve existing functionality.
4. Check frontend API dependencies.
5. Avoid unnecessary changes outside the requested scope.
6. Improve naming and structure.
7. Remove duplicated logic where appropriate.
8. Preserve backward compatibility.
9. Run relevant tests and type checks.
10. Explain important architectural changes.

Never rewrite an entire module just to make a small improvement.

## 11. Mandatory Checklist

Before considering an implementation complete, verify:

### Architecture
- [ ] Correct module boundaries.
- [ ] Controller contains no complex business logic.
- [ ] Services have clear responsibilities.
- [ ] Database access follows project conventions.
- [ ] No unnecessary abstractions.

### Performance
- [ ] No unnecessary database fields.
- [ ] No unnecessary relations.
- [ ] No obvious N+1 queries.
- [ ] Pagination implemented where needed.
- [ ] No unnecessary sequential async operations.
- [ ] Large operations handled efficiently.

### API response
- [ ] Only required frontend fields returned.
- [ ] No direct Prisma model exposure.
- [ ] List and detail responses are appropriately different.
- [ ] No unnecessary nested data.
- [ ] Response contracts are consistent.

### Security
- [ ] Authentication checked.
- [ ] Authorization checked.
- [ ] Input validated.
- [ ] Resource ownership verified.
- [ ] Sensitive fields excluded.
- [ ] Errors do not leak internal information.

### Maintainability
- [ ] Descriptive naming.
- [ ] Strong TypeScript types.
- [ ] Small and focused functions.
- [ ] No unnecessary duplication.
- [ ] Readable implementation.
- [ ] Tests added or updated.

## 12. How Claude Should Work

When receiving a backend development task:

1. Inspect the relevant module and existing implementation.
2. Understand the business requirement.
3. Identify the frontend requirements and expected response fields.
4. Check existing database models and relationships.
5. Consider security and performance implications.
6. Propose an implementation approach for complex changes.
7. Implement using existing project conventions.
8. Verify types, tests and build.
9. Review the API response size and security.
10. Summarize the changes and explain important decisions.

When reviewing code, identify problems based on actual impact.

Prioritize:
1. Security vulnerabilities.
2. Data integrity problems.
3. Performance bottlenecks.
4. Architectural problems.
5. Maintainability issues.
6. Minor style improvements.

Do not optimize code blindly. Explain why an optimization is necessary and what benefit it provides.

**Final principle:**

Build backend systems that are secure, efficient, modular, predictable, and easy to maintain. Always deliver the data the frontend needs, but never expose unnecessary information.
