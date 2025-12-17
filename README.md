# Restaurant POS System

## Project Structure
- `backend`: Spring Boot application (Java 17)
- `frontend`: React.js application (Vite)

## Prerequisites
- Java 17+
- Maven
- Node.js & npm
- PostgreSQL (Database `posapp` must exist)

## Setup & Running

### 1. Database
Ensure PostgreSQL is running and create the database:
```sql
CREATE DATABASE posapp;
```
Check `application.properties` for credentials (defaults: postgres/admin).

### 2. Backend
Navigate to root `c:\POSapp` and run:
```bash
mvn spring-boot:run
```
The server will start on `http://localhost:8080`.
First run will create a default Super Admin:
- Email: `sujitgadekar26@gmail.com`
- Password: `Sujit@123`

### 3. Frontend
Navigate to `frontend` directory:
```bash
cd frontend
npm install  # (Already run during setup)
npm run dev
```
The application will start on `http://localhost:5173`.
Navigate to this URL to login.

## Features
- **Super Admin**: Manage Tenants, Manage All Users, Edit any Tenant.
- **Company Admin**: Manage own Tenant Settings, Manage Employees.
- **Employee**: View Dashboard, Profile (POS placeholder).
- **Security**: JWT Authentication.
