# PRELIMINARY MINI PROJECT REPORT

## Title
**InsightSync - Unified Performance Dashboard (MERN)**

## Academic Year
**2025-26**

## Submitted By
- Student Name 1 - PRN: __________
- Student Name 2 - PRN: __________
- Student Name 3 - PRN: __________
- Student Name 4 - PRN: __________

## Under the Guidance of
**Prof. Shailesh B. Galande**

## Department
Department of Computer Engineering  
Pimpri Chinchwad College of Engineering, Nigdi, Pune

---

## Certificate (Draft Text)
This is to certify that the mini project titled **"InsightSync - Unified Performance Dashboard (MERN)"** has been successfully carried out for Full Stack Development Laboratory and submitted by the above students under the guidance of **Prof. Shailesh B. Galande** in partial fulfillment of the requirements of Third Year B.Tech. (Computer Engineering), Academic Year 2025-26.

---

## Abstract
InsightSync is a full-stack MERN web application that centralizes marketing performance tracking into a single dashboard. The system solves fragmentation across analytics, ads, CRM, and spreadsheet tools by offering unified metrics, trend analytics, report generation, integration status control, notification management, and user profile preferences.  
The frontend is developed in React with Tailwind CSS for responsive UI, while the backend is built using Node.js, Express, MongoDB, and JWT-based authentication. Data validation is enforced through Zod schemas and API errors are normalized through centralized middleware. The project demonstrates practical implementation of secure REST APIs, role-based profile data handling, and modular service architecture suitable for real-world analytics workflows.

---

## Index
1. Introduction  
2. Project Design  
3. Module Description  
4. Results and Discussion  
5. Conclusion and References  
6. Annexure

---

# Chapter 1: Introduction

## 1.1 Problem Statement
Marketing and business teams often use multiple disconnected tools such as Google Analytics, Meta Ads, CRM platforms, and spreadsheets. This causes:
- scattered KPIs
- delayed decision-making
- inconsistent reporting
- poor visibility into integration and sync health

There is a need for a unified platform that provides one view of core performance metrics and operational status.

## 1.2 Project Idea
Develop a centralized web dashboard that:
- authenticates users securely
- displays key metrics and trend analytics
- manages reports with downloadable output links
- tracks third-party integration status
- handles notification flows and profile preferences

## 1.3 Motivation
- Reduce manual effort in switching between tools.
- Improve speed and quality of performance review.
- Demonstrate complete full-stack development using modern web technologies.

## 1.4 Scope
- User registration/login/logout using JWT.
- Dashboard KPIs, analytics chart, reports, integrations, notifications, settings.
- REST API-based modular backend with MongoDB.
- Validation and error handling for production-style robustness.

Out of scope:
- Real external OAuth integrations (GA4/Meta/CRM are represented with managed status simulation).
- Role-based access segregation beyond profile role metadata.

## 1.5 Literature Survey / Requirement Analysis
### Existing Approaches
- Standalone analytics tools focus on one data source only.
- Spreadsheet-driven reports are flexible but manual and error-prone.
- Enterprise BI tools are powerful but heavy for mini-project scale.

### Derived Requirements
Functional requirements:
- FR1: User must register/login and fetch own profile.
- FR2: User must view dashboard metrics and recent notifications.
- FR3: User must access analytics points in date range.
- FR4: User must generate and list reports.
- FR5: User must connect/disconnect/resync integrations.
- FR6: User must mark notifications as read.
- FR7: User must update profile and preferences.

Non-functional requirements:
- NFR1: Secure authentication and protected APIs.
- NFR2: Input validation and predictable error responses.
- NFR3: Responsive UI for desktop and mobile.
- NFR4: Maintainable modular code structure.

---

# Chapter 2: Project Design

## 2.1 Hardware and Software Requirements
### Hardware
- Processor: Intel i3 or above
- RAM: 8 GB minimum
- Storage: 2 GB free space
- Internet: Required for package installation

### Software
- OS: Windows 10/11 (or Linux/macOS equivalent)
- Node.js: v18+ recommended
- npm: v9+ recommended
- MongoDB: Local instance (`mongodb://127.0.0.1:27017/insightsync`)
- Browser: Chrome/Edge/Firefox
- IDE: VS Code

### Tech Stack
- Frontend: React, Vite, Tailwind CSS, Lucide icons
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Security and Middleware: JWT, bcryptjs, helmet, cors, express-rate-limit, cookie-parser, morgan
- Validation: Zod

## 2.2 System Architecture
```text
User (Browser)
   |
   v
React + Tailwind Frontend (client)
   |
   | HTTP (Bearer JWT)
   v
Express API Layer (/api/v1)
   |
   +--> Auth Controller ------> User Model
   +--> Dashboard Controller -> Metric/Integration/Notification Models
   +--> Analytics Controller -> AnalyticsPoint Model
   +--> Reports Controller ---> Report Model
   +--> Integrations Controller -> Integration + Notification Models
   +--> Profile Controller ---> User Model
   |
   v
MongoDB Database
```

## 2.3 Dataset / Database Design
Main collections:
- `users`: credentials, role, avatar, preferences
- `metrics`: KPI tiles per user
- `analyticspoints`: revenue and users by date
- `reports`: report metadata and download URL
- `integrations`: provider, status, last sync
- `notifications`: user alerts and read status

Key design constraints:
- Unique user email
- Unique metric label per user
- Unique provider per user integration
- Unique analytics date per user

## 2.4 API Design Summary
API prefix: `/api/v1`
- Auth: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`
- Dashboard: `GET /dashboard`
- Analytics: `GET /analytics`
- Reports: `GET /reports`, `POST /reports`
- Integrations: `GET /integrations`, `PATCH /integrations/:id`
- Notifications: `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`
- Profile: `GET /profile`, `PUT /profile`

## 2.5 Hours Estimation
| Activity | Estimated Hours | Actual Hours |
|---|---:|---:|
| Requirement analysis and planning | 6 | 6 |
| UI wireframe and frontend setup | 8 | 9 |
| Backend API and DB schema design | 10 | 11 |
| Authentication and authorization | 6 | 6 |
| Dashboard and analytics integration | 8 | 9 |
| Reports, integrations, notifications modules | 8 | 8 |
| Testing and bug fixing | 6 | 7 |
| Documentation and report preparation | 6 | 6 |
| **Total** | **58** | **62** |

---

# Chapter 3: Module Description

## 3.1 Block Diagram with Module Explanation
### Module 1: Authentication
- Handles signup/login and JWT issuance.
- Protects private routes using `requireAuth` middleware.

### Module 2: Dashboard
- Aggregates metrics, active integrations, and recent notifications in one API response.

### Module 3: Analytics
- Retrieves date-range analytics points and computes summary values like total users and total revenue.

### Module 4: Reports
- Lists historical reports and creates new reports with status transition from `processing` to `ready`.

### Module 5: Integrations
- Displays provider status and supports actions: connect, disconnect, resync.
- Auto-generates notifications on status changes.

### Module 6: Notifications
- Fetches notifications and updates read status individually or in bulk.

### Module 7: Profile and Preferences
- Gets and updates user name, role, email alerts, and dark mode preference.

## 3.2 Comparative Study
| Parameter | Manual Spreadsheet Workflow | Typical Single-Tool Dashboard | InsightSync |
|---|---|---|---|
| Data centralization | Low | Medium | High |
| Authentication | None | Basic | JWT secured |
| Integration visibility | Low | Limited | Dedicated status module |
| Report generation | Manual | Partial | Built-in API workflow |
| Validation and error handling | Minimal | Varies | Zod + centralized middleware |
| Scalability | Low | Medium | Medium-High (modular architecture) |

---

# Chapter 4: Results and Discussion

## 4.1 Source Code Highlights
### Frontend
- Single-page application in `client/src/App.jsx` with tabbed modules.
- Reusable API client in `client/src/api/client.js`.
- Responsive layout using Tailwind utility classes.

### Backend
- Secure middleware stack (`helmet`, `cors`, `rate-limit`).
- Schema-based validation using Zod in route handlers.
- Standardized error JSON payload: `{ success: false, message, details? }`.

## 4.2 GUI Screens (to be inserted in final Word report)
Add screenshots for:
1. Sign In / Sign Up page
2. Dashboard screen with KPI cards
3. Analytics trend graph
4. Reports page with generated report list
5. Integrations page with status chips
6. Notifications page with unread marker
7. Settings page (profile + preferences)

## 4.3 Functional Test Cases
| Test ID | Scenario | Expected Result | Status |
|---|---|---|---|
| TC-01 | Register new user | User created, token returned | Pass |
| TC-02 | Login with valid credentials | Auth success and dashboard access | Pass |
| TC-03 | Access protected route without token | 401 Authentication required | Pass |
| TC-04 | Create report with valid payload | Report created with `ready` status | Pass |
| TC-05 | Update integration action `connect` | Status changes to Connected and notification created | Pass |
| TC-06 | Mark notification as read | `isNew` becomes false | Pass |
| TC-07 | Update profile with valid role | Profile saved and reflected in UI | Pass |
| TC-08 | Submit invalid email in auth route | 400 validation error payload | Pass |

## 4.4 Discussion
The project achieved stable CRUD and workflow operations across all planned modules. Backend modularization improved maintainability, while frontend tab-based screens kept navigation clear. The central error handler reduced duplication and improved client-side error reporting. A key limitation is that third-party integrations are currently simulated rather than live API connectors.

---

# Chapter 5: Conclusion and References

## 5.1 Conclusion
InsightSync successfully demonstrates a complete MERN implementation for unified performance monitoring. The solution provides authenticated access, structured modules, validated APIs, and a clean dashboard experience. It is suitable as a base for real-world extension with live external integrations, role permissions, and advanced analytics visualization.

## 5.2 Future Scope
- Real OAuth/API integration for GA4, Meta, Salesforce.
- Scheduled background jobs for periodic sync.
- Role-based access control and admin analytics.
- Export-ready report files with actual PDF/Excel generation.
- Automated unit/integration test suite and CI pipeline.

## 5.3 References
1. React Documentation: https://react.dev  
2. Express Documentation: https://expressjs.com  
3. MongoDB Documentation: https://www.mongodb.com/docs  
4. Mongoose Documentation: https://mongoosejs.com/docs  
5. Zod Documentation: https://zod.dev  
6. JWT Introduction (RFC 7519): https://www.rfc-editor.org/rfc/rfc7519

---

# Annexure

## A. Mini Project Plagiarism Report
Attach institutional plagiarism report PDF here.

## B. Online Certification
Attach relevant course completion certificates (Full Stack / MERN / MongoDB / React) here.

