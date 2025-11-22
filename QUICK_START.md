# دليل البدء السريع - Palmera Platform v2.0.0

دليل سريع للبدء مع منصة Palmera في أقل من 5 دقائق.

---

## المتطلبات

- Docker 20.10+
- Docker Compose 2.0+

---

## التشغيل السريع

### 1. تشغيل المشروع

```bash
cd palmera_production
docker compose up -d --build
```

### 2. التحقق من الحالة

```bash
docker compose ps
```

يجب أن ترى جميع الخدمات في حالة "running" و "healthy".

### 3. اختبار API

#### تسجيل مستخدم جديد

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

#### تسجيل الدخول

```bash
curl -X POST http://localhost:4000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#"
  }'
```

احفظ الـ `token` من الاستجابة.

#### الحصول على بيانات المستخدم

```bash
curl http://localhost:4000/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## الوصول إلى الخدمات

| الخدمة | العنوان |
|--------|---------|
| API Gateway | http://localhost:4000 |
| User Service | http://localhost:5001 |
| Content Service | http://localhost:5002 |
| AI Service | http://localhost:5003 |
| WebSocket | ws://localhost:5004 |
| Web App | http://localhost:3000 |

---

## Health Checks

```bash
# جميع الخدمات
curl http://localhost:4000/health
curl http://localhost:5001/health
curl http://localhost:5002/health
curl http://localhost:5003/health
```

---

## إيقاف المشروع

```bash
docker compose down
```

---

## المشاكل الشائعة

### Port already in use

```bash
# إيقاف جميع الحاويات
docker compose down

# أو تغيير المنفذ في docker-compose.yml
```

### قاعدة البيانات لا تتصل

```bash
# عرض سجلات PostgreSQL
docker compose logs postgres

# إعادة تشغيل PostgreSQL
docker compose restart postgres
```

---

## التوثيق الكامل

للحصول على التوثيق الكامل، راجع:

- **README.md** - نظرة عامة وتعليمات مفصلة
- **API_DOCUMENTATION.md** - توثيق API كامل
- **DEPLOYMENT_GUIDE.md** - دليل النشر في الإنتاج
- **FINAL_REPORT.md** - تقرير شامل عن التحديثات

---

## الدعم

للحصول على الدعم:
- فتح Issue على GitHub
- مراجعة التوثيق الكامل

---

**الإصدار**: 2.0.0 | **الحالة**: ✅ جاهز للإنتاج

🌴 **Palmera Platform**
