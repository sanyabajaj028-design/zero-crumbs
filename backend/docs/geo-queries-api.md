# MongoDB Geospatial Queries API

The matching engine uses MongoDB's built-in `$near` operator on the `2dsphere` indexes we established in the `User` and `FoodDonation` collections.

## 1. Finding Nearest NGOs/Volunteers

**Endpoint**: `GET /api/match/users?role=[ngo|volunteer]&lng=[LONGITUDE]&lat=[LATITUDE]&radius=[KILOMETERS]`
**Access**: Restaurants or NGOs who need to find active receivers/transporters.

**Example Request**:
```http
GET /api/match/users?role=ngo&lng=-73.935242&lat=40.730610&radius=15
```

**Core MongoDB Query Logic:**
```javascript
User.find({
  role: 'ngo',
  location: {
    $near: {
      $geometry: {
        type: 'Point',
        coordinates: [-73.935242, 40.730610]
      },
      $maxDistance: 15 * 1000 // 15km converted to meters
    }
  }
});
```

## 2. Finding Nearest Available Food

**Endpoint**: `GET /api/match/food?lng=[LONGITUDE]&lat=[LATITUDE]&radius=[KILOMETERS]`
**Access**: NGOs looking for food dynamically on their dashboard map.

**Example Request**:
```http
GET /api/match/food?lng=-73.935242&lat=40.730610&radius=10
```

**Core MongoDB Query Logic:**
```javascript
FoodDonation.find({
  status: 'available',
  location: {
    $near: {
      $geometry: {
        type: 'Point',
        coordinates: [-73.935242, 40.730610]
      },
      $maxDistance: 10 * 1000 // 10km radius bound
    }
  }
}).populate('providerID', 'name phone'); // Auto-fetches the restaurant's contact details seamlessly
```

**Notes:**
Because `$near` naturally sorts the documents from closest to furthest, there is no need to manually compute the haversine formula or `sort()` distance in Node.js. It's incredibly fast out of the box.
