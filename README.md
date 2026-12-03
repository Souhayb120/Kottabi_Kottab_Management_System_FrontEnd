# Kottabi — Quranic School Management Frontend

Kottabi is a React frontend for managing a Quranic school (*Kottab*).

It provides a simple interface for students, teachers, attendance, Quran memorization progress, competitions, and AI-generated student reports.

> This repository contains the **frontend application**.  
> The backend is available here:  
> [Kottabi Backend](https://github.com/Souhayb120/Kottabi_Kottab_Management_System_BackEnd)

## Features

- Secure login with JWT authentication
- Role-based navigation
- Dashboard with application statistics
- Student management
- Teacher management
- Attendance management
- Quran memorization progress tracking
- Competition management
- Participation management
- AI student report generation
- PDF report download
- Pagination, sorting, and filtering
- Form validation
- Toast notifications
- Arabic and French internationalization
- Responsive interface

## Tech Stack

- **React 19** + **Vite** (each page is lazy-loaded)
- **React Router**
- **Axios**
- **React Hook Form** (built-in validation rules)
- **i18next / react-i18next** (Arabic RTL and French, translations in `src/locales/`)
- **React Toastify**
- **Tailwind CSS 4**
- **Font Awesome icons** (rendered as inline SVG, no runtime)
- **JWT Decode**

## Quick Start

### Prerequisites

Make sure you have:

- Node.js
- npm
- The Kottabi backend running

### 1. Clone the Repository

```bash
git clone https://github.com/Souhayb120/Kottabi_Kottab_Management_System_FrontEnd.git
cd Kottabi_Kottab_Management_System_FrontEnd
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

The application is available by default at:

```text
http://localhost:5173
```

## Backend Connection

The frontend communicates with the Kottabi Spring Boot REST API using Axios.

Make sure the backend is running before using protected application features.

Typical local backend URL:

```text
http://localhost:8080
```

When the backend is running with Docker:

```text
http://localhost:8081
```

Update the Axios API configuration if your backend uses a different URL.

## Authentication

Users authenticate through the login page.

After successful authentication, the JWT is used to access protected backend resources.

```http
Authorization: Bearer <token>
```

The application supports these roles:

- `ADMIN`
- `ENSEIGNANT`
- `ELEVE`

### Registration

There is **no public registration page in the frontend**.

This is intentional because the current backend registration endpoint can create privileged users. Exposing it publicly could allow unauthorized users to register with administrative privileges.

Account creation is therefore kept under controlled backend/admin workflows.

## Main Pages

The application includes interfaces for:

- Dashboard
- Students
- Teachers
- Attendance
- Quran progress
- Competitions
- Participations
- AI reports
- User profile
- Login

## Project Screenshots

### Login

![Kottabi Login](docs/loginScreen.png)

### Dashboard

![Kottabi Dashboard](docs/dashboard.png)

### Students

![Kottabi Students](docs/eleves.png)

### AI Report Generator

![Kottabi AI Report Generator](docs/rapportAI.png)

## Project Structure

```text
src/
├── api/          # Axios instance (token + global 401/403 handling)
├── components/   # Layout, modal, pagination, small UI primitives
├── hooks/        # usePagedList, useOptions
├── lib/          # Icons and formatting helpers
├── locales/      # ar.json, fr.json
├── pages/        # One file per route
├── services/     # AuthService (JWT)
├── App.jsx       # Routes
└── main.jsx      # Entry point
```

## Forms and Validation

Forms are built with React Hook Form and its built-in validation rules.

## Internationalization

Kottabi uses `i18next` and `react-i18next` for multilingual support, including Arabic and French.

## Notifications

React Toastify is used for user feedback such as successful actions and API errors.

## Available Scripts

Start development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run the linter:

```bash
npm run lint
```

## Docker

The repository includes a `Dockerfile` and `nginx.conf`.

Build the frontend image:

```bash
docker build -t kottabi-frontend .
```

Run it:

```bash
docker run -p 80:80 kottabi-frontend
```

Then open:

```text
http://localhost
```

## Related Repository

Backend:

[Kottabi Kottab Management System — Backend](https://github.com/Souhayb120/Kottabi_Kottab_Management_System_BackEnd)

## Author

**Souhayb Hadi**  
Full-Stack Developer — Java / Spring Boot / React

GitHub: [Souhayb120](https://github.com/Souhayb120)

## License

This project is currently intended for educational and portfolio purposes.
