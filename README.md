# EcoSmart – AI Powered Smart Waste Management System 🌿♻️

EcoSmart is an end-to-end MERN Stack platform designed for intelligent urban waste management. The platform seamlessly connects **Citizens** and **City Administrators** to optimize waste collection routes, classify waste materials using **Groq AI Vision**, predict bin overflow timelines, interact with an AI Assistant Chatbot, and visualize city sanitation data on interactive GIS maps.

---

## 🚀 System Architecture & Technology Stack

### **Backend Stack**
- **Runtime**: Node.js (ESM modules)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) with `bcryptjs` password hashing (salt rounds: 10)
- **File Processing**: Multer middleware (5MB limit, image MIME whitelist, filename sanitization)
- **AI Integrations**: **Groq AI Vision & Conversational SDK (`groq-sdk`)** using Llama 3.2 Vision (`llama-3.2-11b-vision-preview`) and Llama 3.3 (`llama-3.3-70b-versatile`) with transparent Mock Fallback Service

### **Frontend Stack**
- **Framework**: React 18 + Vite
- **Routing**: React Router v6 with Protected Role-Based Route Guards (`citizen`, `admin`)
- **State Management**: React Context API (`AuthContext`, `ThemeContext`)
- **HTTP Client**: Axios with automatic JWT Bearer token request interceptor
- **Styling**: Tailwind CSS v4 with Dark Mode theme persistence
- **Interactive AI Chatbot**: Floating `AIChatbot.jsx` widget available across all dashboard screens
- **GIS Maps**: Leaflet & OpenStreetMap (`react-leaflet`) with dynamic fill level pin markers
- **Data Analytics**: Recharts SVG visualizer library

---

## 🔑 Key Features & Role Capabilities

### 1. 🤖 **Interactive Groq AI Chatbot Assistant**
- **Floating AI Assistant**: Click the floating action button at the bottom-right of any dashboard to chat with Groq AI.
- **Waste Segregation Guidance**: Ask how to recycle plastics, papers, metals, glass, or electronics.
- **Platform Navigation Help**: Quick prompt pills for reporting waste, finding nearby bins, and managing collection schedules.

### 2. 🧑‍🤝‍🧑 **Citizen Portal**
- **Waste Reporting with Groq AI Inspection**: Upload photos of overflowing bins; Groq AI vision automatically detects material type (`plastic`, `paper`, `organic`, etc.) and fill percentage (`85%`).
- **GPS Location Detection**: Auto-detect browser GPS coordinates for precise report placement.
- **My Reports Dashboard**: Track real-time verification and resolution status (`pending`, `verified`, `resolved`, `rejected`).
- **Smart Bin Locator**: Interactive OpenStreetMap preview displaying nearby bin fill levels and progress bars.

### 3. ⚡ **Admin Command Center**
- **High-Level Analytics Dashboard**: Real-time metrics for citizens registered, smart bins, reports today, and active routes.
- **Smart Bin Management (CRUD)**: Create new IoT bins, edit capacity/address, manually slide fill level sliders, or delete bins.
- **Report Verification & Groq AI Re-run**: Review citizen reports, approve/reject submissions, or trigger Groq AI vision re-analysis.
- **TSP Route Dispatch Generator**: Select target bins (or click **"Auto Select Full Bins"**); system calculates optimal nearest-neighbor sequence.
- **Visual Analytics**: Interactive Recharts graphs for material distribution, bin fill breakdown, and hot-spot overflowing bins.

---

## 🗄️ Database Schemas & Models

1. **User Schema**: `name`, `email`, `password` (hashed, `select: false`), `role` (`citizen`, `admin`).
2. **Bin Schema**: `binId`, `location: { latitude, longitude, address }`, `capacity`, `currentFillLevel`, `status` (`empty`, `partial`, `full`, `overflowing`), `wasteTypeCategory`, `lastCollectedAt`.
3. **WasteReport Schema**: `userId`, `binId`, `imageUrl`, `location: { latitude, longitude, address }`, `description`, `aiDetectedWasteType`, `aiWasteConfidence`, `aiDetectedFillLevel`, `aiFillConfidence`, `status` (`pending`, `verified`, `resolved`, `rejected`).
4. **CollectionRoute Schema**: `bins`, `optimizedSequence`, `estimatedDistance`, `estimatedTime`, `status` (`assigned`, `in-progress`, `completed`), `scheduledDate`.
5. **Notification Schema**: `userId`, `message`, `type`, `isRead`, `createdAt`.

---

## 📡 Complete REST API Endpoint Reference

| Method | Endpoint | Access Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user (`citizen`, `admin`) |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT token |
| `GET` | `/api/auth/profile` | Protected | Get current user profile |
| `GET` | `/api/bins` | Protected | List smart bins (supports `?wasteTypeCategory=` & `?status=`) |
| `POST` | `/api/bins` | Admin | Create a new smart bin |
| `PUT` | `/api/bins/:id` | Admin | Update smart bin fill level or details |
| `DELETE` | `/api/bins/:id` | Admin | Delete a smart bin |
| `POST` | `/api/reports` | Citizen | Submit a new waste report (with Groq AI vision auto-analysis) |
| `GET` | `/api/reports` | Protected | Get waste reports (Citizens see own, Admin sees all) |
| `PUT` | `/api/reports/:id/status` | Admin | Update report status (`verified`, `resolved`, `rejected`) |
| `POST` | `/api/upload` | Protected | Upload waste photo (Returns image URL) |
| `POST` | `/api/ai/classify-waste` | Protected | Groq AI Vision material classification |
| `POST` | `/api/ai/detect-fill-level` | Protected | Groq AI Vision fill level detection |
| `POST` | `/api/ai/predict-overflow` | Protected | Mathematical rate-of-fill overflow prediction |
| `POST` | `/api/ai/analyze-report/:id` | Admin | Re-run Groq AI Vision inspection on existing report |
| `POST` | `/api/ai/chatbot` | Protected | Interactive Groq AI Assistant Chatbot |
| `POST` | `/api/routes/optimize` | Admin | Nearest-neighbor TSP route optimizer & dispatch |
| `GET` | `/api/routes` | Protected | Get collection routes |
| `PUT` | `/api/routes/:id/status` | Admin | Update route status (`in-progress`, `completed`) |
| `GET` | `/api/notifications` | Protected | Get user notifications |
| `PUT` | `/api/notifications/read-all` | Protected | Mark all user notifications as read |
| `GET` | `/api/admin/analytics/overview` | Admin | System overview metrics (Citizens, Bins, Reports) |
| `GET` | `/api/admin/analytics/waste-categories` | Admin | MongoDB aggregation by waste category |
| `GET` | `/api/admin/analytics/frequently-overflowing` | Admin | MongoDB aggregation lookup top overflowing bins |
| `GET` | `/api/admin/analytics/collection-stats` | Admin | Aggregated route distance & time metrics |

---

## 🛠️ Step-by-Step Local Development Setup

### **Prerequisites**
- Node.js (v18 or higher)
- MongoDB Server running locally on `mongodb://localhost:27017` (or MongoDB Atlas URI)

### **1. Clone & Configure Backend**
```bash
cd server
npm install
```

Create `server/.env` file:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecosmart
JWT_SECRET=ecosmart_super_secret_jwt_key_2026
GROQ_API_KEY=your_groq_api_key_here
MOCK_AI=true
```

### **2. Seed Database with Sample Data**
```bash
npm run seed
```
*Creates 2 demo accounts (Citizen & Admin), 5 Delhi smart bins, sample reports, dispatches, and notifications.*

### **3. Start Backend Server**
```bash
npm run dev
```
*Backend runs on `http://localhost:5000` (Health Check: `http://localhost:5000/api/health`)*

### **4. Configure & Start Frontend Client**
Open a second terminal window:
```bash
cd client
npm install
```

Create `client/.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

Start Vite Dev Server:
```bash
npm run dev
```
*Frontend application opens on `http://localhost:3000` or `http://localhost:5173`.*

---

## ⚡ Quick Demo Accounts

For fast evaluation, use the 1-Click Quick Demo Login buttons on the login screen or enter:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Citizen** | `citizen@example.com` | `Password@123` |
| **Administrator** | `admin@example.com` | `Password@123` |
