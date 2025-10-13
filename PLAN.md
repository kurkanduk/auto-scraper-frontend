# Admin Panel Development Plan

## Overview
Create a modern, responsive admin panel in **dark theme** using Vite + React + TypeScript + Ant Design to manage and test the Car Scraper Bot backend.

## Technology Stack
- **Framework:** Vite + React 18 + TypeScript
- **UI Library:** Ant Design (antd) with dark theme
- **HTTP Client:** Axios
- **Routing:** React Router DOM
- **Icons:** @ant-design/icons
- **Date Handling:** dayjs

## Design Requirements
- ✅ Dark theme throughout the application
- ✅ Fully responsive design (mobile, tablet, desktop)
- ✅ Modern and beautiful UI components
- ✅ No authentication/login routes required

## Pages Structure

### 1. Dashboard Page (`/`)
**Purpose:** Main overview with health status and scraping statistics

**Features:**
- Health check status badge
- Scraping statistics cards:
  - Total listings count
  - New listings
  - Processed listings
  - Rejected listings
  - Listings by source (mobile.de, otomoto, bazos, auto-scout)
- WhatsApp connection status indicator
- Recent activity summary

**API Endpoints Used:**
- `GET /health`
- `GET /scraping/status`
- `GET /scraping/whatsapp/status`

---

### 2. Message Pool Page (`/messages`)
**Purpose:** CRUD operations for WhatsApp message templates

**Features:**
- Table displaying all messages with columns:
  - ID
  - Content (truncated with tooltip)
  - Source
  - Active status (toggle)
  - Created date
  - Actions (Edit, Delete)
- Create new message button with modal form
- Edit message modal
- Delete confirmation
- Filter by source dropdown
- Responsive table with mobile view

**API Endpoints Used:**
- `GET /message-pool`
- `GET /message-pool/source/:source`
- `GET /message-pool/:id`
- `POST /message-pool`
- `PUT /message-pool/:id`
- `DELETE /message-pool/:id`

---

### 3. Listings Page (`/listings`)
**Purpose:** View scraped car listings in a table

**Features:**
- Table with pagination showing listings:
  - ID
  - Title
  - Source (badge)
  - Price (with currency)
  - Year
  - Mileage
  - Location
  - Seller type
  - Status (badge with color)
  - Created date
  - View URL button
- Limit selector (10, 20, 50, 100, All)
- Refresh button
- Responsive table design
- Mobile-friendly card view for small screens

**API Endpoints Used:**
- `GET /scraping/listings?limit={limit}`

---

### 4. Contact Logs Page (`/contacts`)
**Purpose:** View WhatsApp message sending history

**Features:**
- Table showing contact logs:
  - ID
  - Listing ID (link)
  - Phone number
  - Message preview
  - Status (badge)
  - Sent date/time
- Limit selector
- Refresh button
- Responsive design

**API Endpoints Used:**
- `GET /scraping/contacts?limit={limit}`

---

### 5. Scraping Operations Page (`/scraping`)
**Purpose:** Test scrapers and trigger manual operations

**Features:**
- Test scrapers section with cards:
  - Mobile.de scraper test
  - Otomoto.pl scraper test
  - Bazos.sk scraper test
  - AutoScout24 scraper test
  - Each with limit input and test button
- Results display with expandable listings
- Manual operations section:
  - Manual scrape all sources button
  - Manual scrape by source (dropdown + button)
  - Manual send messages button
- Test filter section:
  - Form with inputs (title, price, year, mileage, sellerType)
  - Test button to check if listing passes filters
  - Result display (pass/reject with reason)

**API Endpoints Used:**
- `GET /scraping/test-mobile-de?limit={limit}`
- `GET /scraping/test-otomoto?limit={limit}`
- `GET /scraping/test-bazos?limit={limit}`
- `GET /scraping/test-autoscout?limit={limit}`
- `POST /scraping/manual?source={source}`
- `POST /scraping/manual-sending?source={source}`
- `GET /scraping/test-filter?title=...&price=...&year=...`

---

### 6. WhatsApp Status Page (`/whatsapp`)
**Purpose:** Monitor WhatsApp connection and authenticate

**Features:**
- Connection status card:
  - Ready status indicator
  - User info (name, platform)
  - Queue size
  - Messages sent this hour
- QR Code section:
  - Display QR code image when authenticating
  - Auto-refresh QR code every 3 seconds
  - Instructions for scanning
- Test message button
- Responsive layout

**API Endpoints Used:**
- `GET /scraping/whatsapp/status`
- `GET /scraping/whatsapp/qr-code`
- `GET /scraping/test-message`

---

### 7. Cron Jobs Page (`/cron-jobs`)
**Purpose:** Manage scheduled scraping jobs

**Features:**
- List of cron jobs with cards:
  - Job name display
  - Running status indicator
  - Start/Stop buttons
  - Check status button
- Common cron job names:
  - `scraping-job`
  - `sending-job`
- Responsive grid layout

**API Endpoints Used:**
- `POST /scraping/stop/:name`
- `POST /scraping/start/:name`
- `POST /scraping/status/:name`

---

## Layout Structure

### Navigation
- **Sidebar/Drawer navigation** (collapsible on mobile)
- Menu items:
  - Dashboard (HomeOutlined icon)
  - Messages (MessageOutlined icon)
  - Listings (CarOutlined icon)
  - Contacts (PhoneOutlined icon)
  - Scraping (ToolOutlined icon)
  - WhatsApp (WhatsAppOutlined icon)
  - Cron Jobs (ClockCircleOutlined icon)

### Header
- App title: "Car Scraper Admin"
- Current page breadcrumb
- Mobile menu toggle button

### Theme
- **Dark theme** using Ant Design's dark algorithm
- Custom dark color scheme
- Consistent spacing and typography

---

## Technical Implementation

### Project Structure
```
admin-panel/
├── src/
│   ├── api/
│   │   └── client.ts          # Axios instance with base URL
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── MessagePool.tsx
│   │   ├── Listings.tsx
│   │   ├── ContactLogs.tsx
│   │   ├── Scraping.tsx
│   │   ├── WhatsApp.tsx
│   │   └── CronJobs.tsx
│   ├── components/
│   │   ├── Layout.tsx         # Main layout with sidebar
│   │   └── ...                # Reusable components
│   ├── types/
│   │   └── api.ts             # TypeScript interfaces
│   ├── App.tsx                # Routes setup
│   └── main.tsx               # Entry point with theme config
```

### API Client Setup
- Base URL: `http://localhost:3000`
- Axios instance with error handling
- Request/response interceptors

### State Management
- React hooks (useState, useEffect)
- No complex state management needed (small app)

### Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

---

## Development Steps

1. ✅ Create Vite React app with TypeScript
2. ✅ Install dependencies (Ant Design, Axios, React Router)
3. ⏳ Set up project structure and API client
4. ⏳ Configure Ant Design dark theme
5. ⏳ Create main layout with responsive sidebar
6. ⏳ Implement Dashboard page
7. ⏳ Implement Message Pool page
8. ⏳ Implement Listings page (table, no filters)
9. ⏳ Implement Contact Logs page
10. ⏳ Implement Scraping page
11. ⏳ Implement WhatsApp Status page
12. ⏳ Implement Cron Jobs page
13. ⏳ Add routing
14. ⏳ Test all features and API integrations
15. ⏳ Final responsive design adjustments

---

## Notes
- No authentication required
- All API endpoints are publicly accessible
- Focus on clean, maintainable code
- Ensure error handling for all API calls
- Add loading states for async operations
- Use Ant Design's notification system for user feedback
