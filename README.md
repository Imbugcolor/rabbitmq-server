# 🚀 RabbitMQ Multi-Environment System

Hệ thống RabbitMQ đơn giản với 2 môi trường: **DEV** và **PRODUCTION**

## 📦 Cấu Trúc

```
┌─────────────────────────┐
│   hrv.ecom.vn (Nginx)   │
└────────┬────────────────┘
         │
    ┌────┴─────┐
    │          │
  /dev      /prod
    │          │
  :3000     :3001
    │          │
    └──────────┘
         │
    ┌────▼────┐
    │RabbitMQ │
    └─────────┘
```

## 🚀 Deploy

### Deploy Cả 2 Môi Trường

```bash
docker-compose -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.prod.yml up -d --build
```

### Deploy Chỉ DEV

```bash
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

### Deploy Chỉ PROD

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## 🔧 Cấu Hình

### DEV Environment (`.env.dev`)
- Port: 3000
- Queues: `dev_orders`, `dev_products`, etc.
- URLs: `https://dev-api.anycross.vn/webhook/*`

### PROD Environment (`.env.prod`)
- Port: 3001
- Queues: `prod_orders`, `prod_products`, etc.
- URLs: `https://api.anycross.vn/webhook/*`

## 🌐 Endpoints

- **DEV**: `https://hrv.ecom.vn/dev/webhook`
- **PROD**: `https://hrv.ecom.vn/prod/webhook`

## 📊 Quản Lý

```bash
# Xem containers
docker-compose ps

# Logs
docker-compose logs -f
docker-compose logs -f api_dev
docker-compose logs -f api_prod

# Restart
docker-compose restart api_dev
docker-compose restart api_prod

# Stop tất cả
docker-compose down
```

## 🔒 RabbitMQ Management

- URL: `http://server-ip:15672`
- User/Pass: từ `.env.dev` hoặc `.env.prod`

## ✅ Containers

**Total: 13 containers**
- 1 RabbitMQ
- 6 DEV (1 API + 5 workers)
- 6 PROD (1 API + 5 workers)
