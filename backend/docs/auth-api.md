# Auth API Example Request Bodies

## POST `/api/auth/register`
**Description**: Register a new user (Restaurant, NGO, Volunteer, or Admin).

### Request Body (JSON)
```json
{
  "name": "Fresh Foods Cafe",
  "email": "contact@freshfoods.com",
  "password": "Password123!",
  "role": "restaurant",
  "phone": "+1234567890",
  "location": {
    "type": "Point",
    "coordinates": [-73.935242, 40.730610]
  }
}
```

## POST `/api/auth/login`
**Description**: Login an existing user to receive a JWT token.

### Request Body (JSON)
```json
{
  "email": "contact@freshfoods.com",
  "password": "Password123!"
}
```

## Example Usage of Protected Routes (in other router files)
When building the other route files (`restaurantRoutes.js`, `ngoRoutes.js`), use the `protect` and `authorize` middleware blocks to secure their endpoints.

```javascript
const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

// Only restaurants can upload food
router.post('/upload-food', protect, authorize('restaurant'), uploadFoodController);

// Only NGOs can accept food
router.post('/accept-food', protect, authorize('ngo'), acceptFoodController);
```
