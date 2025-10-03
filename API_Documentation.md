# Rewards & ChildWallet API Documentation

## Overview
This document outlines the required APIs and DTOs for implementing the Rewards Store and Child Wallet functionality in the backend.

## Table of Contents
- [DTOs (Data Transfer Objects)](#dtos-data-transfer-objects)
- [Rewards API Endpoints](#rewards-api-endpoints)
- [Transaction API Endpoints](#transaction-api-endpoints)
- [Balance API Endpoints](#balance-api-endpoints)
- [Reward Redemption API Endpoints](#reward-redemption-api-endpoints)
- [Authentication & Authorization](#authentication--authorization)
- [Error Handling](#error-handling)

---

## DTOs (Data Transfer Objects)

### Reward DTOs

#### Reward Entity
```csharp
public class Reward
{
    public string Id { get; set; }
    public string Title { get; set; }
    public int Cost { get; set; } // Points cost
    public string Image { get; set; } // Image URL
    public string Category { get; set; } // "featured" or "all"
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public bool IsActive { get; set; } = true;
}
```

#### CreateRewardDto
```csharp
public class CreateRewardDto
{
    [Required]
    [StringLength(100)]
    public string Title { get; set; }

    [Required]
    [Range(1, 10000)]
    public int Cost { get; set; }

    [Required]
    [Url]
    public string Image { get; set; }

    [Required]
    [RegularExpression("^(featured|all)$")]
    public string Category { get; set; }
}
```

#### UpdateRewardDto
```csharp
public class UpdateRewardDto
{
    [StringLength(100)]
    public string? Title { get; set; }

    [Range(1, 10000)]
    public int? Cost { get; set; }

    [Url]
    public string? Image { get; set; }

    [RegularExpression("^(featured|all)$")]
    public string? Category { get; set; }

    public bool? IsActive { get; set; }
}
```

#### RewardDto (Response)
```csharp
public class RewardDto
{
    public string Id { get; set; }
    public string Title { get; set; }
    public int Cost { get; set; }
    public string Image { get; set; }
    public string Category { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public bool IsActive { get; set; }
}
```

### Transaction DTOs

#### Transaction Entity
```csharp
public class Transaction
{
    public string Id { get; set; }
    public string ChildId { get; set; } // Foreign key to child
    public string Description { get; set; }
    public int Amount { get; set; } // Points amount (positive for earned, negative for spent)
    public string Type { get; set; } // "earned" or "spent"
    public string? TaskId { get; set; } // Optional: if transaction is from task completion
    public string? RewardId { get; set; } // Optional: if transaction is from reward redemption
    public DateTime CreatedAt { get; set; }
}
```

#### CreateTransactionDto
```csharp
public class CreateTransactionDto
{
    [Required]
    public string ChildId { get; set; }

    [Required]
    [StringLength(200)]
    public string Description { get; set; }

    [Required]
    public int Amount { get; set; }

    [Required]
    [RegularExpression("^(earned|spent)$")]
    public string Type { get; set; }

    public string? TaskId { get; set; }
    public string? RewardId { get; set; }
}
```

#### TransactionDto (Response)
```csharp
public class TransactionDto
{
    public string Id { get; set; }
    public string Date { get; set; } // Formatted date string (e.g., "July 20, 2024")
    public string Description { get; set; }
    public int Amount { get; set; }
    public string Type { get; set; }
}
```

### Balance DTOs

#### ChildBalance Entity
```csharp
public class ChildBalance
{
    public string Id { get; set; }
    public string ChildId { get; set; } // Foreign key to child
    public int CurrentBalance { get; set; } // Current points balance
    public int TotalEarned { get; set; } // Total points earned
    public int TotalSpent { get; set; } // Total points spent
    public DateTime LastUpdated { get; set; }
}
```

#### BalanceDto (Response)
```csharp
public class BalanceDto
{
    public int CurrentBalance { get; set; }
    public int TotalEarned { get; set; }
    public int TotalSpent { get; set; }
}
```

#### UpdateBalanceDto
```csharp
public class UpdateBalanceDto
{
    [Required]
    public string ChildId { get; set; }

    [Required]
    public int Amount { get; set; } // Positive to add, negative to subtract

    [Required]
    [RegularExpression("^(earned|spent)$")]
    public string Type { get; set; }

    [Required]
    [StringLength(200)]
    public string Description { get; set; }

    public string? TaskId { get; set; }
    public string? RewardId { get; set; }
}
```

### Reward Redemption DTOs

#### RewardRedemption Entity
```csharp
public class RewardRedemption
{
    public string Id { get; set; }
    public string ChildId { get; set; }
    public string RewardId { get; set; }
    public int PointsSpent { get; set; }
    public DateTime RedeemedAt { get; set; }
    public string Status { get; set; } // "pending", "approved", "denied"
    public string? Notes { get; set; }
}
```

#### RedeemRewardDto
```csharp
public class RedeemRewardDto
{
    [Required]
    public string ChildId { get; set; }

    [Required]
    public string RewardId { get; set; }
}
```

#### RedemptionResponseDto
```csharp
public class RedemptionResponseDto
{
    public bool Success { get; set; }
    public string Message { get; set; }
    public int NewBalance { get; set; }
    public string? Error { get; set; }
}
```

### Generic Response DTOs

#### ApiResponse<T>
```csharp
public class ApiResponse<T>
{
    public bool Success { get; set; }
    public T Data { get; set; }
    public string Message { get; set; }
    public string? Error { get; set; }
}
```

#### PaginatedResponse<T>
```csharp
public class PaginatedResponse<T>
{
    public List<T> Items { get; set; }
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}
```

---

## Rewards API Endpoints

### Get All Rewards
```http
GET /api/rewards
```

**Query Parameters:**
- `category` (optional): Filter by category ("featured" or "all")
- `isActive` (optional): Filter by active status (true/false)
- `page` (optional): Page number for pagination
- `pageSize` (optional): Number of items per page

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "reward-1",
      "title": "Remote Control Car",
      "cost": 50,
      "image": "https://example.com/image.jpg",
      "category": "featured",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": null,
      "isActive": true
    }
  ],
  "message": "Rewards retrieved successfully"
}
```

### Get Featured Rewards
```http
GET /api/rewards/featured
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "reward-1",
      "title": "Remote Control Car",
      "cost": 50,
      "image": "https://example.com/image.jpg",
      "category": "featured",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": null,
      "isActive": true
    }
  ],
  "message": "Featured rewards retrieved successfully"
}
```

### Get Reward by ID
```http
GET /api/rewards/{id}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "reward-1",
    "title": "Remote Control Car",
    "cost": 50,
    "image": "https://example.com/image.jpg",
    "category": "featured",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": null,
    "isActive": true
  },
  "message": "Reward retrieved successfully"
}
```

### Create Reward (Admin Only)
```http
POST /api/rewards
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "title": "New Reward",
  "cost": 75,
  "image": "https://example.com/new-image.jpg",
  "category": "all"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "reward-new",
    "title": "New Reward",
    "cost": 75,
    "image": "https://example.com/new-image.jpg",
    "category": "all",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": null,
    "isActive": true
  },
  "message": "Reward created successfully"
}
```

### Update Reward (Admin Only)
```http
PUT /api/rewards/{id}
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "title": "Updated Reward",
  "cost": 100,
  "isActive": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "reward-1",
    "title": "Updated Reward",
    "cost": 100,
    "image": "https://example.com/image.jpg",
    "category": "featured",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T12:00:00Z",
    "isActive": false
  },
  "message": "Reward updated successfully"
}
```

### Delete Reward (Admin Only)
```http
DELETE /api/rewards/{id}
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": null,
  "message": "Reward deleted successfully"
}
```

---

## Transaction API Endpoints

### Get Child's Transactions
```http
GET /api/children/{childId}/transactions
Authorization: Bearer {token}
```

**Query Parameters:**
- `type` (optional): Filter by type ("earned" or "spent")
- `page` (optional): Page number for pagination
- `pageSize` (optional): Number of items per page
- `startDate` (optional): Filter transactions from this date
- `endDate` (optional): Filter transactions to this date

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "transaction-1",
        "date": "July 20, 2024",
        "description": "Completed 'Clean your room' task",
        "amount": 50,
        "type": "earned"
      },
      {
        "id": "transaction-2",
        "date": "July 19, 2024",
        "description": "Redeemed 'Toy Car' reward",
        "amount": 100,
        "type": "spent"
      }
    ],
    "totalCount": 2,
    "pageNumber": 1,
    "pageSize": 10,
    "totalPages": 1
  },
  "message": "Transactions retrieved successfully"
}
```

### Create Transaction
```http
POST /api/transactions
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "childId": "child-1",
  "description": "Completed 'Walk the dog' task",
  "amount": 25,
  "type": "earned",
  "taskId": "task-1"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "transaction-new",
    "date": "July 21, 2024",
    "description": "Completed 'Walk the dog' task",
    "amount": 25,
    "type": "earned"
  },
  "message": "Transaction created successfully"
}
```

---

## Balance API Endpoints

### Get Child's Balance
```http
GET /api/children/{childId}/balance
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "currentBalance": 255,
    "totalEarned": 375,
    "totalSpent": 120
  },
  "message": "Balance retrieved successfully"
}
```

### Update Child's Balance
```http
PUT /api/children/{childId}/balance
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "childId": "child-1",
  "amount": 50,
  "type": "earned",
  "description": "Completed 'Do homework' task",
  "taskId": "task-2"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "currentBalance": 305,
    "totalEarned": 425,
    "totalSpent": 120
  },
  "message": "Balance updated successfully"
}
```

---

## Reward Redemption API Endpoints

### Redeem Reward
```http
POST /api/rewards/redeem
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "childId": "child-1",
  "rewardId": "reward-1"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "success": true,
    "message": "Reward redeemed successfully!",
    "newBalance": 205,
    "error": null
  },
  "message": "Redemption processed successfully"
}
```

**Response (Insufficient Balance):**
```json
{
  "success": false,
  "data": {
    "success": false,
    "message": "Insufficient balance",
    "newBalance": 50,
    "error": "You need 25 more points to redeem this reward"
  },
  "message": "Redemption failed"
}
```

### Get Child's Redemptions
```http
GET /api/children/{childId}/redemptions
Authorization: Bearer {token}
```

**Query Parameters:**
- `status` (optional): Filter by status ("pending", "approved", "denied")
- `page` (optional): Page number for pagination
- `pageSize` (optional): Number of items per page

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "redemption-1",
        "childId": "child-1",
        "rewardId": "reward-1",
        "pointsSpent": 50,
        "redeemedAt": "2024-07-20T10:00:00Z",
        "status": "approved",
        "notes": null
      }
    ],
    "totalCount": 1,
    "pageNumber": 1,
    "pageSize": 10,
    "totalPages": 1
  },
  "message": "Redemptions retrieved successfully"
}
```

### Approve Redemption (Parent/Admin Only)
```http
PUT /api/redemptions/{id}/approve
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "notes": "Approved by parent"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "redemption-1",
    "childId": "child-1",
    "rewardId": "reward-1",
    "pointsSpent": 50,
    "redeemedAt": "2024-07-20T10:00:00Z",
    "status": "approved",
    "notes": "Approved by parent"
  },
  "message": "Redemption approved successfully"
}
```

### Deny Redemption (Parent/Admin Only)
```http
PUT /api/redemptions/{id}/deny
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "notes": "Not appropriate for child's age"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "redemption-1",
    "childId": "child-1",
    "rewardId": "reward-1",
    "pointsSpent": 50,
    "redeemedAt": "2024-07-20T10:00:00Z",
    "status": "denied",
    "notes": "Not appropriate for child's age"
  },
  "message": "Redemption denied successfully"
}
```

---

## Authentication & Authorization

### Required Roles
- **Child**: Can view rewards, redeem rewards, view own transactions and balance
- **Parent**: Can view all child data, approve/deny redemptions, manage rewards
- **Admin**: Full access to all endpoints

### Authorization Headers
All protected endpoints require:
```http
Authorization: Bearer {jwt_token}
```

### Role-based Access Control
- Child users can only access their own data
- Parent users can access their children's data
- Admin users have full system access

---

## Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "data": null,
  "message": "Error message",
  "error": "Detailed error information"
}
```

### Common HTTP Status Codes
- `200 OK`: Request successful
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflict (e.g., insufficient balance)
- `500 Internal Server Error`: Server error

### Validation Errors
```json
{
  "success": false,
  "data": null,
  "message": "Validation failed",
  "error": {
    "title": ["Title is required"],
    "cost": ["Cost must be between 1 and 10000"]
  }
}
```

---

## Database Schema Considerations

### Recommended Indexes
- `Rewards.Category` - For filtering by category
- `Rewards.IsActive` - For filtering active rewards
- `Transactions.ChildId` - For child transaction queries
- `Transactions.CreatedAt` - For date range queries
- `ChildBalance.ChildId` - For balance lookups

### Foreign Key Relationships
- `Transactions.ChildId` → `Children.Id`
- `Transactions.TaskId` → `Tasks.Id` (optional)
- `Transactions.RewardId` → `Rewards.Id` (optional)
- `RewardRedemptions.ChildId` → `Children.Id`
- `RewardRedemptions.RewardId` → `Rewards.Id`
- `ChildBalance.ChildId` → `Children.Id`

This documentation provides a complete specification for implementing the backend APIs and DTOs needed to support the Rewards Store and Child Wallet functionality.
