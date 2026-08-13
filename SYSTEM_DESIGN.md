# IntelRoute — Intelligent Logistics & Shipment Tracking Platform

## 1. Project Overview

**IntelRoute** is a multi-role logistics management and intelligent shipment tracking platform designed for three primary users:

1. **Supplier** — creates shipments/orders, selects or requests a driver, monitors delivery, and manages logistics.
2. **Driver** — receives available shipment requests, accepts/rejects jobs, navigates the route, and updates shipment progress/location.
3. **Consumer** — tracks an order in real time, views route checkpoints, estimated delivery time, delay predictions, and delivery status.

The system combines:

- Role-based dashboards
- Shipment/order management
- Driver availability and assignment
- Route and checkpoint tracking
- GPS/location tracking
- Real-time updates using Socket.IO
- ETA calculation
- Gemini-based delay prediction
- Notifications
- Delivery proof
- Analytics and operational monitoring

### Core Example

A supplier creates:

> Nashik → Pune

IntelRoute generates or stores route checkpoints such as:

> Nashik → Sinnar → Sangamner → Rajgurunagar → Chakan → Pune

The consumer can see:

> Current location: Sinnar  
> Completed: Nashik  
> Current: Sinnar  
> Next: Sangamner  
> Destination: Pune

The driver application periodically sends GPS coordinates. The backend stores the latest location and updates the shipment. The consumer and supplier dashboards receive updates through Socket.IO.

The intelligence layer continuously estimates whether the shipment is likely to be delayed and provides an updated ETA.

---

# 2. Main Actors

## 2.1 Supplier

The supplier is the shipment/order owner.

### Responsibilities

- Create shipment
- Enter consumer/customer details
- Enter pickup/source
- Enter destination
- Set parcel details
- Request/assign driver
- See available drivers
- Monitor shipment
- View route checkpoints
- See current driver location
- View ETA
- View predicted delay
- Receive notifications
- Cancel shipment when permitted
- View delivery history
- Download/view delivery proof

### Supplier Dashboard

Recommended pages:

- `/supplier/dashboard`
- `/supplier/orders`
- `/supplier/orders/create`
- `/supplier/orders/:id`
- `/supplier/orders/:id/track`
- `/supplier/drivers`
- `/supplier/drivers/:id`
- `/supplier/notifications`
- `/supplier/profile`
- `/supplier/settings`
- `/supplier/analytics`

---

# 3. Consumer

The consumer is the person receiving the parcel.

### Responsibilities

- View their orders
- Track shipment
- View current shipment location
- View all route checkpoints
- View completed/current/upcoming checkpoints
- View ETA
- See delay prediction
- Receive delivery notifications
- Confirm delivery
- View delivery history
- View proof of delivery

### Consumer Dashboard

Recommended pages:

- `/consumer/dashboard`
- `/consumer/orders`
- `/consumer/orders/:id`
- `/consumer/orders/:id/track`
- `/consumer/notifications`
- `/consumer/profile`

For public tracking, an optional route can be:

- `/track/:trackingNumber`

This can allow a consumer to track a shipment using a secure tracking number/token without exposing internal supplier data.

---

# 4. Driver

The driver is responsible for physically transporting the shipment.

### Responsibilities

- Login
- Set availability
- Receive shipment requests
- Accept/reject shipment
- View assigned shipments
- Start trip
- Share GPS location
- Update checkpoint status
- Mark pickup completed
- Mark arrived at checkpoint
- Mark out for delivery
- Mark delivered
- Upload delivery proof
- Report issues/delays

### Driver Dashboard

Recommended pages:

- `/driver/dashboard`
- `/driver/requests`
- `/driver/shipments`
- `/driver/shipments/:id`
- `/driver/shipments/:id/navigation`
- `/driver/shipments/:id/checkpoints`
- `/driver/history`
- `/driver/earnings`
- `/driver/notifications`
- `/driver/profile`
- `/driver/settings`

---

# 5. High-Level Architecture

```text
                    ┌──────────────────────┐
                    │      Consumer        │
                    │ React / Next.js UI   │
                    └──────────┬───────────┘
                               │
                    REST API + Socket.IO
                               │
┌─────────────────┐            ▼            ┌─────────────────┐
│    Supplier     │ ───────► API Server ◄── │     Driver      │
│ React / Next.js │            │             │ React / Next.js │
└─────────────────┘            │             └─────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
     MongoDB              Socket.IO           External APIs
          │                    │              Maps / Geocoding
          │                    │
          ▼                    ▼
   Shipment/Order       Real-time Events
   Driver
   Checkpoint
   Location
   User
          │
          ▼
   Intelligence Service
          │
          ▼
      Gemini API
          │
          ▼
 Delay Prediction + ETA Explanation
```

---

# 6. Recommended Technology Stack

## Frontend

Use either:

- Next.js + React
- Tailwind CSS
- TypeScript
- React Query / TanStack Query
- Socket.IO Client
- Map library such as Google Maps, Mapbox, or Leaflet

### Recommendation

Use **one Next.js application with role-based routing** rather than maintaining three completely separate frontend repositories.

Example:

```text
app/
├── (auth)/
├── supplier/
├── driver/
├── consumer/
├── track/
└── api/
```

This gives you three different user experiences while keeping authentication, components, API client, and shared UI in one codebase.

A separate frontend application for each role is possible, but it increases deployment, authentication, maintenance, and code duplication.

---

# 7. Backend Architecture

Recommended:

- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO
- JWT or secure session authentication
- Gemini API
- Map/routing API
- Redis optional for production scaling
- Cloudinary/S3 for delivery-proof images

Recommended backend structure:

```text
server/
├── src/
│   ├── config/
│   │   ├── db.js
│   │   ├── env.js
│   │   └── socket.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Shipment.js
│   │   ├── DriverProfile.js
│   │   ├── Checkpoint.js
│   │   ├── Location.js
│   │   ├── Notification.js
│   │   ├── DeliveryProof.js
│   │   └── Prediction.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── shipmentController.js
│   │   ├── driverController.js
│   │   ├── consumerController.js
│   │   ├── checkpointController.js
│   │   ├── locationController.js
│   │   ├── predictionController.js
│   │   └── notificationController.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── shipmentRoutes.js
│   │   ├── driverRoutes.js
│   │   ├── consumerRoutes.js
│   │   ├── checkpointRoutes.js
│   │   ├── locationRoutes.js
│   │   ├── predictionRoutes.js
│   │   └── notificationRoutes.js
│   │
│   ├── services/
│   │   ├── routeService.js
│   │   ├── gpsService.js
│   │   ├── etaService.js
│   │   ├── geminiService.js
│   │   ├── driverMatchingService.js
│   │   ├── notificationService.js
│   │   └── checkpointService.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── validationMiddleware.js
│   │
│   └── app.js
│
└── server.js
```

---

# 8. Core Database Models

## 8.1 User

One common user collection is recommended.

```js
{
  _id,
  name,
  email,
  phone,
  passwordHash,
  role: "supplier" | "driver" | "consumer",
  avatar,
  isActive,
  createdAt,
  updatedAt
}
```

---

# 9. DriverProfile

Keep driver-specific information separate from User.

```js
{
  _id,
  userId,
  licenseNumber,
  vehicleNumber,
  vehicleType,
  capacity,
  availabilityStatus:
    "available" |
    "busy" |
    "offline",
  currentLocation: {
    type: "Point",
    coordinates: [longitude, latitude]
  },
  rating,
  totalDeliveries,
  lastLocationUpdate,
  createdAt
}
```

Create a MongoDB `2dsphere` index on `currentLocation`.

This enables nearby-driver queries.

---

# 10. Shipment Model

The shipment is the central entity.

```js
{
  _id,
  trackingNumber,

  supplierId,
  driverId,
  consumerId,

  parcel: {
    type,
    weight,
    quantity,
    description
  },

  origin: {
    name,
    address,
    city,
    location: {
      type: "Point",
      coordinates: [longitude, latitude]   // GeoJSON order: [lng, lat] — same convention as DriverProfile/Location
    }
  },

  destination: {
    name,
    address,
    city,
    location: {
      type: "Point",
      coordinates: [longitude, latitude]
    }
  },

  status:
    "created" |
    "driver_requested" |
    "accepted" |
    "picked_up" |
    "in_transit" |
    "out_for_delivery" |
    "delivered" |
    "cancelled" |
    "failed",

  currentCheckpointId,

  estimatedDeliveryTime,

  predictedDelayMinutes,

  delayRisk:
    "low" |
    "medium" |
    "high",

  actualDeliveryTime,

  createdAt,
  updatedAt
}
```

`origin.location` and `destination.location` use the same GeoJSON `Point` shape as `DriverProfile.currentLocation` and the `Location` model. Keeping one coordinate convention everywhere avoids the classic "swapped lat/lng" bug and lets you add a `2dsphere` index on origin/destination later if you need radius-based supplier/consumer search.

---

# 11. Checkpoint Model

Checkpoints are critical for the consumer tracking experience.

```js
{
  _id,
  shipmentId,

  sequence: 1,

  name: "Sinnar",

  type:
    "origin" |
    "waypoint" |
    "hub" |
    "destination",

  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  },

  estimatedArrival,
  actualArrival,

  status:
    "pending" |
    "current" |
    "completed" |
    "skipped",

  createdAt,
  updatedAt
}
```

Create a `2dsphere` index on `location` — the geofence detection in Section 21 needs a `$near`/`$geoWithin` query against this field, so it must be indexed the same way as `DriverProfile.currentLocation`.

Example:

```text
1. Nashik       COMPLETED
2. Sinnar       CURRENT
3. Sangamner    PENDING
4. Rajgurunagar PENDING
5. Chakan       PENDING
6. Pune         PENDING
```

---

# 12. Location Model

Do not store every GPS update directly inside the Shipment document.

Create a separate location collection.

```js
{
  _id,
  shipmentId,
  driverId,

  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  },

  speed,
  heading,
  accuracy,

  recordedAt
}
```

Use TTL/retention policies if historical GPS data becomes very large.

---

# 13. Prediction Model

Store AI predictions for auditing and history.

```js
{
  _id,
  shipmentId,

  predictedDelayMinutes,

  predictedETA,

  riskLevel,

  reasons: [
    "Traffic congestion",
    "Low average speed",
    "Checkpoint delay"
  ],

  confidence,

  model: "gemini",

  createdAt
}
```

---

# 14. DeliveryProof Model

```js
{
  _id,
  shipmentId,
  driverId,

  imageUrl,
  signatureUrl,

  receiverName,
  receiverConfirmation,

  deliveredAt
}
```

---

# 15. Notification Model

```js
{
  _id,
  userId,

  type:
    "shipment_created" |
    "driver_assigned" |
    "shipment_accepted" |
    "checkpoint_reached" |
    "delay_warning" |
    "out_for_delivery" |
    "delivered",

  title,
  message,

  shipmentId,

  isRead,

  createdAt
}
```

---

# 16. Shipment Lifecycle

The complete shipment flow should be:

```text
Supplier creates order
        ↓
Shipment created
        ↓
Route generated
        ↓
Checkpoints generated
        ↓
Driver matching
        ↓
Driver receives request
        ↓
Driver accepts
        ↓
Supplier gets confirmation
        ↓
Driver reaches pickup
        ↓
Pickup completed
        ↓
Shipment IN TRANSIT
        ↓
GPS tracking starts
        ↓
Checkpoint detection
        ↓
ETA calculation
        ↓
Gemini delay prediction
        ↓
Consumer receives live updates
        ↓
Driver reaches destination area
        ↓
OUT FOR DELIVERY
        ↓
Consumer receives notification
        ↓
Driver delivers parcel
        ↓
Proof of Delivery
        ↓
Shipment DELIVERED
```

---

# 17. Supplier Order Creation Flow

Supplier opens:

```text
/supplier/orders/create
```

Form:

```text
Customer
Driver
Source
Destination
Destination Address
Parcel Type
Weight
Quantity
Description
```

Driver selection should support:

```text
Available Drivers
-----------------------------
MH-15-AB-1234
Vehicle: Truck
Distance: 3.2 km
Capacity: 5 Ton
Status: Available

MH-12-CD-5678
Vehicle: Van
Distance: 5.8 km
Capacity: 2 Ton
Status: Available
```

Also provide:

```text
[ AI Auto-Match Driver ]
```

---

# 18. Driver Assignment Logic

Two assignment modes:

## Manual

Supplier selects:

```text
Driver A
```

Backend:

```text
POST /api/shipments/:shipmentId/assign-driver
```

Either path (manual or AI matching) only sends the request — it moves the shipment to `driver_requested`, not `accepted`. The status only becomes `accepted` once the driver responds (Section 19).

## AI/Automatic Matching

System evaluates:

- Driver availability
- Distance from pickup
- Vehicle capacity
- Vehicle type
- Current workload
- Driver rating
- Route compatibility

Example scoring:

```text
score =
  proximityScore
  + availabilityScore
  + capacityScore
  + routeScore
  + reliabilityScore
```

The highest-scoring available driver receives the request.

Important:

**Do not automatically mark the shipment accepted.**

The driver must explicitly accept it.

---

# 19. Driver Accept/Reject Flow

Driver sees:

```text
New Delivery Request

Nashik → Pune

Parcel: Electronics
Weight: 150 kg

Pickup: Central Logistics Hub
Estimated Distance: 210 km
Estimated ETA: 4h 20m

[ ACCEPT ]
[ REJECT ]
```

API:

```http
POST /api/driver/shipments/:shipmentId/accept
POST /api/driver/shipments/:shipmentId/reject
```

After acceptance:

```text
Shipment status:
driver_requested → accepted
```

Supplier receives Socket.IO event:

```text
shipment:driver-accepted
```

---

# 20. GPS Tracking Architecture

The driver's mobile/browser application sends location periodically.

Example:

```text
Driver GPS
    ↓
Driver Frontend
    ↓
POST /api/locations
    ↓
Location Controller
    ↓
GPS Service
    ↓
MongoDB
    ↓
Socket.IO
    ↓
Consumer + Supplier
```

Example request:

```http
POST /api/locations
```

```json
{
  "shipmentId": "...",
  "latitude": 20.005,
  "longitude": 73.789,
  "speed": 48,
  "heading": 120,
  "accuracy": 8
}
```

Do not send GPS every few milliseconds.

A practical strategy is:

- every 10–30 seconds while moving
- or after a meaningful distance change
- increase frequency near destination if needed

---

# 21. Checkpoint Detection

There are two approaches.

## Approach A — Route-based checkpoints

When shipment is created, route API returns the route.

The backend converts major cities/hubs/waypoints into checkpoints.

Example:

```text
Nashik
↓
Sinnar
↓
Sangamner
↓
Rajgurunagar
↓
Chakan
↓
Pune
```

## Approach B — Geofencing

Each checkpoint has a radius.

Example:

```text
Checkpoint: Sinnar
Radius: 1 km
```

When driver GPS enters the radius:

```text
Checkpoint status:
pending → current
```

When driver leaves:

```text
current → completed
```

This is better than requiring drivers to manually update every checkpoint.

The driver can still manually correct/report a checkpoint when necessary.

---

# 22. Consumer Tracking Page

Recommended page:

```text
/consumer/orders/:id/track
```

UI:

```text
------------------------------------------------
Nashik                         Pune
●────────●────────●────────●────────●
✓        ✓        ●        ○        ○

Nashik   Sinnar   Sangamner Chakan   Pune
         CURRENT
------------------------------------------------

Current Location:
Sinnar, Maharashtra

Status:
IN TRANSIT

Estimated Delivery:
Today, 6:40 PM

Delay Risk:
Medium

Possible Delay:
+25 minutes

Reason:
Traffic congestion near Chakan
------------------------------------------------
```

Map should show:

- Origin marker
- Destination marker
- Driver current location
- Route polyline
- Checkpoint markers

---

# 23. Supplier Tracking Page

Supplier should have more operational information than the consumer.

Example:

```text
Shipment #INT-10293

Supplier: ABC Logistics
Consumer: Rahul Sharma

Driver:
Rajesh Patil
MH-15-AB-1234

Status:
IN TRANSIT

Current Location:
Sinnar

ETA:
6:40 PM

Delay:
+25 minutes

Checkpoints:
✓ Nashik
● Sinnar
○ Sangamner
○ Chakan
○ Pune
```

Supplier can also see:

- Driver contact information
- Driver status
- Last GPS update
- Shipment history
- Delivery proof
- Delay explanation

---

# 24. Driver Tracking Page

Driver should see:

```text
Current Shipment

Nashik → Pune

NEXT CHECKPOINT
Sangamner

Distance Remaining
102 km

ETA
4:20 PM

Current Speed
56 km/h

[ START TRIP ]

[ REPORT DELAY ]

[ ARRIVED AT CHECKPOINT ]

[ MARK DELIVERED ]
```

The driver's location should primarily come from GPS.

Manual status updates should be supplementary, not the only source of truth.

---

# 25. ETA System

ETA should not depend entirely on Gemini.

Use a deterministic ETA engine first.

Inputs:

```text
current GPS
destination
remaining route distance
current speed
road travel time
traffic data
historical travel time
checkpoint delays
```

Example:

```text
Remaining distance = 120 km
Estimated route time = 2h 15m

ETA = Current Time + 2h 15m
```

Then intelligence can adjust the prediction.

---

# 26. Gemini Delay Prediction

Gemini should act as an intelligence/reasoning layer rather than the GPS or routing engine.

Example input:

```json
{
  "shipment": "Nashik to Pune",
  "remainingDistanceKm": 110,
  "currentSpeedKmph": 38,
  "normalSpeedKmph": 55,
  "plannedETA": "18:10",
  "checkpointDelays": [
    {
      "checkpoint": "Sinnar",
      "delayMinutes": 12
    }
  ],
  "trafficLevel": "high",
  "weather": "moderate"
}
```

Gemini can return structured output:

```json
{
  "riskLevel": "medium",
  "predictedDelayMinutes": 25,
  "adjustedETA": "18:35",
  "reasons": [
    "Current speed is below expected route speed",
    "Checkpoint processing caused additional delay",
    "Traffic conditions may increase travel time"
  ]
}
```

Use structured JSON output and validate it on the backend.

Do not allow Gemini's raw response to directly modify critical shipment state without validation.

---

# 27. AI Prediction Trigger

Do not call Gemini on every GPS update.

That would be expensive and unnecessary.

Instead:

```text
GPS update
   ↓
Calculate current ETA
   ↓
Check whether significant change occurred
   ↓
If yes:
   call prediction service
   ↓
Gemini
   ↓
store prediction
   ↓
notify users if risk changed
```

Possible triggers:

- Every 5–15 minutes
- Major ETA change
- Significant speed reduction
- Missed checkpoint ETA
- Traffic condition change
- Driver reports delay

---

# 28. Real-Time Socket.IO Events

Recommended events:

### Shipment

```text
shipment:created
shipment:assigned
shipment:driver-accepted
shipment:driver-rejected
shipment:status-updated
```

### Location

```text
driver:location-updated
```

### Checkpoint

```text
checkpoint:reached
checkpoint:completed
```

### AI

```text
shipment:eta-updated
shipment:delay-predicted
```

### Delivery

```text
shipment:out-for-delivery
shipment:delivered
```

---

# 29. Socket Rooms

Use rooms to prevent data leakage.

Example:

```text
shipment:{shipmentId}
```

When a consumer opens tracking:

```text
join shipment:INT-10293
```

Supplier and driver can also join the shipment room.

Then:

```text
io.to(`shipment:${shipmentId}`)
  .emit("driver:location-updated", data);
```

Only authorized users should be allowed to join the room.

---

# 30. Backend API Design

## Authentication

```http
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
POST /api/auth/refresh
```

---

# 31. Supplier APIs

```http
GET    /api/supplier/dashboard
GET    /api/supplier/shipments
POST   /api/supplier/shipments
GET    /api/supplier/shipments/:id
PATCH  /api/supplier/shipments/:id
DELETE /api/supplier/shipments/:id

GET    /api/supplier/drivers
GET    /api/supplier/drivers/available

POST   /api/shipments/:id/assign-driver
POST   /api/shipments/:id/auto-match-driver

GET    /api/supplier/shipments/:id/track
GET    /api/supplier/shipments/:id/prediction
```

---

# 32. Driver APIs

```http
GET   /api/driver/dashboard
PATCH /api/driver/availability

GET   /api/driver/requests
GET   /api/driver/shipments
GET   /api/driver/shipments/:id

POST  /api/driver/shipments/:id/accept
POST  /api/driver/shipments/:id/reject

POST  /api/driver/shipments/:id/start
POST  /api/driver/shipments/:id/pickup
POST  /api/driver/shipments/:id/delivered

POST  /api/driver/location
POST  /api/driver/shipments/:id/report-delay

POST  /api/driver/shipments/:id/delivery-proof
```

---

# 33. Consumer APIs

```http
GET /api/consumer/dashboard
GET /api/consumer/shipments
GET /api/consumer/shipments/:id
GET /api/consumer/shipments/:id/track
GET /api/consumer/shipments/:id/checkpoints
GET /api/consumer/shipments/:id/prediction

GET /api/consumer/notifications
PATCH /api/consumer/notifications/:id/read
```

Public tracking:

```http
GET /api/public/track/:trackingNumber
```

For public tracking, return only safe information.

Do not expose:

- supplier private information
- driver's private data
- internal database IDs
- sensitive GPS history
- personal contact information

---

# 34. Checkpoint APIs

```http
GET  /api/shipments/:id/checkpoints
POST /api/shipments/:id/checkpoints
PATCH /api/checkpoints/:id
POST /api/checkpoints/:id/arrive
POST /api/checkpoints/:id/complete
```

Normally, automatic geofencing should update checkpoint status.

---

# 35. Location APIs

```http
POST /api/locations
GET  /api/shipments/:id/location
GET  /api/shipments/:id/location-history
```

Example:

```http
POST /api/locations
```

Controller:

```text
locationController.updateLocation()
```

Service:

```text
gpsService.processLocation()
```

The service:

1. Validates coordinates.
2. Stores latest driver location.
3. Creates location history if required.
4. Determines nearest checkpoint.
5. Checks geofence.
6. Updates checkpoint.
7. Calculates ETA.
8. Emits Socket.IO event.
9. Triggers prediction when required.

---

# 36. Controller → Service → Model Architecture

Avoid putting all business logic in controllers.

Bad:

```text
Controller
  ├── database query
  ├── GPS calculation
  ├── Gemini call
  ├── checkpoint logic
  └── socket emit
```

Better:

```text
Route
 ↓
Middleware
 ↓
Controller
 ↓
Service
 ↓
Model / External API
```

Example:

```text
POST /api/locations

locationRoute
      ↓
authMiddleware
      ↓
roleMiddleware("driver")
      ↓
locationController.updateLocation()
      ↓
gpsService.processLocation()
      ├── Location Model
      ├── Checkpoint Service
      ├── ETA Service
      ├── Prediction Service
      └── Socket Service
```

---

# 37. Authorization

Use RBAC:

```text
supplier
driver
consumer
admin
```

Example:

```js
authorize("supplier")
```

A consumer must not be able to call:

```text
POST /api/shipments
```

A driver must not be able to modify:

```text
supplier account
```

A supplier should not be able to fake:

```text
driver GPS location
```

---

# 38. Important Security Rules

## Authentication

Use:

- HTTP-only secure cookies or secure access/refresh token architecture
- Password hashing with bcrypt/Argon2
- Rate limiting
- Input validation

## Authorization

Every shipment request must verify ownership.

For example:

```text
Consumer A requests Shipment X
```

Backend checks:

```text
shipment.consumerId === loggedInUser.id
```

Do not rely only on frontend route protection.

---

# 39. Frontend Page Structure

Recommended single Next.js application:

```text
app/
│
├── login/
├── register/
│
├── supplier/
│   ├── dashboard/
│   ├── orders/
│   ├── orders/create/
│   ├── orders/[id]/
│   ├── orders/[id]/track/
│   ├── drivers/
│   ├── notifications/
│   └── settings/
│
├── driver/
│   ├── dashboard/
│   ├── requests/
│   ├── shipments/
│   ├── shipments/[id]/
│   ├── shipments/[id]/navigation/
│   ├── history/
│   └── profile/
│
├── consumer/
│   ├── dashboard/
│   ├── orders/
│   ├── orders/[id]/
│   ├── orders/[id]/track/
│   ├── notifications/
│   └── profile/
│
└── track/
    └── [trackingNumber]/
```

---

# 40. Shared Frontend Components

```text
components/
├── ui/
├── maps/
│   ├── RouteMap
│   ├── DriverMarker
│   ├── CheckpointMarker
│   └── RoutePolyline
│
├── shipment/
│   ├── ShipmentCard
│   ├── ShipmentStatus
│   ├── ShipmentTimeline
│   ├── CheckpointTimeline
│   ├── ETACard
│   └── DelayAlert
│
├── driver/
│   ├── DriverCard
│   └── DriverStatus
│
└── notifications/
```

---

# 41. Supplier Dashboard UI

Main KPIs:

```text
Total Shipments
Active Shipments
Delivered
Delayed
Available Drivers
```

Shipment table:

```text
Tracking ID
Consumer
Driver
Origin
Destination
Status
ETA
Delay
Actions
```

Actions:

```text
View
Track
Assign Driver
Cancel
```

---

# 42. Driver Dashboard UI

```text
Today's Deliveries
Pending Requests
Active Delivery
Completed Deliveries
```

Primary card:

```text
Nashik → Pune

Status: IN TRANSIT

Next Checkpoint:
Sangamner

ETA:
4:30 PM

[OPEN NAVIGATION]
```

---

# 43. Consumer Dashboard UI

Keep it simpler.

```text
My Orders

INT-10293
Nashik → Pune

Status:
In Transit

Current:
Sinnar

ETA:
6:40 PM

Delay Risk:
Medium

[TRACK SHIPMENT]
```

---

# 44. Shipment Timeline

A reusable timeline component:

```text
✓ Order Created
      │
✓ Driver Assigned
      │
✓ Driver Accepted
      │
✓ Pickup Completed
      │
✓ Nashik
      │
● Sinnar
      │
○ Sangamner
      │
○ Chakan
      │
○ Pune
      │
○ Delivered
```

---

# 45. Notification Flow

Example:

```text
Driver accepts
     ↓
Backend
     ↓
Notification Service
     ├── Supplier notification
     └── Socket event

Checkpoint reached
     ↓
Consumer notification

Delay detected
     ↓
Gemini prediction
     ↓
Delay risk HIGH
     ↓
Consumer + Supplier notification
```

---

# 46. Example Complete Shipment

Supplier:

```text
ABC Logistics
```

creates:

```text
Origin:
Nashik

Destination:
Pune

Consumer:
Rahul Sharma
```

Backend generates:

```text
Tracking:
INT-2026-0001
```

Route:

```text
Nashik
 ↓
Sinnar
 ↓
Sangamner
 ↓
Rajgurunagar
 ↓
Chakan
 ↓
Pune
```

Driver:

```text
Rajesh
MH-15-AB-1234
```

accepts the shipment.

Driver starts trip.

GPS:

```text
Nashik
20.005, 73.789
```

Backend detects:

```text
Pickup completed
```

Driver moves.

GPS reaches Sinnar geofence.

System changes:

```text
Sinnar:
CURRENT
```

Socket.IO sends:

```text
driver:location-updated
checkpoint:reached
```

Consumer UI updates automatically.

Later:

```text
Current speed: 31 km/h
Expected speed: 55 km/h
Traffic: High
```

ETA engine calculates:

```text
Normal ETA: 18:10
New ETA: 18:30
```

Prediction service sends relevant shipment context to Gemini.

Gemini predicts:

```text
Risk: Medium
Delay: 25 minutes
```

Consumer sees:

```text
Estimated delivery:
18:35

Possible delay:
+25 minutes

Reason:
Traffic congestion and reduced vehicle speed
```

Driver reaches Pune.

Status:

```text
OUT_FOR_DELIVERY
```

Driver delivers.

Uploads:

```text
Delivery photo
Receiver name
Signature/confirmation
```

Shipment becomes:

```text
DELIVERED
```

---

# 47. Admin Role — Recommended Addition

Although the original system has three main users, adding an Admin role will make the project much stronger.

Admin can:

- Manage users
- Manage drivers
- View all shipments
- Monitor active vehicles
- View delayed shipments
- View system health
- Manage checkpoints/hubs
- Review failed deliveries
- View analytics
- Manage AI prediction configuration

Pages:

```text
/admin/dashboard
/admin/users
/admin/drivers
/admin/shipments
/admin/analytics
/admin/alerts
```

---

# 48. Analytics

Supplier analytics:

```text
Total Orders
Delivered On Time %
Delayed %
Average Delivery Time
Average Delay
Driver Performance
Route Performance
```

Example:

```text
Nashik → Pune

Orders: 1,250
On-time: 91%
Delayed: 9%
Average delivery: 4h 42m
Average delay: 18m
```

This can become a major project feature.

---

# 49. Important Design Decision: GPS vs Manual Checkpoint

The best design is **hybrid**.

### System automatically:

- Fetches GPS
- Detects geofence
- Updates checkpoint
- Calculates ETA
- Detects abnormal delays

### Driver manually:

- Starts trip
- Confirms pickup
- Reports delay
- Confirms exceptional events
- Completes delivery

This reduces manual work while keeping operational control.

---

# 50. Recommended API Responsibility Table

| Feature | Frontend | Route | Controller | Service | Model |
|---|---|---|---|---|---|
| Create shipment | Supplier | `/shipments` | shipmentController | shipmentService | Shipment |
| Assign driver | Supplier | `/shipments/:id/assign-driver` | shipmentController | driverMatchingService | Shipment, Driver |
| Accept job | Driver | `/driver/shipments/:id/accept` | driverController | shipmentService | Shipment |
| GPS update | Driver | `/locations` | locationController | gpsService | Location |
| Checkpoint | System | internal | checkpointController | checkpointService | Checkpoint |
| ETA | System | internal | predictionController | etaService | Shipment |
| Gemini prediction | System | internal | predictionController | geminiService | Prediction |
| Track shipment | Consumer | `/consumer/shipments/:id/track` | consumerController | trackingService | Shipment, Location, Checkpoint |
| Delivery proof | Driver | `/driver/shipments/:id/delivery-proof` | deliveryController | deliveryService | DeliveryProof |
| Notifications | All | `/notifications` | notificationController | notificationService | Notification |

---

# 51. Recommended Development Order

Do not build everything simultaneously.

## Phase 1 — Authentication

Build:

```text
Register
Login
Logout
Role-based access
```

Roles:

```text
Supplier
Driver
Consumer
```

---

## Phase 2 — Shipment Management

Build:

```text
Supplier dashboard
Create shipment
View shipments
Shipment details
Consumer assignment
```

---

## Phase 3 — Driver Management

Build:

```text
Driver profile
Availability
Available drivers
Driver assignment
Accept/reject shipment
```

---

## Phase 4 — Route & Checkpoints

Build:

```text
Route generation
Checkpoint creation
Checkpoint timeline
```

---

## Phase 5 — GPS

Build:

```text
Driver GPS
Location API
Location storage
Current location
```

---

## Phase 6 — Real-Time Tracking

Add:

```text
Socket.IO
Shipment rooms
Live driver marker
Live status
```

---

## Phase 7 — ETA

Implement:

```text
Distance
Speed
Remaining route
ETA calculation
```

Do this before Gemini.

---

## Phase 8 — Gemini Intelligence

Add:

```text
Delay prediction
Risk classification
Reason generation
Updated ETA
```

---

## Phase 9 — Notifications

Add:

```text
Driver accepted
Checkpoint reached
Delay detected
Out for delivery
Delivered
```

---

## Phase 10 — Delivery

Build:

```text
Delivery proof
Receiver confirmation
Delivered status
History
```

---

## Phase 11 — Analytics/Admin

Finally:

```text
Admin
Analytics
Performance
Reports
```

---

# 52. Most Important System Rule

The system should have **one source of truth** for shipment state.

The shipment lifecycle should be controlled by the backend:

```text
CREATED
→ DRIVER_REQUESTED  ─┬─→ CANCELLED   (supplier cancels before pickup, or driver rejects)
→ ACCEPTED           │
→ PICKED_UP           │
→ IN_TRANSIT          ├─→ FAILED     (delivery attempt fails / undeliverable)
→ OUT_FOR_DELIVERY    │
→ DELIVERED  ─────────┘
```

`CANCELLED` and `FAILED` are terminal states that exist in the `Shipment.status` enum (Section 10) but were missing from this diagram in the original draft — every state in the model should be reachable and shown here, since this is meant to be the single source of truth for the lifecycle.

Frontend should display the state.

Frontend should not independently decide:

```text
"shipment is delivered"
```

The backend validates and changes the state.

---

# 53. Final Project Architecture

```text
                        INTELROUTE
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                 │
      SUPPLIER            DRIVER           CONSUMER
          │                 │                 │
          └─────────────────┼─────────────────┘
                            │
                     NEXT.JS FRONTEND
                            │
                     REST + SOCKET.IO
                            │
                    NODE + EXPRESS API
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
    Shipment             Driver              User
    Service              Service             Service
        │                   │                   │
        ├───────────────┐   │                   │
        │               │   │                   │
   Checkpoint       Location │              Notification
     Service          Service │                 Service
        │               │     │
        └───────────────┼─────┘
                        │
                     MongoDB
                        │
             ┌──────────┴──────────┐
             │                     │
        Routing/Maps           Gemini API
             │                     │
             └──────────┬──────────┘
                        │
                  Intelligence
                        │
                 Delay Prediction
                        │
                     ETA
```

---

# 54. Final Vision

IntelRoute should not be presented as just a CRUD logistics website.

The stronger project definition is:

> **IntelRoute is an intelligent, real-time, multi-role logistics management and shipment visibility platform that connects suppliers, drivers, and consumers through live GPS tracking, route checkpoints, automated driver assignment, ETA estimation, real-time notifications, and AI-assisted delay prediction.**

The most important differentiators are:

1. **Multi-role logistics workflow**
2. **Driver acceptance instead of forced assignment**
3. **Live GPS tracking**
4. **Checkpoint-based shipment visibility**
5. **Automatic geofence-based checkpoint detection**
6. **Real-time Socket.IO updates**
7. **Deterministic ETA engine**
8. **Gemini-powered delay prediction**
9. **Delivery proof**
10. **Supplier operational dashboard**
11. **Consumer-friendly tracking**
12. **Driver-focused mobile-friendly interface**

This gives IntelRoute a clear end-to-end flow:

**Order → Match Driver → Driver Accepts → Pickup → GPS Tracking → Checkpoints → ETA → AI Delay Prediction → Out for Delivery → Delivery Proof → Delivered.**

---

# 55. Project Setup — Monorepo Structure & Tooling

You already have a `frontend/` and `backend/` folder side by side, with Prettier and good practices set up in `backend/`. Keep that split — it's the right call for this project since the two apps deploy separately (frontend to Vercel/Netlify, backend to Render/Railway/EC2) and have different dependency trees.

```text
intelroute/
├── frontend/                 # Next.js app (Supplier/Driver/Consumer/track)
│   ├── app/
│   ├── components/
│   ├── lib/                  # api client, socket client, utils
│   ├── .eslintrc.json
│   ├── .prettierrc
│   ├── .env.local
│   └── package.json
│
├── backend/                  # Node/Express API — already has Prettier + good practices
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── app.js
│   ├── server.js
│   ├── .eslintrc.json
│   ├── .prettierrc
│   ├── .env
│   └── package.json
│
├── .gitignore                 # root-level: node_modules, .env, dist, .next
├── .editorconfig              # keeps indentation/line-endings consistent across both apps
└── README.md
```

### Mirror the backend's tooling into the frontend

Since `backend/` already has Prettier configured well, copy the same config into `frontend/` rather than reinventing it, so formatting is identical across the whole repo:

```bash
# from the frontend/ folder
cp ../backend/.prettierrc .
cp ../backend/.prettierignore .   # if it exists
```

Then add (or confirm) these in `frontend/package.json`:

```json
{
  "scripts": {
    "lint": "next lint",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}
```

If `backend/package.json` has the same `format` / `format:check` scripts, you get a consistent `npm run format` in both folders — no separate learning curve per app.

### Root-level niceties (optional but worth it for a two-folder repo)

- **`.editorconfig`** at the repo root — keeps tab width / line endings consistent even if someone opens only `frontend/` or only `backend/` in their editor.
- **Husky + lint-staged** in each folder (or just `backend/` if that's where it's already set up) — runs Prettier/ESLint on staged files before commit, so bad formatting never reaches `main`.
- **Two `.env` files, never one shared file**: `frontend/.env.local` (public, `NEXT_PUBLIC_*` vars only — API URL, map key) and `backend/.env` (secrets — Mongo URI, JWT secret, Gemini key). Never put a secret key in `frontend/.env.local`; anything prefixed `NEXT_PUBLIC_` ships to the browser.
- **CORS**: since frontend and backend run on different ports/domains in dev, make sure `backend/src/app.js` has `cors({ origin: process.env.CLIENT_URL, credentials: true })` configured early — a very common first bug when wiring these two folders together.
- **Socket.IO CORS** needs the same origin allow-list, separately from Express's CORS middleware — easy to forget and a common source of "socket won't connect" bugs.

---

# 56. Building This in Antigravity

[Antigravity](https://antigravity.google/) is Google's agentic IDE — it can read a spec file like this one and scaffold/implement against it directly. A few practices that make this doc work well as Antigravity's source of truth:

- Keep this `.md` file at the repo root (e.g. `SYSTEM_DESIGN.md`) so Antigravity's agent can reference it in every session instead of you re-explaining the architecture each time.
- Work phase-by-phase (Section 51's development order) rather than asking Antigravity to build everything at once — one phase per prompt/session keeps the agent's context focused and makes review manageable.
- Point the agent at the `backend/` Prettier config explicitly so new frontend code doesn't drift from it.

### Prompt to give Antigravity to start the project

```text
Read SYSTEM_DESIGN.md in this repo — it's the full system design for
IntelRoute, a multi-role (Supplier/Driver/Consumer) logistics and
real-time shipment tracking platform.

The repo already has two folders: `frontend/` (will be Next.js + React
+ TypeScript + Tailwind) and `backend/` (Node/Express, already has
Prettier and linting configured — match that style for anything you
add in `frontend/` too).

For this session, only build Phase 1 from Section 51 (Authentication):
- backend: User model (Section 8), authController + authRoutes
  (register/login/logout/me/refresh), JWT-based auth middleware,
  role middleware for supplier/driver/consumer
- frontend: /login and /register pages, an auth context/hook, and an
  API client (lib/api.ts) that attaches the auth token to requests

Follow the Controller → Service → Model layering from Section 36 —
don't put business logic directly in controllers. Use the folder
structure in Section 7 (backend) and Section 39 (frontend) exactly as
laid out in the doc.

After scaffolding, run the backend's existing lint/format scripts on
any new files and fix anything that doesn't pass before finishing.

Ask me before adding any new dependency that isn't already implied by
this doc.
```

Swap the "For this session, only build Phase 1..." paragraph for whichever phase (2–11, Section 51) you're on next — reusing the same opening three paragraphs each time keeps Antigravity anchored to the doc instead of improvising its own architecture.
