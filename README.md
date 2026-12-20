# SmartDuty

SmartDuty is an employee duty management application with a React/Vite frontend and a separate Express/Mongoose REST API. Employees register for their own accounts and see only their own schedules. Admin account creation is restricted by a server-side registration key.

## Requirements

- Node.js 20 or newer and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Configure and run the backend

1. Open a terminal in `smartduty/backend`.
2. Install packages:

   ```powershell
   npm install
   ```

3. Copy `.env.example` to `.env`. On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Edit `.env`:
   - Set `MONGODB_URI` to your local MongoDB URL or Atlas connection string.
   - Set `JWT_SECRET` to a long, random private value.
   - Set `ADMIN_REGISTRATION_KEY` to a private value that you share only with administrators.
   - Keep `CLIENT_ORIGIN=http://localhost:5173` for local development.
5. Start the API:

   ```powershell
   npm run dev
   ```

The API listens at `http://localhost:5000`. Check `http://localhost:5000/api/health` for the health response. Never commit `.env` or share its values.

## Configure and run the frontend

Open a second terminal in `smartduty/frontend`:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## First use

1. Register the first admin from the registration screen, select **Administrator**, and enter the `ADMIN_REGISTRATION_KEY` configured in the backend. The backend rejects admin registration if this key is not configured or does not match.
2. Share the app URL with employees so they can register employee accounts. An employee ID is generated automatically.
3. Sign in as an admin to add employee accounts, manage employee details and access, and create, update, and remove schedules. When adding an employee, provide them their initial password securely.
4. Employees sign in with their own credentials to view their current, upcoming, and previous duties.

There is no public role field: the API selects the employee role for employee registration, and the admin registration route verifies the private key before creating an admin. Deactivating an employee preserves their history and prevents sign-in. Duty endpoints scope employee reads to the authenticated employee.

## API overview

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public employee registration |
| POST | `/api/auth/login` | Employee login |
| POST | `/api/auth/admin/register` | Admin registration key required |
| POST | `/api/auth/admin/login` | Admin login |
| GET, PUT | `/api/auth/me` | Authenticated; view or update own name and mobile |
| GET, POST | `/api/employees` | Admin; list or create employee accounts |
| GET, PUT, DELETE | `/api/employees/:id` | Admin; read, update, or deactivate an employee |
| POST, GET | `/api/duties` | Admin create; admin or own employee list |
| GET | `/api/duties/my` | Employee's own schedule |
| GET, PUT, DELETE | `/api/duties/:id` | Admin; employees may read only their own |

`DELETE /api/employees/:id` deactivates the account instead of erasing employee or duty history.

## Build

From `smartduty/frontend`, run `npm run build`. The production static site is generated in `frontend/dist`; deploy it separately from the API and set `VITE_API_URL` to the deployed API base URL at build time. Configure the API's `CLIENT_ORIGIN` to the deployed frontend origin.
