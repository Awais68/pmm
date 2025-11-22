# API Documentation

## Base URL

```
http://localhost:3000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Authentication Endpoints

### Register User

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "64abc123...",
      "name": "John Doe",
      "email": "john@example.com",
      "theme": "light"
    }
  }
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}
```

### Get Current User

```http
GET /api/user
Authorization: Bearer <token>
```

### Update User Profile

```http
PUT /api/user
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "theme": "dark"
}
```

## Task Management

### List Tasks

```http
GET /api/tasks?status=pending&category=Work&month=2024-01
Authorization: Bearer <token>
```

### Create Task

```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project report",
  "description": "Finish Q1 report",
  "deadline": "2024-01-15T10:00:00Z",
  "priority": "high",
  "category": "Work",
  "isMonthlyRepeating": false
}
```

### Update Task

```http
PUT /api/tasks/[id]
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "done",
  "completedAt": "2024-01-10T15:30:00Z"
}
```

### Delete Task (Soft Delete)

```http
DELETE /api/tasks/[id]
Authorization: Bearer <token>
```

### Delete Task (Permanent)

```http
DELETE /api/tasks/[id]?permanent=true
Authorization: Bearer <token>
```

### Restore Task

```http
PUT /api/tasks/[id]/restore
Authorization: Bearer <token>
```

## Shopping Lists

### List Shopping Lists

```http
GET /api/shopping?isActive=true
Authorization: Bearer <token>
```

### Create Shopping List

```http
POST /api/shopping
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Weekly Grocery",
  "items": [
    {
      "title": "Rice",
      "quantity": 5,
      "price": 250,
      "category": "Grains"
    },
    {
      "title": "Milk",
      "quantity": 2,
      "price": 120,
      "category": "Dairy"
    }
  ]
}
```

### Update Shopping List

```http
PUT /api/shopping/[id]
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "title": "Rice",
      "quantity": 5,
      "price": 250,
      "category": "Grains",
      "isCompleted": true
    }
  ]
}
```

## Milk Records

### List Milk Records

```http
GET /api/milk?month=2024-01&category=buffalo
Authorization: Bearer <token>
```

### Create Milk Record

```http
POST /api/milk
Authorization: Bearer <token>
Content-Type: application/json

{
  "date": "2024-01-15",
  "liters": 3.5,
  "ratePerLiter": 60,
  "category": "buffalo",
  "notes": "Morning delivery"
}
```

## Baby Care

### List Baby Profiles

```http
GET /api/baby
Authorization: Bearer <token>
```

### Create Baby Profile

```http
POST /api/baby
Authorization: Bearer <token>
Content-Type: application/json

{
  "babyName": "Emma",
  "dateOfBirth": "2023-06-15",
  "gender": "female",
  "bloodGroup": "O+"
}
```

### Add Log Entry

```http
POST /api/baby/[id]/diaper
Authorization: Bearer <token>
Content-Type: application/json

{
  "timestamp": "2024-01-15T10:30:00Z",
  "type": "wet",
  "notes": "Changed after feeding"
}
```

Log types: `diaper`, `feeding`, `sleep`, `vaccination`, `medicine`, `doctor`, `growth`

## Notes

### List Notes

```http
GET /api/notes?category=Ideas
Authorization: Bearer <token>
```

### Create Note with AI

```http
POST /api/notes
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Project Planning",
  "content": "We need to focus on user experience, performance optimization, and scalability...",
  "useAI": true
}
```

### Update Note

```http
PUT /api/notes/[id]
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "isPinned": true
}
```

## Office Tasks

### List Office Tasks

```http
GET /api/office?project=Website&status=in-progress
Authorization: Bearer <token>
```

### Create Office Task

```http
POST /api/office
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Implement user authentication",
  "description": "Add JWT-based auth",
  "project": "Website Redesign",
  "priority": "high",
  "deadline": "2024-02-01",
  "tags": ["frontend", "security"]
}
```

### Update Task Progress

```http
PUT /api/office/[id]
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in-progress",
  "progress": 45
}
```

## Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message here"
}
```

## HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

Currently no rate limiting is implemented. For production, implement rate limiting:

- 100 requests per 15 minutes per IP
- 1000 requests per hour per user

## Pagination

For future implementation:

```http
GET /api/tasks?page=1&limit=20
```

## Filtering & Sorting

```http
GET /api/tasks?sort=deadline&order=asc&filter=priority:high
```

---

For more details, see the main README.md file.
