# SRK Solar – Smart Solar Management & Customer Experience Platform

## 1. Project Overview

SRK Solar is a full-stack web application designed to simplify solar enquiry management, electricity bill analysis, solar recommendations, customer management and call-centre operations.

The platform provides a unified system for potential customers, management staff and call-centre employees.

## 2. Key Features

### Public Website
- Company information and solar solutions.
- Customer enquiry submission.
- Solar estimate interface.
- Electricity bill upload.

### AI Solar Advisor
- Electricity bill PDF upload.
- PDF text extraction.
- Structured electricity bill information extraction.
- Gemini API integration.
- Solar capacity and savings calculations.
- Fallback calculation engine when AI analysis is unavailable.

### Management Dashboard
- Existing customer management.
- Website enquiry management.
- Excel lead management.
- Call-centre performance monitoring.
- Call history and follow-up tracking.
- Customer installation, payment and service management.

### Call Centre Dashboard
- View assigned Excel leads.
- Access lead contact information.
- Record call activities.
- Track Interested, Not Interested and Callback Requested outcomes.

### Excel Lead Import
- Import Excel spreadsheets.
- Store imported lead records in MongoDB.
- Preserve original spreadsheet data.

## 3. Technology Stack

**Frontend:** React, Vite, Tailwind CSS, React Router.

**Backend:** Node.js, Express.js.

**Database:** MongoDB with Mongoose.

**AI Integration:** Google Gemini API.

**Document Processing:** pdf-parse.

**Excel Processing:** xlsx.

**Authentication:** JWT and bcryptjs.

**API Testing:** Bruno.

**Version Control:** Git.

## 4. System Architecture

The application follows a client-server architecture.

1. React frontend handles the user interface and asynchronous API requests.
2. Express backend provides REST API endpoints and business logic.
3. MongoDB stores customers, enquiries, leads, bills and call activities.
4. Gemini API is integrated for AI-powered electricity bill analysis.
5. The backend solar calculation engine provides preliminary estimates when AI analysis is unavailable.

## 5. Project Setup

### Prerequisites
- Node.js and npm.
- MongoDB.
- Google Gemini API key (for live AI analysis).

### Backend Setup

```bash
cd backend
npm install
```

Configure the backend `.env` file with the required environment variables.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## 6. Database

The application uses MongoDB.

Database name:

```text
srk_solar
```

MongoDB stores application data, including customer records, website enquiries, Excel leads, electricity bills and call activities.

## 7. AI Solar Recommendation

The AI Solar Advisor integrates Google's Gemini API for electricity bill analysis.

The application uses structured output to extract relevant electricity bill information.

When Gemini is unavailable, the system can use available PDF extraction results and its backend solar calculation engine to generate preliminary recommendations.

The fallback results are clearly identified as calculator-generated estimates rather than AI-generated results.

## 8. Security and Engineering Practices

- Environment variables for sensitive configuration.
- JWT-based authentication.
- Password hashing with bcryptjs.
- Backend request validation.
- Role-based access control.
- Server-side error handling.
- Git version control.
- `.gitignore` protection for secrets and generated files.

## 9. Project Objective

The objective of SRK Solar is to improve the solar customer journey by combining solar enquiry management, electricity bill analysis, preliminary solar recommendations and business operations in one platform.

**SRK Solar – Smart Energy. Better Tomorrow.**