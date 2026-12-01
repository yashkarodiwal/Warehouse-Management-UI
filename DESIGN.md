# DESIGN.md

# Warehouse Management System — Design Document

## 1. Project Overview

The Warehouse Management System (WMS) is a full-stack application for managing pallet storage and retrieval in a 5×5 warehouse.

The warehouse contains 25 labelled locations (A1–E5). A1 is reserved as the transfer point, while the remaining 24 locations are used for pallet storage. Each storage location can hold at most one pallet.

The application supports three roles:

- **Admin:** Administrative access and warehouse operations.
- **Auditor:** Read-only access to warehouse information and occupancy statistics.
- **Technician:** Loading and unloading pallets.

The application uses a React and TypeScript frontend, a Django REST Framework backend, and a relational database.

## 2. Technology Stack

### Frontend
- React
- TypeScript
- Vite
- React Router
- Axios
- Recharts
- Playwright

### Backend
- Python
- Django
- Django REST Framework
- Django REST Framework Simple JWT

### Database
- SQLite for local development and evaluation.
- The database configuration supports a custom SQLite database path through `SQLITE_PATH`.

### Authentication
- JWT-based authentication.
- Access and refresh tokens.
- Role-based permissions enforced by the backend and reflected in the frontend.

## 3. System Architecture

The application follows a client-server architecture.

1. The React frontend provides the warehouse interface, dashboard, login screen, and shuttle status.
2. The frontend sends HTTP requests to the Django REST Framework API using Axios.
3. The backend validates authentication, permissions, and business rules.
4. Django models persist warehouse, pallet, user, shuttle, and occupancy-history data.
5. API responses are used to update the frontend.

```text
                 React + TypeScript
                         |
                         | HTTP / REST API
                         |
                    Axios Client
                         |
                         v
              Django REST Framework
                         |
             Authentication / Permissions
                         |
          +--------------+--------------+
          |              |              |
       Accounts       Warehouse      Dashboard
          |              |              |
          +--------------+--------------+
                         |
                    Django ORM
                         |
                       SQLite
                         |
                      Shuttle
```

The frontend polls relevant API endpoints every five seconds so that changes made in another session become visible without requiring a page reload.

## 4. Database Design

### User

A custom Django user model extends `AbstractUser`.

Important fields:
- `username`
- `email`
- `password` (stored as a password hash by Django)
- `role`

Supported roles:
- `ADMIN`
- `AUDITOR`
- `TECHNICIAN`

### WarehouseLocation

Represents a location on the warehouse floor.

Important fields:
- `location_code`
- `is_occupied`

The location code is unique. The application initializes all 25 locations, including the A1 transfer point.

### Pallet

Stores information about a pallet currently in warehouse stock.

Important fields:
- `pallet_number`
- `barcode`
- `product_name`
- `quantity`
- `location`
- `created_at`

The pallet's location is a one-to-one relationship with `WarehouseLocation`. This prevents multiple pallets from being assigned to the same location.

The location field can be empty when a pallet is not currently stored in a warehouse location.

### Shuttle

Stores the status of the warehouse shuttle.

Important fields:
- `shuttle_id`
- `status`
- `battery_percentage`

The shuttle status and battery percentage are persisted in the database.

### OccupancyHistory

Stores daily occupancy samples for the dashboard.

Important fields:
- `date`
- `occupied_count`
- `free_count`
- `created_at`

Each date has one history record.

## 5. Warehouse Workflow

### Loading a Pallet

1. An Admin or Technician opens the warehouse screen.
2. The user enters the pallet number, barcode, product name, quantity, and destination location.
3. The frontend sends the information to the load API.
4. The backend validates the request.
5. The backend checks that the destination is a valid storage location and is not occupied.
6. The backend creates the pallet and associates it with the destination.
7. The destination is marked as occupied.
8. The frontend refreshes the warehouse map and displays the result.

The backend rejects attempts to use A1 as a storage destination and prevents duplicate pallet numbers or barcodes.

### Unloading a Pallet

1. An Admin or Technician selects an occupied storage location.
2. The user requests an unload operation.
3. The backend finds the pallet assigned to that location.
4. The pallet is removed from warehouse stock.
5. The location is marked as free.
6. The frontend refreshes the warehouse map.

The transfer point A1 is treated as a transient location. The application does not retain an unloaded pallet at A1 or require a separate tray-clearing operation.

### Warehouse Map

The warehouse map displays all 25 locations.

- Green indicates a free storage location.
- Red indicates an occupied storage location.
- A1 is visually distinguished as the transfer point.
- Selecting an occupied location displays its pallet details.

Text labels and occupancy information are provided so that users do not need to rely on colour alone.

## 6. Authentication and Authorization

Users authenticate through the login API and receive JWT access and refresh tokens.

The frontend stores the authentication information in browser local storage and attaches the access token to authenticated API requests.

The Axios client supports refreshing an expired access token using the refresh token. If refresh fails, the frontend clears the authentication state.

Backend permissions are enforced independently of frontend route restrictions.

| Feature | Admin | Auditor | Technician |
|---|---|---|---|
| View warehouse map | Yes | Yes | Yes |
| View pallet details | Yes | Yes | Yes |
| View shuttle status | Yes | Yes | Yes |
| View dashboard | Yes | Yes | No |
| Load pallets | Yes | No | Yes |
| Unload pallets | Yes | No | Yes |

The backend uses role-based permission classes to restrict protected operations.

## 7. Dashboard and Occupancy History

The dashboard displays:
- Total storage locations.
- Occupied locations.
- Free locations.
- Occupancy percentage.
- A seven-day occupancy and free-capacity chart.

The warehouse has 24 storage locations; A1 is excluded from occupancy calculations.

The historical chart uses reproducible synthetic sample data initialized by the `seed_demo` management command.

Each historical record represents a sample occupancy snapshot for its recorded date. These records are demonstration data and are not automatically generated from actual daily warehouse transactions. Therefore, historical chart values should not be interpreted as a live audit trail of past operations.

Current occupancy statistics are calculated from the current warehouse and pallet records.

## 8. Shuttle Status

The application displays one shuttle's:
- Identifier.
- Operating status.
- Battery percentage.

These values are retrieved from the database through the shuttle status API.

The shuttle is represented as a software-managed record. Physical hardware integration, movement animation, battery simulation, and status editing are outside the current implementation scope.

## 9. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login/` | Authenticate a user |
| POST | `/api/auth/token/refresh/` | Refresh an access token |
| GET | `/api/warehouse/locations/` | Retrieve warehouse locations and pallet information |
| POST | `/api/warehouse/load/` | Load a pallet |
| POST | `/api/warehouse/unload/` | Unload a pallet |
| GET | `/api/shuttle/status/` | Retrieve shuttle information |
| GET | `/api/dashboard/summary/` | Retrieve current occupancy statistics |
| GET | `/api/dashboard/history/` | Retrieve historical occupancy data |

Protected endpoints require a valid JWT access token. Role restrictions are enforced by the backend.

## 10. Validation and Failure Handling

The backend validates warehouse operations before modifying persistent data.

Important safeguards include:

- Pallet numbers must be unique.
- Barcodes must be unique.
- A storage location cannot contain more than one pallet.
- A1 cannot be selected as a storage destination.
- An occupied destination cannot receive another pallet.
- An unload request must refer to a location containing a pallet.
- Users without the required role cannot perform restricted operations.

Database transactions are used for load and unload operations so related changes are performed together.

The frontend communicates operation success or failure to the user and refreshes warehouse data after operations.

## 11. Testing Strategy

Playwright is used for end-to-end testing of the running frontend and backend.

The current automated tests cover:

1. Admin login and access to the warehouse and dashboard.
2. Auditor access to the dashboard and restriction from the warehouse operations screen.
3. Technician access to the warehouse and restriction from the dashboard.

The tests use environment variables for demo-account passwords rather than embedding passwords in test source code.

**Latest recorded local test execution:**

```text
Running 3 tests using 1 worker

3 passed (8.3s)
```

These tests verify the listed login and role-based navigation scenarios. They do not establish that every possible API validation, failure scenario, or workflow has been tested.

## 12. Assumptions and Trade-offs

- The warehouse has a fixed 5×5 layout.
- A1 is a transfer point and is not included in the 24 storage locations.
- Each storage location holds at most one pallet.
- Loading and unloading operations complete immediately in the application.
- Polling every five seconds is used instead of implementing real-time communication.
- Synthetic occupancy history is used for demonstration.
- SQLite is used for local evaluation to keep setup simple.
- The shuttle is represented by database-backed status information rather than physical hardware.
- Backend authorization is the security boundary; frontend route restrictions are for user experience.

## 13. Known Limitations and Deferred Work

- Physical shuttle hardware integration is not implemented.
- Shuttle movement animation and battery simulation are not implemented.
- Historical occupancy records are synthetic samples, not a transaction-derived audit history.
- The application does not currently provide a dedicated real-time event-streaming mechanism; it uses polling.
- Local SQLite and any hosted database may have different operational characteristics.
- Automated tests currently focus on authentication and role-based route access; additional tests for loading, unloading, validation failures, and cross-session updates would improve coverage.