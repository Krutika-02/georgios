# BACK BONE Project Flowchart

This project is a farmer-to-consumer marketplace built with a React/Vite frontend, a FastAPI backend, MongoDB persistence, and Gemini-powered AI services.

## System Architecture

```mermaid
flowchart TD
  User["User opens BACK BONE app"] --> Frontend["React + Vite frontend<br/>App.tsx"]

  Frontend --> Auth["Auth component<br/>login, register, admin entry"]
  Frontend --> Chatbot["Chatbot component<br/>voice + multilingual assistant"]
  Frontend --> RoleRouter{"Active user role?"}

  Auth --> ApiLogin["apiService.login()<br/>POST /auth/login"]
  ApiLogin --> BackendAuth["FastAPI auth route"]
  BackendAuth --> UsersDb[("MongoDB users")]
  BackendAuth --> Frontend

  RoleRouter -->|FARMER| Farmer["FarmerDashboard"]
  RoleRouter -->|CONSUMER| Consumer["ConsumerDashboard"]
  RoleRouter -->|DELIVERY| Delivery["DeliveryDashboard"]
  RoleRouter -->|ADMIN| Admin["AdminPanel"]

  Farmer --> CropImage["Upload crop image"]
  CropImage --> GeminiQuality["Gemini crop quality scan"]
  GeminiQuality --> QualityDecision{"Crop edible?"}
  QualityDecision -->|No| AdminLogReject["Create admin alert<br/>listing disabled"]
  QualityDecision -->|Yes| GeminiPrice["Gemini price prediction<br/>with search grounding"]
  GeminiPrice --> ProductCreate["Publish product"]
  ProductCreate --> ApiProducts["apiService.addProduct()<br/>POST /products"]
  ApiProducts --> BackendProducts["FastAPI product route"]
  BackendProducts --> ProductsDb[("MongoDB products")]

  Consumer --> ProductBrowse["Browse/search products"]
  ProductBrowse --> Cart["Add items to cart"]
  Cart --> OrderCreate["Checkout and create order"]
  OrderCreate --> ApiOrders["apiService.createOrder()<br/>POST /orders"]
  ApiOrders --> BackendOrders["FastAPI order route"]
  BackendOrders --> OrdersDb[("MongoDB orders")]
  OrderCreate --> EmailSim["Simulated email log<br/>localStorage"]

  Farmer --> FarmerOrders["Review incoming orders"]
  FarmerOrders --> StatusUpdate["Accept or reject order"]
  StatusUpdate --> ApiPatchOrder["apiService.updateOrder()<br/>PATCH /orders/{id}"]
  ApiPatchOrder --> BackendPatch["FastAPI update route"]
  BackendPatch --> OrdersDb

  Consumer --> Payment["Payment simulation<br/>UPI/card/net/wallet/COD"]
  Payment --> ApiPatchOrder

  Delivery --> AvailableJobs["View accepted paid/COD jobs"]
  AvailableJobs --> ClaimJob["Claim delivery"]
  ClaimJob --> ApiPatchOrder
  Delivery --> Transit["Pickup and delivery updates"]
  Transit --> ApiPatchOrder

  Admin --> Finance["Finance metrics"]
  Admin --> Users["User directory"]
  Admin --> Map["Order telemetry map"]
  Admin --> Logs["Protocol logs"]
  Logs --> ApiLogs["GET/POST /logs"]
  ApiLogs --> BackendLogs["FastAPI log routes"]
  BackendLogs --> LogsDb[("MongoDB logs")]

  Chatbot --> GeminiChat["Gemini marketplace assistant"]
  GeminiChat --> Chatbot

  Frontend --> InitialLoad["Initial data load"]
  InitialLoad --> ApiRead["GET /products<br/>GET /orders<br/>GET /logs<br/>GET /users"]
  ApiRead --> BackendRead["FastAPI read routes"]
  BackendRead --> ProductsDb
  BackendRead --> OrdersDb
  BackendRead --> LogsDb
  BackendRead --> UsersDb
```

## Order Lifecycle

```mermaid
stateDiagram-v2
  [*] --> PENDING: Consumer places order
  PENDING --> ACCEPTED: Farmer confirms availability
  PENDING --> REJECTED: Farmer marks unavailable
  ACCEPTED --> ACCEPTED: Consumer payment pending
  ACCEPTED --> DRIVER_ASSIGNED: Delivery partner claims paid/COD job
  DRIVER_ASSIGNED --> PICKED_UP: Delivery partner verifies pickup
  PICKED_UP --> DELIVERED: Delivery partner verifies handover
  DELIVERED --> DELIVERED: Consumer rates order
  REJECTED --> [*]
  DELIVERED --> [*]
```

## Role-Based User Flow

```mermaid
flowchart LR
  Start["Open app"] --> SavedUser{"Saved user<br/>in localStorage?"}
  SavedUser -->|No| AuthScreen["Login/Register screen"]
  SavedUser -->|Yes| Dashboard{"Load role dashboard"}
  AuthScreen --> AdminCheck{"Admin credentials?"}
  AdminCheck -->|Yes| AdminPanel["AdminPanel"]
  AdminCheck -->|No| ApiLogin["POST /auth/login"]
  ApiLogin --> Dashboard

  Dashboard --> FarmerRole["Farmer"]
  Dashboard --> ConsumerRole["Consumer"]
  Dashboard --> DeliveryRole["Delivery"]

  FarmerRole --> FarmerActions["Scan crop<br/>publish listing<br/>confirm/reject orders"]
  ConsumerRole --> ConsumerActions["Search market<br/>cart checkout<br/>pay<br/>track/rate orders"]
  DeliveryRole --> DeliveryActions["Claim available jobs<br/>pickup<br/>deliver"]

  FarmerActions --> SharedOrders["Shared order/product state"]
  ConsumerActions --> SharedOrders
  DeliveryActions --> SharedOrders
  SharedOrders --> Backend["FastAPI + MongoDB"]
```

## Key Modules

- `App.tsx`: central state, initial data loading, login/logout, order creation, order status updates, notifications.
- `components/Auth.tsx`: registration/login, role selection, admin entry, geolocation capture.
- `components/FarmerDashboard.tsx`: inventory, AI crop scan, AI price prediction, listing creation, order approval.
- `components/ConsumerDashboard.tsx`: marketplace browsing, cart, checkout, simulated payments, order tracking, rating.
- `components/DeliveryDashboard.tsx`: available jobs, delivery claim, pickup and delivery status updates.
- `components/AdminPanel.tsx`: finance, users, logs, and map-style telemetry.
- `components/Chatbot.tsx`: Gemini chat assistant with language, speech recognition, and text-to-speech.
- `services/apiService.ts`: frontend wrapper for FastAPI endpoints.
- `services/geminiService.ts`: crop identification, price prediction, and assistant chat.
- `services/emailService.ts`: Gemini-generated simulated emails stored in browser localStorage.
- `backend/main.py`: FastAPI routes for auth, users, products, orders, and logs.
- `backend/database.py`: MongoDB connection and collection handles.
- `backend/models.py`: Pydantic models matching frontend TypeScript types.
