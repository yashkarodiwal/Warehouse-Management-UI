# AI_USAGE.md

# AI Usage and Verification

## 1. AI Tools Used

ChatGPT was used as an AI-assisted development tool during the implementation of the Warehouse Management System.

## 2. Areas Where AI Assistance Was Used

AI assistance was used for:

- **Project planning:** Understanding the assessment requirements and planning the frontend, backend, database, and application workflows.
- **Backend development:** Assistance with Django REST Framework APIs, JWT authentication, role-based permissions, serializers, and database models.
- **Frontend development:** Assistance with React and TypeScript components, routing, API integration, dashboard implementation, and user management.
- **Debugging:** Understanding and resolving implementation errors during development.
- **Testing:** Designing Playwright end-to-end tests for authentication and role-based access.
- **Documentation:** Preparing the project design, setup instructions, and technical documentation.

## 3. Verification Performed

AI-generated suggestions and code were reviewed and tested during development.

Verification included:

- Running Django's system checks.
- Running database migrations and the demo-data initialization command.
- Testing authentication and API endpoints using Postman.
- Checking backend role-based permissions for Admin, Auditor, and Technician accounts.
- Testing warehouse loading and unloading operations.
- Verifying dashboard occupancy statistics and historical chart rendering.
- Testing shuttle status retrieval.
- Testing Admin user creation, role changes, password resets, and account deactivation.
- Running the frontend production build successfully.
- Executing Playwright end-to-end tests against the running frontend and backend.

## 4. Automated Test Results

The following three Playwright tests were executed successfully:

1. Admin can log in and access the warehouse and dashboard.
2. Auditor can access the dashboard but cannot access the warehouse operations screen.
3. Technician can access the warehouse but cannot access the dashboard.

Latest recorded result:

```text
Running 3 tests using 1 worker

3 passed (8.3s)
```

## 5. Human Review and Ownership

AI assistance was used to support development, but the implementation was run and verified in the local development environment.

The project implementation, configuration, testing, and final submission are the candidate's responsibility.

The candidate is responsible for understanding the code, explaining the architecture and design decisions, and diagnosing or modifying the application when required.

## 6. Known Gaps

The current automated Playwright suite focuses on authentication and role-based navigation. Additional automated coverage for warehouse operations, user management, validation failures, and cross-session updates would improve test coverage.

The historical occupancy data is synthetic, and the shuttle does not integrate with physical hardware.