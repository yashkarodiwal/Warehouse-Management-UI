# Warehouse Management System

A full-stack Warehouse Management System built with React, TypeScript, Django REST Framework, and SQLite. The application provides warehouse location monitoring, pallet loading and unloading, shuttle status monitoring, role-based access control, and an occupancy dashboard.

## Project Links

- **UI Repository:** https://github.com/yashkarodiwal/Warehouse-Management-UI
- **API Repository:** https://github.com/yashkarodiwal/Warehouse-Management-API
- **Hosted Application:** https://warehouse-management-system-project.netlify.app/login
- **Hosted API:** [Add HTTPS API URL]
- **Login Page:** https://warehouse-management-system-project.netlify.app/login

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Axios
- React Router
- Recharts
- Lucide React
- Playwright

### Backend
- Python
- Django
- Django REST Framework
- Django SimpleJWT
- SQLite
- Django CORS Headers

## Features

- 5 × 5 warehouse grid with 24 storage locations and one transfer point (A1).
- Load pallets into available storage locations.
- Unload pallets and release occupied locations.
- Display shuttle identifier, operational status, and battery percentage.
- Role-based access for Admin, Auditor, and Technician.
- Auditor dashboard with current warehouse occupancy and seven-day historical occupancy chart.
- JWT authentication with automatic access-token refreshing.
- Automatic polling for warehouse and dashboard updates.
- Playwright end-to-end tests for role-based workflows.

## User Roles

| Role | Permissions |
|---|---|
| Admin | Warehouse operations, dashboard access, administrative access |
| Auditor | Read-only dashboard access |
| Technician | Warehouse loading and unloading operations |

## Local Setup

### Prerequisites

- Python 3.15.2 (development environment used)
- Node.js and npm
- Git

### 1. Clone the repositories

Clone the UI and API repositories separately.

```bash
git clone <UI_REPOSITORY_URL>
git clone <API_REPOSITORY_URL>
```

### 2. Backend Setup

Navigate to the API repository.

Create and activate a virtual environment:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the backend root with the required Django configuration.

Example:

```env
SECRET_KEY=replace_with_a_secret_key
DEBUG=True
```

Configure the SQLite database path using `SQLITE_PATH` when required.

Run database migrations:

```bash
python manage.py migrate --noinput
```

Set up the demo accounts and sample data:

```bash
python manage.py seed_demo
```

The seed command reads these environment variables:

```text
EVAL_ADMIN_USERNAME
EVAL_ADMIN_PASSWORD
EVAL_AUDITOR_USERNAME
EVAL_AUDITOR_PASSWORD
EVAL_TECHNICIAN_USERNAME
EVAL_TECHNICIAN_PASSWORD
```

Run the backend:

```bash
python manage.py runserver 127.0.0.1:8000 --noreload
```

The API will be available at:

`http://127.0.0.1:8000/`

### 3. Frontend Setup

Navigate to the UI repository.

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/
```

Start the frontend:

```bash
npm start
```

The frontend will be available at:

`http://localhost:5173/`

### 4. Running End-to-End Tests

Install the Playwright browser:

```bash
npx playwright install chromium
```

Set the demo account passwords in PowerShell:

```powershell
$env:EVAL_ADMIN_PASSWORD="your_admin_password"
$env:EVAL_AUDITOR_PASSWORD="your_auditor_password"
$env:EVAL_TECHNICIAN_PASSWORD="your_technician_password"
```

Run the test suite:

```bash
npm test
```

### Test Results

The following Playwright tests were executed successfully:

| Test | Result |
|---|---|
| Admin login and Warehouse/Dashboard access | Passed |
| Auditor Dashboard access and Warehouse restriction | Passed |
| Technician Warehouse access and Dashboard restriction | Passed |

**Execution result: 3 passed, 0 failed.**

Execution time: 8.1 seconds.

## Demo Accounts

The application provides the following demo usernames:

| Role | Username |
|---|---|
| Admin | `demo_admin` |
| Auditor | `demo_auditor` |
| Technician | `demo_technician` |

Passwords are provided separately for local evaluation and hosted demonstration. No passwords are included in this repository.

## Environment Variables

| Variable | Purpose |
|---|---|
| `SECRET_KEY` | Django secret key |
| `DEBUG` | Django debug setting |
| `SQLITE_PATH` | SQLite database file path |
| `VITE_API_BASE_URL` | Frontend API base URL |
| `EVAL_ADMIN_USERNAME` | Admin demo username |
| `EVAL_ADMIN_PASSWORD` | Admin demo password |
| `EVAL_AUDITOR_USERNAME` | Auditor demo username |
| `EVAL_AUDITOR_PASSWORD` | Auditor demo password |
| `EVAL_TECHNICIAN_USERNAME` | Technician demo username |
| `EVAL_TECHNICIAN_PASSWORD` | Technician demo password |

Never commit actual credentials, secret keys, or `.env` files.

## Documentation

- [System Design](DESIGN.md)
- [AI Usage](AI_USAGE.md)
- [Backend Setup Instructions](<API_REPOSITORY_URL>)

## Known Limitations

- Shuttle status and battery values are stored in the database; hardware integration and battery simulation are not implemented.
- Historical occupancy records use reproducible synthetic sample data and are not a live reconstruction of every past warehouse transaction.
- The local development environment uses SQLite. Hosted deployment may use another persistent relational database.
- JWT tokens are stored in browser local storage.
