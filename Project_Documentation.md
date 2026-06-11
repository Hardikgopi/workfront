# Project Workfront (CRM & Ticketing SaaS)
**Architecture:** Separated SPA Frontend + REST API Backend

## 1. Project Overview
A comprehensive B2B SaaS CRM and Ticketing Management system built using a React (Vite) frontend and a Multi-tenant Laravel backend. The system allows companies to register, manage their employees, and track Leads, Contacts, Tasks, and Support Tickets. It features enterprise-grade implementations including Multi-database Tenancy, AI-powered automation, condition-based record sharing rules, and real-time push notifications.

---

## 2. Core Features

### Backend (Laravel - `workapi`)
*   **Multi-tenant Architecture:** Completely isolated database access per company. A custom middleware dynamically switches database connections when a user logs in based on their `company_name` and tenant token.
*   **Condition-Based Sharing Rules:** Advanced enterprise security layer limiting access to records (Leads, Tickets) based on the user's role and specific sharing conditions (e.g., restricting edit access on Global Searches or Detail Views).
*   **AI Auto-Categorization (`AiService`):** Integrates with Large Language Models (LLMs) to automatically read new support ticket titles and descriptions, instantly predicting optimal categories and priority levels.
*   **Real-Time Push Notifications (`FcmService`):** Integrated Firebase Admin SDK (`kreait/laravel-firebase`) to programmatically dispatch customized Push Notifications straight to users' browsers when tickets or tasks are assigned to them.
*   **RESTful JSON APIs:** Centralized and strictly validated API endpoints for CRUD operations and application logic.

### Frontend (React + Vite - `workfront`)
*   **Modern Single Page Application (SPA):** Built using React 19, React Router v7, and Vite for extreme performance.
*   **Protected Authentication Flow:** Secure JWT/token-based login system carrying context globally via Axios interceptors.
*   **Real-time Push Web Workers:** Implementation of Firebase Web SDK and `firebase-messaging-sw.js` allowing the browser to receive and render toast notifications both in the foreground (via React state) and background (via OS notifications).
*   **Dynamic Role-based UI:** Dashboards, dynamic data tables, and dropdowns that automatically adapt based on the data provided by the user's specific tenant constraints.

---

## 3. Workflows & Data Flow

*   **1. Multi-Tenant Login Flow:**
    The user enters `company_name`, `email`, and `password`. The backend queries the global database for the tenant schema, switches the active DB connection on-the-fly, validates the user credentials, and responds with a strictly scoped JWT Token.
*   **2. Real-Time Push Registration Flow:**
    Immediately after login, the React app silently requests permissions using the Firebase Web SDK. Once granted, it generates an FCM Token and fires an API post to the Laravel backend tracking the device token dynamically per user.
*   **3. AI Auto-Triage Flow:**
    When a user creates a support ticket, the payload is intercepted by Laravel. Before saving, Laravel invokes the AI Service to process natural language context, determines it belongs in "High Priority/Billing", saves the DB record, and returns the finished data to the UI completely seamlessly.
*   **4. Event-Driven Notification Flow:**
    Upon ticket creation/update, Laravel identifies if an `assigned_to` parameter is present. It queries the target user's FCM token, constructs an FCM package utilizing Firebase Admin, and streams the event to Google. Within milliseconds, the targeted user's browser triggers an animated UI Toast Alert via the Service Worker.

---

## 4. High-Impact Interview Keywords & Talk Tracks
*   **"I built a Multi-Tenant architecture."** - Explain how handling different database connections provides security and makes the SaaS application highly scalable compared to a single monolithic database.
*   **"I implemented AI workflows."** - Describe how you used an LLM API to remove manual administrative data-entry (categorizing tickets).
*   **"I managed end-to-end Firebase Web Push Notifications."** - Describe the difficulty in managing iOS/Windows browser permission requests, background service workers, and integrating the Kreait PHP SDK.
*   **"I implemented Enterprise Data-Level Security constraints."** - Explain your work on the "Condition-Based Sharing Rules" where you had to dynamically compile raw SQL queries into the controller layer to filter out unauthorized Global Search / List View database results per user role.

---
**Document Status:** Ready for Interview Preparation
