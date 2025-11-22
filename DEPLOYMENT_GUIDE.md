# دليل النشر - Palmera Platform

دليل شامل لنشر منصة Palmera في بيئات الإنتاج المختلفة.

## المحتويات

1. [التحضيرات الأولية](#التحضيرات-الأولية)
2. [النشر باستخدام Docker Compose](#النشر-باستخدام-docker-compose)
3. [النشر على AWS](#النشر-على-aws)
4. [النشر على DigitalOcean](#النشر-على-digitalocean)
5. [النشر على Kubernetes](#النشر-على-kubernetes)
6. [الأمان والتحسينات](#الأمان-والتحسينات)
7. [المراقبة والصيانة](#المراقبة-والصيانة)

---

## التحضيرات الأولية

### 1. المتطلبات

**الحد الأدنى للخادم**:
- CPU: 2 cores
- RAM: 4 GB
- Storage: 20 GB SSD
- OS: Ubuntu 22.04 LTS

**الموصى به للإنتاج**:
- CPU: 4 cores
- RAM: 8 GB
- Storage: 50 GB SSD
- OS: Ubuntu 22.04 LTS

### 2. تثبيت المتطلبات

```bash
# تحديث النظام
sudo apt update && sudo apt upgrade -y

# تثبيت Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# تثبيت Docker Compose
sudo apt install docker-compose-plugin -y

# إضافة المستخدم إلى مجموعة docker
sudo usermod -aG docker $USER
newgrp docker

# التحقق من التثبيت
docker --version
docker compose version
```

### 3. تكوين Firewall

```bash
# السماح بالمنافذ المطلوبة
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 4000/tcp  # API Gateway (اختياري)

# تفعيل Firewall
sudo ufw enable
```

### 4. إنشاء مفاتيح آمنة

```bash
# توليد JWT_SECRET
openssl rand -base64 32

# توليد DATABASE_PASSWORD
openssl rand -base64 24
```

---

## النشر باستخدام Docker Compose

### 1. نسخ المشروع

```bash
# استنساخ أو نقل المشروع
cd /opt
sudo git clone <repository-url> palmera
cd palmera

# أو نقل الملفات
scp -r palmera_production user@server:/opt/palmera
```

### 2. تكوين المتغيرات البيئية

```bash
# إنشاء ملف .env
cat > .env << EOF
# Environment
NODE_ENV=production

# JWT Configuration
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRES_IN=7d

# Database Configuration
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_NAME=palmera
DATABASE_USER=palmera_user
DATABASE_PASSWORD=$(openssl rand -base64 24)

# Redis Configuration
REDIS_URL=redis://redis:6379

# CORS Configuration
CORS_ORIGIN=https://yourdomain.com

# Service URLs
USER_SERVICE_URL=http://user-service:5001
CONTENT_SERVICE_URL=http://content-service:5002
AI_SERVICE_URL=http://ai-service:5003
EOF

# حماية الملف
chmod 600 .env
```

### 3. تحديث docker-compose.yml

قم بتحديث `docker-compose.yml` لاستخدام المتغيرات من `.env`:

```yaml
services:
  postgres:
    environment:
      POSTGRES_PASSWORD: ${DATABASE_PASSWORD}
      
  user-service:
    environment:
      - JWT_SECRET=${JWT_SECRET}
      - DATABASE_PASSWORD=${DATABASE_PASSWORD}
      - CORS_ORIGIN=${CORS_ORIGIN}
```

### 4. تشغيل المشروع

```bash
# بناء الصور
docker compose build

# تشغيل الخدمات
docker compose up -d

# التحقق من الحالة
docker compose ps

# عرض السجلات
docker compose logs -f
```

### 5. التحقق من الصحة

```bash
# اختبار Health Checks
curl http://localhost:4000/health
curl http://localhost:5001/health
curl http://localhost:5002/health
curl http://localhost:5003/health

# اختبار تسجيل مستخدم
curl -X POST http://localhost:4000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!@#",
    "nickname": "Admin",
    "language": "en"
  }'
```

---

## النشر على AWS

### 1. إنشاء EC2 Instance

```bash
# اختر AMI: Ubuntu 22.04 LTS
# Instance Type: t3.medium (أو أكبر)
# Storage: 50 GB gp3
# Security Group: افتح المنافذ 22, 80, 443, 4000
```

### 2. إعداد RDS PostgreSQL

```bash
# إنشاء RDS Instance
# Engine: PostgreSQL 16
# Instance Class: db.t3.micro (للبداية)
# Storage: 20 GB
# Multi-AZ: نعم (للإنتاج)
```

### 3. إعداد ElastiCache Redis

```bash
# إنشاء ElastiCache Cluster
# Engine: Redis 7.x
# Node Type: cache.t3.micro
# Number of replicas: 1
```

### 4. تحديث docker-compose.yml

```yaml
services:
  user-service:
    environment:
      - DATABASE_HOST=your-rds-endpoint.rds.amazonaws.com
      - DATABASE_PORT=5432
      - REDIS_URL=redis://your-elasticache-endpoint:6379
      
  # إزالة postgres و redis من docker-compose
  # لأنك تستخدم AWS RDS و ElastiCache
```

### 5. إعداد Load Balancer

```bash
# إنشاء Application Load Balancer
# Target Group: Gateway (port 4000)
# Health Check: /health
# SSL Certificate: من AWS Certificate Manager
```

### 6. إعداد Route 53

```bash
# إنشاء Hosted Zone
# إضافة A Record يشير إلى Load Balancer
# إضافة CNAME للـ subdomains
```

---

## النشر على DigitalOcean

### 1. إنشاء Droplet

```bash
# Size: 4GB RAM / 2 vCPUs
# Image: Ubuntu 22.04 LTS
# Datacenter: اختر الأقرب لمستخدميك
# Add SSH Key
```

### 2. إعداد Managed Database

```bash
# إنشاء PostgreSQL Cluster
# Plan: Basic ($15/month)
# Version: 16
# Datacenter: نفس الـ Droplet
```

### 3. إعداد Managed Redis

```bash
# إنشاء Redis Cluster
# Plan: Basic ($15/month)
# Version: 7
# Datacenter: نفس الـ Droplet
```

### 4. تكوين المشروع

```bash
# الاتصال بالـ Droplet
ssh root@your-droplet-ip

# تثبيت المتطلبات
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# نسخ المشروع
cd /opt
git clone <repository-url> palmera
cd palmera

# تكوين المتغيرات البيئية
nano .env
# استخدم connection strings من DigitalOcean
```

### 5. إعداد Nginx Reverse Proxy

```bash
# تثبيت Nginx
sudo apt install nginx -y

# تكوين Nginx
sudo nano /etc/nginx/sites-available/palmera

# إضافة التكوين
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    
    location /ws {
        proxy_pass http://localhost:5004;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}

# تفعيل التكوين
sudo ln -s /etc/nginx/sites-available/palmera /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 6. إعداد SSL مع Let's Encrypt

```bash
# تثبيت Certbot
sudo apt install certbot python3-certbot-nginx -y

# الحصول على شهادة SSL
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# التجديد التلقائي
sudo certbot renew --dry-run
```

---

## النشر على Kubernetes

### 1. إنشاء Namespace

```yaml
# namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: palmera
```

### 2. إنشاء Secrets

```yaml
# secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: palmera-secrets
  namespace: palmera
type: Opaque
stringData:
  jwt-secret: "your-jwt-secret-here"
  database-password: "your-db-password-here"
```

### 3. إنشاء ConfigMap

```yaml
# configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: palmera-config
  namespace: palmera
data:
  NODE_ENV: "production"
  DATABASE_HOST: "postgres-service"
  DATABASE_PORT: "5432"
  DATABASE_NAME: "palmera"
  DATABASE_USER: "palmera_user"
  REDIS_URL: "redis://redis-service:6379"
```

### 4. PostgreSQL Deployment

```yaml
# postgres-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
  namespace: palmera
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:16-alpine
        env:
        - name: POSTGRES_DB
          value: palmera
        - name: POSTGRES_USER
          value: palmera_user
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: palmera-secrets
              key: database-password
        ports:
        - containerPort: 5432
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
      volumes:
      - name: postgres-storage
        persistentVolumeClaim:
          claimName: postgres-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: postgres-service
  namespace: palmera
spec:
  selector:
    app: postgres
  ports:
  - port: 5432
    targetPort: 5432
```

### 5. User Service Deployment

```yaml
# user-service-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-service
  namespace: palmera
spec:
  replicas: 2
  selector:
    matchLabels:
      app: user-service
  template:
    metadata:
      labels:
        app: user-service
    spec:
      containers:
      - name: user-service
        image: palmera/user-service:2.0.0
        envFrom:
        - configMapRef:
            name: palmera-config
        env:
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: palmera-secrets
              key: jwt-secret
        - name: DATABASE_PASSWORD
          valueFrom:
            secretKeyRef:
              name: palmera-secrets
              key: database-password
        ports:
        - containerPort: 5001
        livenessProbe:
          httpGet:
            path: /health
            port: 5001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 5001
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: user-service
  namespace: palmera
spec:
  selector:
    app: user-service
  ports:
  - port: 5001
    targetPort: 5001
```

### 6. Ingress

```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: palmera-ingress
  namespace: palmera
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - yourdomain.com
    secretName: palmera-tls
  rules:
  - host: yourdomain.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: gateway-service
            port:
              number: 4000
```

### 7. تطبيق التكوينات

```bash
# تطبيق جميع التكوينات
kubectl apply -f namespace.yaml
kubectl apply -f secrets.yaml
kubectl apply -f configmap.yaml
kubectl apply -f postgres-deployment.yaml
kubectl apply -f redis-deployment.yaml
kubectl apply -f user-service-deployment.yaml
kubectl apply -f gateway-deployment.yaml
kubectl apply -f ingress.yaml

# التحقق من الحالة
kubectl get pods -n palmera
kubectl get services -n palmera
kubectl get ingress -n palmera
```

---

## الأمان والتحسينات

### 1. تأمين قاعدة البيانات

```bash
# تغيير كلمة مرور PostgreSQL
docker compose exec postgres psql -U palmera_user -d palmera
ALTER USER palmera_user WITH PASSWORD 'new_secure_password';

# تقييد الاتصالات
# في pg_hba.conf
host    palmera    palmera_user    10.0.0.0/8    md5
```

### 2. تأمين Redis

```bash
# إضافة كلمة مرور لـ Redis
# في redis.conf
requirepass your_redis_password

# تحديث REDIS_URL
REDIS_URL=redis://:your_redis_password@redis:6379
```

### 3. تفعيل HTTPS

```bash
# باستخدام Let's Encrypt
sudo certbot --nginx -d yourdomain.com

# تجديد تلقائي
sudo crontab -e
0 0 * * * certbot renew --quiet
```

### 4. تكوين Backup تلقائي

```bash
# إنشاء script للنسخ الاحتياطي
cat > /opt/palmera/backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/palmera/backups"

mkdir -p $BACKUP_DIR

# Backup PostgreSQL
docker compose exec -T postgres pg_dump -U palmera_user palmera > \
  $BACKUP_DIR/palmera_db_$DATE.sql

# Backup Redis
docker compose exec -T redis redis-cli --rdb /data/dump.rdb
docker cp palmera-redis:/data/dump.rdb $BACKUP_DIR/redis_$DATE.rdb

# حذف النسخ القديمة (أكثر من 7 أيام)
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.rdb" -mtime +7 -delete

echo "Backup completed: $DATE"
EOF

chmod +x /opt/palmera/backup.sh

# إضافة إلى cron (كل يوم الساعة 2 صباحاً)
sudo crontab -e
0 2 * * * /opt/palmera/backup.sh >> /var/log/palmera-backup.log 2>&1
```

---

## المراقبة والصيانة

### 1. مراقبة السجلات

```bash
# عرض سجلات جميع الخدمات
docker compose logs -f

# عرض سجلات خدمة محددة
docker compose logs -f user-service

# عرض آخر 100 سطر
docker compose logs --tail=100 user-service
```

### 2. مراقبة الموارد

```bash
# استخدام الموارد
docker stats

# مساحة القرص
df -h
docker system df

# تنظيف الموارد غير المستخدمة
docker system prune -a
```

### 3. إعداد Monitoring مع Prometheus

```yaml
# في docker-compose.yml
services:
  prometheus:
    image: prom/prometheus
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    ports:
      - "9090:9090"
      
  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    volumes:
      - grafana_data:/var/lib/grafana
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

### 4. تحديث المشروع

```bash
# سحب آخر التحديثات
cd /opt/palmera
git pull

# إعادة بناء الصور
docker compose build

# إعادة تشغيل الخدمات
docker compose up -d

# التحقق من الحالة
docker compose ps
```

---

## استكشاف الأخطاء

### مشكلة: قاعدة البيانات لا تتصل

```bash
# التحقق من حالة PostgreSQL
docker compose ps postgres
docker compose logs postgres

# إعادة تشغيل PostgreSQL
docker compose restart postgres

# الاتصال يدوياً
docker compose exec postgres psql -U palmera_user -d palmera
```

### مشكلة: خطأ في JWT Token

```bash
# التحقق من JWT_SECRET
docker compose exec user-service env | grep JWT_SECRET

# التأكد من تطابق السر في جميع الخدمات
```

### مشكلة: Memory Leak

```bash
# مراقبة استخدام الذاكرة
docker stats

# إعادة تشغيل الخدمة المتأثرة
docker compose restart user-service

# زيادة حد الذاكرة في docker-compose.yml
services:
  user-service:
    deploy:
      resources:
        limits:
          memory: 1G
```

---

## الخلاصة

تم تغطية جميع جوانب نشر منصة Palmera في بيئات الإنتاج المختلفة. تأكد من:

- ✅ تغيير جميع المفاتيح السرية
- ✅ تفعيل HTTPS
- ✅ إعداد Backups تلقائية
- ✅ مراقبة الخدمات بشكل دوري
- ✅ تحديث المشروع بانتظام

**للدعم**: افتح Issue على GitHub أو راسل الفريق.

---

**تم إعداده بواسطة فريق Palmera** 🌴
