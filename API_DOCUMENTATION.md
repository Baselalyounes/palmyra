# Palmera Platform - API Documentation

## نظرة عامة

توثيق شامل لجميع نقاط النهاية (Endpoints) في منصة Palmera.

**Base URL**: `http://localhost:4000`

**النسخة**: 2.0.0

## المصادقة (Authentication)

تستخدم المنصة **JWT (JSON Web Tokens)** للمصادقة.

### الحصول على Token

```http
POST /api/users/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

### استخدام Token

أضف Token في header لجميع الطلبات المحمية:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## رموز الحالة (Status Codes)

| الرمز | المعنى | الوصف |
|------|--------|-------|
| 200 | OK | الطلب نجح |
| 201 | Created | تم إنشاء المورد بنجاح |
| 400 | Bad Request | خطأ في البيانات المرسلة |
| 401 | Unauthorized | مطلوب مصادقة |
| 403 | Forbidden | ليس لديك صلاحية |
| 404 | Not Found | المورد غير موجود |
| 429 | Too Many Requests | تجاوزت الحد المسموح |
| 500 | Internal Server Error | خطأ في الخادم |
| 503 | Service Unavailable | الخدمة غير متاحة |

## هيكل الاستجابة (Response Structure)

### استجابة ناجحة

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### استجابة خطأ

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": ["Additional error details"]
}
```

---

## User Service

### 1. تسجيل مستخدم جديد

إنشاء حساب مستخدم جديد.

**Endpoint**: `POST /api/users/register`

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "nickname": "John Doe",
  "language": "en"
}
```

**متطلبات كلمة المرور**:
- 8 أحرف على الأقل
- حرف كبير واحد على الأقل
- حرف صغير واحد على الأقل
- رقم واحد على الأقل
- رمز خاص واحد على الأقل

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "nickname": "John Doe",
    "language": "en",
    "role": "user",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "User registered successfully"
}
```

**Errors**:
- `400`: بيانات غير صحيحة
- `409`: البريد الإلكتروني مستخدم بالفعل

---

### 2. تسجيل الدخول

المصادقة والحصول على JWT token.

**Endpoint**: `POST /api/users/login`

**Rate Limit**: 5 محاولات كل 15 دقيقة

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "nickname": "John Doe",
      "language": "en",
      "role": "user",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "lastLoginAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

**Errors**:
- `400`: بيانات غير صحيحة
- `401`: بريد إلكتروني أو كلمة مرور خاطئة
- `403`: الحساب معطل
- `429`: تجاوزت عدد المحاولات

---

### 3. الحصول على بيانات المستخدم الحالي

الحصول على معلومات المستخدم المسجل حالياً.

**Endpoint**: `GET /api/users/me`

**Authentication**: مطلوب ✅

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "nickname": "John Doe",
    "language": "en",
    "role": "user",
    "isActive": true,
    "fingerprint": {
      "vector": [0.5, 0.3, 0.8, 0.2, 0.9],
      "colors": ["#4A6CF7", "#8A3FFC", "#34D399", "#FBBF24", "#60A5FA"]
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastLoginAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Errors**:
- `401`: Token غير صحيح أو منتهي
- `404`: المستخدم غير موجود

---

### 4. تحديث الملف الشخصي

تحديث معلومات المستخدم.

**Endpoint**: `PUT /api/users/me`

**Authentication**: مطلوب ✅

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "nickname": "New Name",
  "language": "ar"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "nickname": "New Name",
    "language": "ar",
    "role": "user",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastLoginAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Profile updated successfully"
}
```

**Errors**:
- `400`: بيانات غير صحيحة
- `401`: Token غير صحيح

---

### 5. الحصول على مستخدم بواسطة ID

الحصول على معلومات مستخدم محدد (للتوافق مع الإصدارات السابقة).

**Endpoint**: `GET /api/users/:id`

**Parameters**:
- `id` (string): معرف المستخدم (UUID)

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "nickname": "John Doe",
    "language": "en",
    "role": "user",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Errors**:
- `404`: المستخدم غير موجود

---

## Content Service

### 1. إنشاء محتوى

إنشاء محتوى جديد.

**Endpoint**: `POST /api/content`

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "authorId": "550e8400-e29b-41d4-a716-446655440000",
  "content": "Hello World! This is my first post.",
  "type": "text"
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "authorId": "550e8400-e29b-41d4-a716-446655440000",
    "content": "Hello World! This is my first post.",
    "type": "text",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "likes": 0,
    "comments": 0
  },
  "message": "Content created successfully"
}
```

**Errors**:
- `400`: بيانات غير صحيحة
- `413`: المحتوى طويل جداً (أكثر من 10000 حرف)

---

### 2. الحصول على محتوى

الحصول على محتوى بواسطة ID.

**Endpoint**: `GET /api/content/:id`

**Parameters**:
- `id` (string): معرف المحتوى (UUID)

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "authorId": "550e8400-e29b-41d4-a716-446655440000",
    "content": "Hello World! This is my first post.",
    "type": "text",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "likes": 0,
    "comments": 0
  },
  "cached": true
}
```

**Errors**:
- `404`: المحتوى غير موجود

---

### 3. حذف محتوى

حذف محتوى محدد.

**Endpoint**: `DELETE /api/content/:id`

**Parameters**:
- `id` (string): معرف المحتوى (UUID)

**Response** (200):
```json
{
  "success": true,
  "message": "Content deleted successfully"
}
```

---

## AI Service

### 1. تحليل نص

تحليل نص وإرجاع معلومات إحصائية.

**Endpoint**: `POST /api/ai/analyze`

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "text": "This is a sample text to analyze. It contains multiple sentences!"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "wordCount": 10,
    "charCount": 68,
    "sentiment": "positive",
    "language": "en",
    "topics": []
  }
}
```

**Errors**:
- `400`: النص مطلوب

---

### 2. توليد بصمة

توليد بصمة فريدة بناءً على النص.

**Endpoint**: `POST /api/ai/fingerprint`

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "text": "Sample text for fingerprint generation"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "vector": [0.38, 0.83, 0.65, 0.21, 0.92],
    "colors": [
      "#614FD3",
      "#4FD3A8",
      "#D3A84F",
      "#A84FD3",
      "#4FA8D3"
    ]
  }
}
```

**Errors**:
- `400`: النص مطلوب

---

## WebSocket Service

### الاتصال

**URL**: `ws://localhost:5004`

### رسائل الخادم

#### Welcome Message

يتم إرسالها عند الاتصال:

```json
{
  "type": "welcome",
  "clientId": "client_1234567890_abc123",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "message": "Connected to Palmera WebSocket Service"
}
```

#### Event Broadcast

يتم بث الأحداث من Redis:

```json
{
  "type": "event",
  "event": {
    "name": "user.created",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "data": { ... }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### Heartbeat

يتم إرسالها كل 30 ثانية:

```json
{
  "type": "heartbeat",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### رسائل العميل

#### Ping

```json
{
  "type": "ping"
}
```

**Response**:
```json
{
  "type": "pong",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### Authentication

```json
{
  "type": "auth",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response**:
```json
{
  "type": "auth_success",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### Subscribe

```json
{
  "type": "subscribe",
  "channels": ["user.created", "content.created"]
}
```

**Response**:
```json
{
  "type": "subscribed",
  "channels": ["user.created", "content.created"],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Health Checks

### Gateway

**Endpoint**: `GET /health`

**Response** (200):
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "service": "gateway",
  "version": "2.0.0",
  "upstreamServices": {
    "userService": "http://user-service:5001",
    "contentService": "http://content-service:5002",
    "aiService": "http://ai-service:5003"
  }
}
```

### User Service

**Endpoint**: `GET /api/users/health`

**Response** (200):
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "service": "user-service",
  "version": "2.0.0",
  "checks": {
    "database": "ok",
    "redis": "ok"
  }
}
```

**Status**: `503` إذا كانت إحدى الخدمات لا تعمل

---

## Rate Limiting

### الحدود العامة

- **100 طلب** كل 15 دقيقة لكل IP

### حدود المصادقة

- **5 محاولات تسجيل دخول** كل 15 دقيقة لكل IP

### Response عند تجاوز الحد

```json
{
  "success": false,
  "error": "Too many requests from this IP, please try again later",
  "code": "RATE_LIMIT_EXCEEDED"
}
```

**Headers**:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1640995200
```

---

## أمثلة باستخدام cURL

### تسجيل مستخدم جديد

```bash
curl -X POST http://localhost:4000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#",
    "nickname": "Test User",
    "language": "en"
  }'
```

### تسجيل الدخول

```bash
curl -X POST http://localhost:4000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#"
  }'
```

### الحصول على بيانات المستخدم

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl http://localhost:4000/api/users/me \
  -H "Authorization: Bearer $TOKEN"
```

### إنشاء محتوى

```bash
curl -X POST http://localhost:4000/api/content \
  -H "Content-Type: application/json" \
  -d '{
    "authorId": "550e8400-e29b-41d4-a716-446655440000",
    "content": "Hello World!",
    "type": "text"
  }'
```

---

## أمثلة باستخدام JavaScript

### تسجيل الدخول والحصول على Token

```javascript
async function login(email, password) {
  const response = await fetch('http://localhost:4000/api/users/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  if (data.success) {
    localStorage.setItem('token', data.data.token);
    return data.data;
  } else {
    throw new Error(data.error);
  }
}
```

### الحصول على بيانات المستخدم

```javascript
async function getCurrentUser() {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:4000/api/users/me', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  const data = await response.json();
  
  if (data.success) {
    return data.data;
  } else {
    throw new Error(data.error);
  }
}
```

### الاتصال بـ WebSocket

```javascript
const ws = new WebSocket('ws://localhost:5004');

ws.onopen = () => {
  console.log('Connected to WebSocket');
  
  // Send ping
  ws.send(JSON.stringify({ type: 'ping' }));
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  console.log('Received:', message);
  
  if (message.type === 'event') {
    // Handle event
    console.log('Event:', message.event);
  }
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

ws.onclose = () => {
  console.log('Disconnected from WebSocket');
};
```

---

## الأحداث (Events)

النظام يستخدم Redis Pub/Sub لبث الأحداث:

### user.created

يتم بثه عند إنشاء مستخدم جديد:

```json
{
  "name": "user.created",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "nickname": "John Doe",
    "language": "en"
  }
}
```

### user.login

يتم بثه عند تسجيل دخول مستخدم:

```json
{
  "name": "user.login",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com"
  }
}
```

### content.created

يتم بثه عند إنشاء محتوى:

```json
{
  "name": "content.created",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "authorId": "550e8400-e29b-41d4-a716-446655440000",
    "content": "Hello World!",
    "type": "text"
  }
}
```

### fingerprint.generated

يتم بثه عند توليد بصمة للمستخدم:

```json
{
  "name": "fingerprint.generated",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "fingerprint": {
      "vector": [0.5, 0.3, 0.8, 0.2, 0.9],
      "colors": ["#4A6CF7", "#8A3FFC", "#34D399", "#FBBF24", "#60A5FA"]
    }
  }
}
```

---

## الإصدار والتحديثات

**الإصدار الحالي**: 2.0.0

**تاريخ الإصدار**: 22 نوفمبر 2025

**التغييرات الرئيسية**:
- إضافة PostgreSQL + TypeORM
- تطبيق JWT Authentication
- تحسينات أمنية شاملة
- توثيق API كامل

---

**تم إعداده بواسطة فريق Palmera** 🌴
