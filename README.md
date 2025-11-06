
This is the React frontend for a "Slot Swapping" application. This platform allows users to manage their personal event slots (like on-call duties, volunteer shifts, or appointments), make them available for a swap, browse a marketplace of other available slots, and manage swap requests.

//Features

* **Dashboard:** Create new events, view a list of your personal events, and mark any of your events as "SWAPPABLE" to list them on the marketplace.
* **Marketplace:** Browse a global list of all event slots that other users have made available for swapping.
* **Request System:** Initiate a swap by selecting a slot from the marketplace and offering one of your own swappable slots in return.
* **Request Management:** View and manage your swap requests:
    * **Incoming:** See requests from other users and choose to **Accept** or **Reject** them.
    * **Outgoing:** Track the "Pending" status of swap requests you have sent to others.

// Tech Stack

* **Frontend:** React (using functional components and hooks like `useState`, `useEffect`, and `useCallback`).
* **API Client:** Assumes a pre-configured `axios` instance (or similar fetch wrapper) exported from an `api.js` helper file to handle API calls and authentication.
* **Routing:** Assumes a router (like `react-router-dom`) is set up to handle navigation between the pages.

## 🏁 Getting Started

### Prerequisites

* Node.js (v18.x or later recommended)
* `npm` or `yarn` package manager
* A running instance of the corresponding backend API.

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/your-username/slot-swap-frontend.git](https://github.com/your-username/slot-swap-frontend.git)
    cd slot-swap-frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Create an environment file:**
    Create a `.env` file in the root of the project and add the URL for your backend API:
    ```
    REACT_APP_API_BASE_URL=http://localhost:3001/api
    ```
    *(The components assume an `api.js` helper file that reads this variable to configure `axios`.)*

4.  **Run the application:**
    ```bash
    npm start
    # or
    yarn start
    ```
    The app will open in your browser at `http://localhost:3000`.

## 📖 Pages & Components

This project is built around three main pages:

### 1. `DashboardPage.js`
* **Route:** `/dashboard` (example)
* **Purpose:** The user's personal home page for managing their own slots.
* **Functionality:**
    * Displays a form to **create a new event** (e.g., title, start time, end time).
    * Displays a list of **"My Events"** fetched from the API.
    * For each event that is not already swappable, a **"Make Swappable" button** is shown, allowing the user to list it on the marketplace.

### 2. `MarketplacePage.js`
* **Route:** `/marketplace` (example)
* **Purpose:** To browse all available slots from other users.
* **Functionality:**
    * Fetches and displays all slots where `status === 'SWAPPABLE'`.
    * Each slot has a **"Request Swap" button**.
    * Clicking the button opens a **modal** that asks the user to select one of *their own* swappable slots to offer in exchange.
    * Submitting the modal sends the swap request to the API.

### 3. `RequestsPage.js`
* **Route:** `/requests` (example)
* **Purpose:** To manage all pending swap negotiations.
* **Functionality:**
    * **Incoming Requests:** A list of offers from other users. Each item has "Accept" and "Reject" buttons to respond to the request.
    * **Outgoing Requests:** A list of offers the user has sent. These are displayed with a "Pending" status.

## 🔌 Expected API Endpoints

The frontend components are built to interact with the following API endpoints.

| Method | Endpoint | Description | Used In |
| :--- | :--- | :--- | :--- |
| `GET` | `/events` | Fetches all events/slots for the authenticated user. | `DashboardPage`, `MarketplacePage` |
| `POST` | `/events` | Creates a new event for the user. | `DashboardPage` |
| `PUT` | `/events/:id/status` | Updates an event's status (e.g., to `SWAPPABLE`). | `DashboardPage` |
| `GET` | `/swap/swappable-slots` | Fetches all slots from all users that are available for swapping. | `MarketplacePage` |
| `POST` | `/swap/request` | Submits a new swap request. (Body: `{ mySlotId, theirSlotId }`) | `MarketplacePage` |
| `GET` | `/swap/my-requests` | Fetches the user's incoming and outgoing requests. | `RequestsPage` |
| `POST` | `/swap/response/:requestId` | Responds to an incoming swap request. (Body: `{ accept: true/false }`) | `RequestsPage` |

---