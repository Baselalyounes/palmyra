# Palmera Platform - Production Ready v2.0

نظام Palmera المحدث والجاهز للنشر مع PostgreSQL و TypeORM و JWT Authentication.

**تاريخ التحديث**: 22 نوفمبر 2025

## 🎯 التحسينات الرئيسية

تم تطبيق **26 تحسين** على المشروع لجعله جاهزاً للإنتاج بشكل كامل.

### 1. قاعدة البيانات 💾
- ✅ إضافة PostgreSQL 16 كقاعدة بيانات رئيسية
- ✅ تطبيق TypeORM لإدارة قاعدة البيانات
- ✅ إنشاء User Entity مع جميع الحقول المطلوبة
- ✅ دعم Migrations لإدارة تغييرات قاعدة البيانات
- ✅ إضافة Indexes لتحسين الأداء
- ✅ Connection Pooling للأداء الأمثل

### 2. نظام المصادقة 🔐
- ✅ تطبيق JWT Authentication كامل
- ✅ تشفير كلمات المرور باستخدام bcrypt (12 rounds)
- ✅ `POST /users/login` للتسجيل
- ✅ `GET /users/me` للحصول على بيانات المستخدم الحالي (محمية)
- ✅ `POST /users/register` لإنشاء حساب جديد
- ✅ JWT Middleware لحماية نقاط النهاية
- ✅ التحقق من قوة كلمة المرور

### 3. الأمان 🛡️
- ✅ Helmet للحماية من XSS و CSRF
- ✅ Rate Limiting لمنع هجمات DDoS و Brute Force
- ✅ CORS مع إعدادات قابلة للتخصيص
- ✅ Input Validation لجميع نقاط النهاية
- ✅ Sanitization للمدخلات
- ✅ معالجة الأخطاء بشكل آمن

### 4. البنية المعمارية 🏗️
- ✅ إصلاح Gateway لاستخدام أسماء الخدمات في Docker
- ✅ Error Handling Middleware موحد
- ✅ Health Checks شاملة لجميع الخدمات
- ✅ تحسين Docker Compose مع volumes و networks
- ✅ .dockerignore لتقليل حجم الصور
- ✅ Multi-stage Docker builds
- ✅ تشغيل الخدمات بـ non-root user

## 🚀 التشغيل السريع

### المتطلبات
- Docker 20.10+
- Docker Compose 2.0+

### تشغيل المشروع

```bash
# تشغيل جميع الخدمات
docker-compose up --build

# تشغيل في الخلفية
docker-compose up -d --build

# عرض السجلات
docker-compose logs -f
```

### الوصول إلى الخدمات

| الخدمة | العنوان |
|--------|---------|
| API Gateway | http://localhost:4000 |
| User Service | http://localhost:5001 |
| Content Service | http://localhost:5002 |
| AI Service | http://localhost:5003 |
| WebSocket | ws://localhost:5004 |
| Web App | http://localhost:3000 |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

## 📚 API Documentation

### User Service

#### تسجيل مستخدم جديد

**Endpoint**: `POST /api/users/register`

**Request**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "nickname": "John Doe",
  "language": "en"
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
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

#### تسجيل الدخول

**Endpoint**: `POST /api/users/login`

**Request**:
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
      "id": "uuid",
      "email": "user@example.com",
      "nickname": "John Doe",
      "language": "en",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

#### الحصول على بيانات المستخدم الحالي (محمية)

**Endpoint**: `GET /api/users/me`

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "nickname": "John Doe",
    "language": "en",
    "role": "user",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastLoginAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### تحديث الملف الشخصي (محمية)

**Endpoint**: `PUT /api/users/me`

**Headers**:
```
Authorization: Bearer <token>
```

**Request**:
```json
{
  "nickname": "New Name",
  "language": "ar"
}
```

### Content Service

#### إنشاء محتوى

**Endpoint**: `POST /api/content`

**Request**:
```json
{
  "authorId": "user-uuid",
  "content": "Hello World!",
  "type": "text"
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "authorId": "user-uuid",
    "content": "Hello World!",
    "type": "text",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "likes": 0,
    "comments": 0
  },
  "message": "Content created successfully"
}
```

### AI Service

#### تحليل نص

**Endpoint**: `POST /api/ai/analyze`

**Request**:
```json
{
  "text": "Sample text to analyze"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "wordCount": 4,
    "charCount": 23,
    "sentiment": "neutral",
    "language": "en",
    "topics": []
  }
}
```

## 🔒 الأمان في الإنتاج

### ⚠️ مهم جداً - قبل النشر

يجب تغيير المتغيرات التالية في `docker-compose.yml`:

1. **JWT_SECRET**: استخدم مفتاح عشوائي قوي

```bash
# توليد JWT_SECRET آمن
openssl rand -base64 32
```

2. **DATABASE_PASSWORD**: استخدم كلمة مرور قوية

```bash
# توليد DATABASE_PASSWORD آمن
openssl rand -base64 24
```

3. **CORS_ORIGIN**: حدد النطاقات المسموح بها فقط

```yaml
environment:
  - CORS_ORIGIN=https://yourdomain.com
```

### متطلبات كلمة المرور

يجب أن تحتوي كلمة المرور على:
- 8 أحرف على الأقل
- حرف كبير واحد على الأقل
- حرف صغير واحد على الأقل
- رقم واحد على الأقل
- رمز خاص واحد على الأقل (!@#$%^&*...)

## 🧪 الاختبار

### اختبار User Service

```bash
# 1. تسجيل مستخدم جديد
curl -X POST http://localhost:4000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#",
    "nickname": "Test User",
    "language": "en"
  }'

# 2. تسجيل الدخول
curl -X POST http://localhost:4000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#"
  }'

# احفظ التوكن من الاستجابة

# 3. الحصول على بيانات المستخدم
curl http://localhost:4000/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 4. تحديث الملف الشخصي
curl -X PUT http://localhost:4000/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "nickname": "Updated Name",
    "language": "ar"
  }'
```

### اختبار Health Checks

```bash
# جميع الخدمات
curl http://localhost:4000/health  # Gateway
curl http://localhost:5001/health  # User Service
curl http://localhost:5002/health  # Content Service
curl http://localhost:5003/health  # AI Service
```

## 📊 Health Checks

جميع الخدمات تحتوي على نقطة نهاية `/health`:

**Response**:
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

**Status Codes**:
- `200`: جميع الخدمات تعمل بشكل صحيح
- `503`: خدمة واحدة أو أكثر لا تعمل (degraded)

## 🛠️ التطوير المحلي

### تشغيل خدمة واحدة

```bash
cd services/user-service
pnpm install
pnpm dev
```

### تشغيل قاعدة البيانات فقط

```bash
docker-compose up postgres redis
```

### إنشاء Migration جديد

```bash
cd services/user-service
pnpm migration:generate src/migrations/MigrationName
```

### تطبيق Migrations

```bash
pnpm migration:run
```

## 🗄️ إدارة قاعدة البيانات

### النسخ الاحتياطي

```bash
docker-compose exec postgres pg_dump -U palmera_user palmera > backup.sql
```

### الاستعادة

```bash
docker-compose exec -T postgres psql -U palmera_user palmera < backup.sql
```

### الاتصال بقاعدة البيانات

```bash
docker-compose exec postgres psql -U palmera_user -d palmera
```

## 📈 الأداء

### تحسينات الأداء المطبقة

- ✅ Connection pooling (20 connections max)
- ✅ Redis caching للبيانات المتكررة
- ✅ Database indexes على email و id
- ✅ Multi-stage Docker builds
- ✅ Rate limiting (100 req/15min)
- ✅ Auth rate limiting (5 attempts/15min)

### معايير الأداء المتوقعة

| العملية | الوقت المتوقع |
|---------|---------------|
| User Registration | ~100ms |
| User Login | ~80ms |
| Get User | ~50ms |
| Content Creation | ~60ms |

## 🐛 المشاكل الشائعة

### قاعدة البيانات لا تتصل

```bash
# التحقق من حالة PostgreSQL
docker-compose ps postgres

# عرض سجلات PostgreSQL
docker-compose logs postgres

# إعادة تشغيل PostgreSQL
docker-compose restart postgres
```

### خطأ في JWT Token

تأكد من:
1. التوكن صحيح وغير منتهي الصلاحية
2. `JWT_SECRET` متطابق في جميع الخدمات
3. استخدام `Bearer` في header

### خطأ في CORS

تحديث `CORS_ORIGIN` في المتغيرات البيئية:

```yaml
environment:
  - CORS_ORIGIN=http://localhost:3000
```

### Port already in use

```bash
# إيقاف جميع الحاويات
docker-compose down

# إيقاف العمليات التي تستخدم المنفذ
lsof -ti:5432 | xargs kill -9  # PostgreSQL
lsof -ti:6379 | xargs kill -9  # Redis
```

## 📦 البنية

```
palmera_production/
├── services/
│   ├── user-service/
│   │   ├── src/
│   │   │   ├── entities/        # TypeORM Entities
│   │   │   ├── services/        # Business Logic
│   │   │   ├── middleware/      # Express Middleware
│   │   │   ├── config/          # Configuration
│   │   │   └── main.ts          # Entry Point
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── gateway/
│   ├── content-service/
│   ├── ai-service/
│   └── ws-service/
├── apps/
│   └── web/
├── docker-compose.yml
└── README.md
```

## 🔄 CI/CD

ملفات GitHub Actions متوفرة في `.github/workflows/`:

```bash
# تشغيل CI محلياً
act -j build
```

## 📝 الترخيص

هذا المشروع مرخص تحت MIT License.

## 🤝 المساهمة

نرحب بالمساهمات! يرجى:

1. Fork المشروع
2. إنشاء branch جديد
3. Commit التغييرات
4. Push إلى Branch
5. فتح Pull Request

## 📞 الدعم

للحصول على الدعم:
- فتح Issue على GitHub
- مراسلة الفريق

## 📋 Changelog

### v2.0.0 (22 نوفمبر 2025)

**إضافات رئيسية:**
- ✅ PostgreSQL + TypeORM
- ✅ JWT Authentication
- ✅ تحسينات أمنية شاملة (26 تحسين)
- ✅ إصلاح جميع الأخطاء والثغرات
- ✅ تحسين البنية المعمارية
- ✅ Health Checks شاملة
- ✅ Docker Configuration محسّن

**إصلاحات:**
- ✅ Gateway localhost issue
- ✅ Missing database
- ✅ No authentication
- ✅ Security vulnerabilities
- ✅ Error handling
- ✅ Input validation

---

**تم التطوير والتحديث بواسطة فريق Palmera** 🌴

**الإصدار**: 2.0.0 | **التاريخ**: 22 نوفمبر 2025
