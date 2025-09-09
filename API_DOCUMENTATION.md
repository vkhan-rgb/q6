# QR Code Management System - API Documentation

## 🔐 Authentication

All API endpoints (except public QR redirect and register/login) require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 📚 Table of Contents

1. [👤 User Authentication & Management](#user-authentication--management)
2. [🎯 QR Code Management](#qr-code-management)
3. [🎨 QR Code Styling & Customization](#qr-code-styling--customization)
4. [📊 Analytics & Reporting](#analytics--reporting)
5. [🔑 Activation Keys](#activation-keys)
6. [📬 Notifications](#notifications)
7. [🛡️ Admin Panel](#admin-panel)
8. [🚀 Admin Monitoring & Security](#admin-monitoring--security)
9. [📝 Error Responses](#error-responses)

---

## 👤 User Authentication & Management

### Register
**POST** `/api/auth/register`

Creates a new user account.

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "user-id",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "qrCodeQuota": 10,
    "usedQuota": 0,
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "token": "jwt-token-string"
}
```

### Login
**POST** `/api/auth/login`

Authenticates user and returns JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** Same as register

### Get Current User
**GET** `/api/auth/me`

Returns current authenticated user's information.

**Response:**
```json
{
  "user": {
    "id": "user-id",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "qrCodeQuota": 10,
    "usedQuota": 2,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

### Update Profile
**PUT** `/api/auth/profile`

Updates user's profile information.

**Request Body:**
```json
{
  "fullName": "John Updated",
  "email": "john.updated@example.com"
}
```

### Change Password
**PUT** `/api/auth/change-password`

Changes user's password.

**Request Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

### Logout
**POST** `/api/auth/logout`

Logs out the user (for admins, also deactivates admin session).

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

---

## 🎯 QR Code Management

### Create QR Code
**POST** `/api/qr-codes`

Creates a new QR code with full customization options.

#### Basic QR Code Creation
**Minimal Request Body:**
```json
{
  "name": "My QR Code",
  "destinationUrl": "https://example.com",
  "category": "website" // Optional category for organization
}
```

#### QR Code Creation with Styling
**Полный список всех доступных параметров для настройки QR-кода:**
```json
{
  // === ОБЯЗАТЕЛЬНЫЕ ПАРАМЕТРЫ ===
  "name": "Styled QR Code", // Название QR-кода для идентификации
  "destinationUrl": "https://example.com", // URL куда будет перенаправляться пользователь
  
  // === НЕОБЯЗАТЕЛЬНЫЕ ПАРАМЕТРЫ ===
  "category": "marketing", // Категория для организации (любой текст)
  
  // === ОСНОВНЫЕ ТОЧКИ QR-КОДА ===
  "dotsColor": "#2563eb", // Цвет основных точек QR-кода
  "dotsType": "rounded", // Тип точек: "square", "rounded", "classy", "classy-rounded", "extra-rounded", "dots"
  
  // === ФОН QR-КОДА ===
  "backgroundColorSolid": "#ffffff", // Сплошной цвет фона
  // ИЛИ градиент (переопределяет сплошной цвет):
  "backgroundGradientType": "linear", // Тип градиента: "linear" или "radial"
  "backgroundGradientColor1": "#f8fafc", // Первый цвет градиента
  "backgroundGradientColor2": "#e2e8f0", // Второй цвет градиента
  
  // === НАСТРОЙКИ "ГЛАЗ" (3 угловых квадрата) ===
  // Внешние рамки глаз:
  "cornerSquareColor": "#1e40af", // Цвет внешних рамок
  "cornerSquareType": "extra-rounded", // Тип: "square", "extra-rounded", "dot"
  "cornerSquareGradientType": "linear", // Градиент для рамок: "linear" или "radial"
  "cornerSquareGradientColor1": "#ff0000", // Первый цвет градиента рамок
  "cornerSquareGradientColor2": "#0000ff", // Второй цвет градиента рамок
  
  // Внутренние точки глаз:
  "cornerDotColor": "#3b82f6", // Цвет внутренних точек
  "cornerDotType": "dot", // Тип: "square", "dot", "rounded"
  "cornerDotGradientType": "radial", // Градиент для точек: "linear" или "radial"
  "cornerDotGradientColor1": "#ff0000", // Первый цвет градиента точек
  "cornerDotGradientColor2": "#0000ff", // Второй цвет градиента точек
  
  // === НАСТРОЙКИ ЛОГОТИПА ===
  "logo": "data:image/png;base64,iVBORw0KGgoAAAANSUhE...", // Base64 строка изображения
  "logoSize": 40, // Размер логотипа в процентах от размера QR-кода (0-100)
  "logoBackgroundColor": "#ffffff", // Цвет фона за логотипом
  "logoMargin": 5, // Отступ вокруг логотипа в пикселях
  "removeLogoBg": false, // Убрать фон логотипа: true/false
  
  // === РАЗМЕРЫ И ТЕХНИЧЕСКИЕ НАСТРОЙКИ ===
  "width": 400, // Ширина QR-кода в пикселях
  "height": 400, // Высота QR-кода в пикселях
  "margin": 10, // Внешний отступ вокруг QR-кода в пикселях
  "errorCorrectionLevel": "M", // Уровень коррекции ошибок: "L", "M", "Q", "H"
  
  // === СТАТУС ===
  "isActive": true // Активен ли QR-код: true/false
}
```

**Примечания по использованию:**
- Все числовые поля могут быть переданы как числа или строки
- Boolean поля могут быть true/false или строками "true"/"false" 
- Градиенты переопределяют сплошные цвета
- Логотип должен быть в формате Base64
- При отсутствии параметров используются значения по умолчанию

#### Примеры использования

**Простой QR-код (минимальные параметры):**
```json
{
  "name": "Простой QR",
  "destinationUrl": "https://mywebsite.com"
}
```

**QR-код с логотипом:**
```json
{
  "name": "QR с логотипом",
  "destinationUrl": "https://mycompany.com",
  "logo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "logoSize": 30,
  "logoBackgroundColor": "#ffffff",
  "removeLogoBg": false
}
```

**Стильный QR-код с градиентом:**
```json
{
  "name": "Градиентный QR",
  "destinationUrl": "https://example.com",
  "dotsType": "rounded",
  "dotsColor": "#6366f1",
  "backgroundGradientType": "radial",
  "backgroundGradientColor1": "#f3f4f6",
  "backgroundGradientColor2": "#e5e7eb",
  "cornerSquareType": "extra-rounded",
  "cornerDotType": "dot"
}
```

**Note:** For detailed explanation of all styling options and their effects, see the [QR Code Styling & Customization](#qr-code-styling--customization) section below.

**Response:**
```json
{
  "id": "8f089b00-5430-4230-b413-d100649827d8",
  "userId": "fc1bf65b-7442-456c-a39f-a27585401ff5",
  "name": "My QR Code",
  "destinationUrl": "https://example.com",
  "shortCode": "8f089b00",
  "category": "website",
  "scanCount": 0,
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### Get User's QR Codes
**GET** `/api/qr-codes`

Returns all QR codes for the authenticated user.

**Response:**
```json
[
  {
    "id": "8f089b00-5430-4230-b413-d100649827d8",
    "name": "My QR Code",
    "destinationUrl": "https://example.com",
    "shortCode": "8f089b00",
    "scanCount": 42,
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

### Update QR Code (Full Update)
**PUT** `/api/qr-codes/:id`

Updates all fields of an existing QR code. User must own the QR code.

**Request Body:** Same as create request with optional styling parameters.

### Update QR Code (Partial Update)
**PATCH** `/api/qr-codes/:id`

Updates specific fields of an existing QR code. User must own the QR code.

**Request Body (Example):**
```json
{
  "name": "Updated QR Code Name",
  "destinationUrl": "https://new-url.com",
  "isActive": false
}
```

### Delete QR Code
**DELETE** `/api/qr-codes/:id`

Deletes a QR code. User must own the QR code.

**Response:**
```json
{
  "message": "QR code deleted successfully"
}
```

### QR Code Access (Public Endpoint)
**GET** `/qr/:shortCode`

Public endpoint for QR code scanning. Automatically tracks analytics and redirects to destination URL.

**Response:** HTTP 302 redirect to the destination URL

**Analytics Tracking:** This endpoint automatically captures:
- IP address and geolocation (country, city)
- Device information (mobile, tablet, desktop)
- Browser and operating system
- Referrer information
- Timestamp of scan

---

## 🎨 QR Code Styling & Customization

All QR codes can be extensively customized with visual styling options. These parameters can be included in both POST (create) and PATCH/PUT (update) requests.

### Basic Styling Parameters

#### Logo Settings
```json
{
  "logo": "data:image/png;base64,...", // Base64 encoded logo image
  "logoSize": 50, // Logo size percentage (0-100), default: 50
  "logoBackgroundColor": "#FFFFFF", // Logo background color, default: "#FFFFFF"
  "logoMargin": 0, // Logo margin in pixels, default: 0
  "removeLogoBg": false // Remove logo background, default: false
}
```

#### Dimensions & Margins
```json
{
  "width": 300, // QR code width in pixels, default: 300
  "height": 300, // QR code height in pixels, default: 300
  "margin": 0 // QR code margin in pixels, default: 0
}
```

#### Error Correction Level
```json
{
  "errorCorrectionLevel": "M" // L, M, Q, H - default: "M"
}
```

**Error Correction Levels:**
- `L`: Low (~7% data recovery capability)
- `M`: Medium (~15% data recovery capability) - **Default**
- `Q`: Quartile (~25% data recovery capability)
- `H`: High (~30% data recovery capability)

### Advanced Pattern Styling

#### Data Dots (Main Pattern)
```json
{
  "dotsColor": "#000000", // Dots color, default: "#000000"
  "dotsType": "square" // Dot pattern type, default: "square"
}
```

**Available Dots Types (главные точки QR-кода):**
- `square`: Стандартные квадратные точки - классический вид QR-кода
- `rounded`: Точки с закруглёнными углами - более мягкий внешний вид
- `classy`: Элегантный прямоугольный стиль - вытянутые точки для стильного дизайна
- `classy-rounded`: Элегантный стиль с закруглёнными углами - сочетание стиля и мягкости
- `extra-rounded`: Максимальное закругление точек - очень мягкий органичный вид
- `dots`: Круглые точки - полностью круглые элементы вместо квадратов

**Визуальные эффекты:** Разные типы точек влияют на общий внешний вид QR-кода - от строгого делового (`square`) до современного дружелюбного (`dots`, `extra-rounded`).

#### Background Styling

**Solid Background:**
```json
{
  "backgroundColorSolid": "#FFFFFF" // Solid background color, default: "#FFFFFF"
}
```

**Gradient Background:**
```json
{
  "backgroundGradientType": "linear", // "linear" or "radial"
  "backgroundGradientColor1": "#FF0000", // First gradient color
  "backgroundGradientColor2": "#0000FF" // Second gradient color
}
```

**Note:** When gradient is specified, it overrides the solid background color.

### Eye Pattern Customization

QR codes have three "eyes" (corner squares) that help with positioning detection.

#### Corner Squares (Outer Eye Frame)
```json
{
  "cornerSquareColor": "#000000", // Corner square color, default: "#000000"
  "cornerSquareType": "square" // Corner square style, default: "square"
}
```

**Available Corner Square Types (внешние рамки "глаз"):**
- `square`: Стандартные квадратные углы - классический строгий вид
- `extra-rounded`: Сильно закруглённые углы - мягкий современный стиль
- `dot`: Круглые угловые квадраты - полностью круглые "глаза" для уникального дизайна

**Важно:** "Глаза" QR-кода (3 угловых квадрата) критически важны для сканирования - они помогают сканерам определить ориентацию кода.

**Corner Square Gradients:**
```json
{
  "cornerSquareGradientType": "linear", // "linear" or "radial"
  "cornerSquareGradientColor1": "#FF0000", // First gradient color
  "cornerSquareGradientColor2": "#0000FF" // Second gradient color
}
```

#### Corner Dots (Inner Eye Pattern)
```json
{
  "cornerDotColor": "#000000", // Corner dot color, default: "#000000"
  "cornerDotType": "square" // Corner dot style, default: "square"
}
```

**Available Corner Dot Types (внутренние точки "глаз"):**
- `square`: Квадратные внутренние точки - чёткий геометричный вид
- `dot`: Круглые внутренние точки - мягкий органичный стиль
- `rounded`: Закруглённые внутренние точки - компромисс между строгостью и мягкостью

**Совет по дизайну:** Для лучшего визуального эффекта комбинируйте типы - например, `cornerSquareType: "extra-rounded"` с `cornerDotType: "dot"` создаёт гармоничный современный вид.

**Corner Dot Gradients:**
```json
{
  "cornerDotGradientType": "radial", // "linear" or "radial"
  "cornerDotGradientColor1": "#FF0000", // First gradient color
  "cornerDotGradientColor2": "#0000FF" // Second gradient color
}
```

### Complete Styling Example
```json
{
  "name": "Styled QR Code",
  "destinationUrl": "https://example.com",
  "category": "marketing",
  
  // Logo
  "logo": "data:image/png;base64,iVBORw0KGgoAAAANS...",
  "logoSize": 40,
  "logoBackgroundColor": "#FFFFFF",
  "logoMargin": 5,
  "removeLogoBg": false,
  
  // Dimensions
  "width": 400,
  "height": 400,
  "margin": 10,
  
  // Pattern
  "dotsColor": "#2563eb",
  "dotsType": "rounded",
  
  // Background
  "backgroundGradientType": "linear",
  "backgroundGradientColor1": "#f8fafc",
  "backgroundGradientColor2": "#e2e8f0",
  
  // Corner squares
  "cornerSquareColor": "#1e40af",
  "cornerSquareType": "extra-rounded",
  
  // Corner dots
  "cornerDotColor": "#3b82f6",
  "cornerDotType": "dot",
  
  // Error correction
  "errorCorrectionLevel": "H"
}
```

---

## 📊 Analytics & Reporting

### Get User Analytics Dashboard
**GET** `/api/analytics/dashboard`

Returns overview statistics for the authenticated user.

**Response:**
```json
{
  "totalQrCodes": 5,
  "totalScans": 142,
  "monthlyScans": 89,
  "remainingQuota": 5
}
```

### Get Chart Analytics
**GET** `/api/analytics/charts/:timeRange`

Returns time-series data for charts. Time range can be `7d`, `30d`, or `90d`.

**Response:**
```json
{
  "scanTrends": [
    {
      "date": "Jan 01",
      "scans": 12
    }
  ],
  "deviceBreakdown": [
    {
      "device": "Mobile",
      "count": 89,
      "percentage": 62.7
    }
  ],
  "topQrCodes": [
    {
      "id": "qr-id",
      "name": "My QR Code",
      "scans": 45
    }
  ]
}
```

### Get QR Code Analytics
**GET** `/api/analytics/qr-code/:id`

Returns detailed analytics for a specific QR code.

**Response:**
```json
{
  "totalScans": 45,
  "recentScans": [
    {
      "country": "USA",
      "city": "New York",
      "device": "iPhone",
      "browser": "Safari",
      "scannedAt": "2024-01-01T12:00:00Z"
    }
  ],
  "deviceStats": {
    "mobile": 78,
    "desktop": 22,
    "tablet": 0
  },
  "geolocationStats": [
    {
      "country": "USA",
      "count": 30
    }
  ]
}
```

### Get Recent Scans
**GET** `/api/analytics/scans/:timeRange?page=1&limit=50`

Returns paginated list of recent scans for user's QR codes.

**Response:**
```json
{
  "scans": [
    {
      "qrCodeName": "My QR Code",
      "qrCodeId": "qr-id",
      "ipAddress": "192.168.1.1",
      "country": "USA",
      "city": "New York", 
      "device": "iPhone",
      "browser": "Safari",
      "os": "iOS",
      "scannedAt": "2024-01-01T12:00:00Z"
    }
  ],
  "totalCount": 142,
  "page": 1,
  "limit": 50
}
```

---

## 🔑 Activation Keys

### Use Activation Key
**POST** `/api/activation-keys/use`

Allows users to use an activation key to increase their QR code quota.

**Request Body:**
```json
{
  "keyCode": "ABCD-1234-EFGH-5678"
}
```

**Response:**
```json
{
  "message": "Activation key used successfully"
}
```

**Error Responses:**
- `400`: Invalid or expired activation key
- `400`: User has already used an activation key

---

## 📬 Notifications

### Get User Notifications
**GET** `/api/notifications`

Returns all notifications for the authenticated user (both global and user-specific).

**Response:**
```json
[
  {
    "id": "notification-id",
    "title": "Welcome!",
    "message": "Welcome to our QR code platform",
    "type": "info",
    "isGlobal": true,
    "isRead": false,
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

### Mark Notification as Read
**POST** `/api/notifications/:id/read`

Marks a specific notification as read.

**Response:**
```json
{
  "message": "Notification marked as read"
}
```

### Mark All Notifications as Read
**POST** `/api/notifications/read-all`

Marks all user notifications as read.

**Response:**
```json
{
  "message": "All notifications marked as read"
}
```

---

## 🛡️ Admin Panel

**Note:** All admin endpoints require the user to have `admin` role and valid JWT token with `Authorization: Bearer <your_jwt_token>`. The same JWT token from login is used - the system automatically checks if the user has admin privileges.

### User Management

#### Get All Users
**GET** `/api/admin/users`

Returns list of all users in the system.

**Response:**
```json
[
  {
    "id": "user-id",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "qrCodeQuota": 10,
    "usedQuota": 3,
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### Update User
**PUT** `/api/admin/users/:userId`

Updates user information. Can change role, quota, and profile details.

**Request Body:**
```json
{
  "fullName": "Updated Name",
  "email": "new@email.com",
  "role": "admin", // "user" or "admin"
  "qrCodeQuota": 50
}
```

#### Delete User
**DELETE** `/api/admin/users/:userId`

Deletes a user account. Admin cannot delete their own account.

**Response:**
```json
{
  "message": "User deleted successfully"
}
```

#### Reset User Password
**POST** `/api/admin/users/:userId/reset-password`

Resets user's password and sends notification with temporary password.

**Response:**
```json
{
  "message": "Password reset successfully",
  "tempPassword": "generated-temp-password"
}
```

### Activation Keys Management

#### Get All Activation Keys
**GET** `/api/admin/activation-keys`

Returns list of all activation keys.

**Response:**
```json
[
  {
    "id": "key-id",
    "keyCode": "ABCD-1234-EFGH-5678",
    "qrCodeQuantity": 25,
    "isUsed": false,
    "usedBy": null,
    "expiresAt": "2024-12-31T23:59:59Z",
    "createdAt": "2024-01-01T00:00:00Z",
    "usedAt": null
  }
]
```

#### Create Activation Key
**POST** `/api/admin/activation-keys`

Creates a new activation key.

**Request Body:**
```json
{
  "qrCodeQuantity": 25,
  "expiresAt": "2024-12-31T23:59:59Z" // Optional
}
```

### Notification Management

#### Create Notification
**POST** `/api/admin/notifications`

Creates a notification for users.

**Request Body:**
```json
{
  "title": "System Maintenance",
  "message": "Scheduled maintenance tonight at 2 AM",
  "type": "warning", // "info", "success", "warning", "error"
  "isGlobal": true, // true for all users, false for specific user
  "userId": "user-id" // Required if isGlobal is false
}
```

#### Delete Notification
**DELETE** `/api/admin/notifications/:id`

Deletes a notification.

**Response:**
```json
{
  "message": "Notification deleted successfully"
}
```

### System Statistics

#### Get System Stats
**GET** `/api/admin/stats`

Returns overall system statistics.

**Response:**
```json
{
  "totalUsers": 150,
  "totalQrCodes": 1250,
  "totalScans": 5420,
  "totalActivationKeys": 25
}
```

---

## 🚀 Admin Monitoring & Security

### Get Admin Activity Logs
**GET** `/api/admin/activity-logs?adminId=<id>&limit=100`

Returns detailed logs of admin activities for security monitoring.

**Query Parameters:**
- `adminId` (optional): Filter by specific admin ID
- `limit` (optional): Maximum number of records (default: 100)

**Response:**
```json
[
  {
    "id": "log-id",
    "adminId": "admin-user-id",
    "adminName": "Admin Name",
    "adminEmail": "admin@example.com",
    "sessionId": "session-id",
    "action": "create", // login, logout, create, update, delete, view, reset_password
    "resource": "activation_keys", // users, activation_keys, notifications, auth
    "resourceId": "resource-id",
    "details": {
      "method": "POST",
      "path": "/api/admin/activation-keys",
      "device": "Desktop",
      "browser": "Chrome",
      "os": "Windows"
    },
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0...",
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

### Get Active Admin Sessions
**GET** `/api/admin/sessions?adminId=<id>`

Returns list of active admin sessions for security monitoring.

**Query Parameters:**
- `adminId` (optional): Filter by specific admin ID

**Response:**
```json
[
  {
    "id": "session-id",
    "adminId": "admin-user-id",
    "sessionToken": "jwt-token",
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0...",
    "country": "USA",
    "city": "New York",
    "device": "Desktop",
    "browser": "Chrome",
    "os": "Windows",
    "isActive": true,
    "lastActivity": "2024-01-01T00:30:00Z",
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

### Get Admin Statistics
**GET** `/api/admin/admin-stats`

Returns admin session and activity statistics.

**Response:**
```json
{
  "totalSessions": 15,
  "activeSessions": 3,
  "recentActivities": 42, // Last 24 hours
  "uniqueAdmins": 5
}
```

---

## 📝 Error Responses

All API endpoints return consistent error response format:

```json
{
  "message": "Human-readable error description",
  "error": "Additional technical details" // Optional, included for debugging
}
```

### Common HTTP Status Codes

- **200** - Success
- **400** - Bad Request / Validation Error
- **401** - Unauthorized (missing or invalid JWT token)
- **403** - Forbidden (insufficient permissions, e.g., user trying to access admin endpoints)
- **404** - Not Found (resource doesn't exist or user doesn't have access)
- **500** - Internal Server Error

### Example Error Responses

**Validation Error (400):**
```json
{
  "message": "Validation error",
  "error": "Invalid email format"
}
```

**Authentication Error (401):**
```json
{
  "message": "Access token required"
}
```

**Permission Error (403):**
```json
{
  "message": "Admin access required"
}
```

**Not Found Error (404):**
```json
{
  "message": "QR code not found"
}
```

---

## 🛡️ Security Features

### Authentication & Authorization
- **JWT Token-based Authentication**: Secure, stateless authentication system
- **Role-based Access Control**: Separate permissions for users and administrators
- **Password Security**: Bcrypt hashing with salt rounds for password protection
- **Session Management**: Admin session tracking with automatic cleanup

### Admin Security Monitoring
- **Complete Activity Logging**: All admin actions are automatically logged with details
- **Session Tracking**: Real-time monitoring of admin sessions across devices
- **Device & Location Tracking**: IP addresses, device information, and geolocation capture
- **Access Pattern Analysis**: Track login times, session duration, and activity patterns

### QR Code Security
- **Ownership Verification**: Users can only modify/delete their own QR codes
- **Quota Management**: Prevents abuse through configurable QR code limits
- **Activation Key System**: Controlled access expansion through admin-generated keys
- **Input Validation**: All QR code data validated before processing

### Data Protection
- **SQL Injection Prevention**: Parameterized queries and ORM protection
- **XSS Protection**: Input sanitization and output encoding
- **CORS Configuration**: Proper cross-origin request handling
- **Rate Limiting**: Protection against abuse and DoS attacks (implementation dependent)

---

## 🚀 Getting Started

### 1. Authentication Flow
1. Register a new account: `POST /api/auth/register`
2. Login to get JWT token: `POST /api/auth/login`
3. Include token in all subsequent requests: `Authorization: Bearer <token>`

### 2. Creating Your First QR Code
```bash
curl -X POST /api/qr-codes \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Website",
    "destinationUrl": "https://example.com",
    "category": "personal"
  }'
```

### 3. Accessing QR Codes
- Share the generated short URL: `https://yourdomain.com/qr/SHORTCODE`
- Users scanning this QR code will be redirected to your destination URL
- All scans are automatically tracked for analytics

### 4. Monitoring Analytics
- Check dashboard: `GET /api/analytics/dashboard`
- View detailed analytics: `GET /api/analytics/qr-code/:id`
- Export scan data: `GET /api/analytics/scans/30d`

---

## 📋 Rate Limits & Quotas

### Default User Quotas
- **Free Users**: 10 QR codes per account
- **Quota Expansion**: Use activation keys to increase limits
- **Admin Override**: Administrators can manually adjust user quotas

### API Rate Limits
- Authentication endpoints: 5 requests per minute per IP
- QR code creation: 10 requests per minute per user
- Analytics endpoints: 100 requests per minute per user
- Admin endpoints: 50 requests per minute per admin

*Note: Actual rate limiting implementation may vary based on deployment configuration.*

---

## 🔗 Webhook Support

Currently, the API does not include webhook functionality. For real-time notifications of QR code scans or other events, consider implementing periodic polling of the analytics endpoints or contact support for custom integration solutions.

---

## 📞 Support & Contact

For technical support, API questions, or feature requests:
- Check the error response messages for detailed troubleshooting information
- Review the authentication flow if experiencing 401/403 errors
- Ensure all required fields are included in requests to avoid validation errors

Remember to never expose your JWT tokens or include them in client-side code. Always make API calls from your secure backend server.