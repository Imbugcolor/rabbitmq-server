# 🚀 Hướng Dẫn Deploy Lên Server Ubuntu

## 📋 Yêu Cầu

- Ubuntu Server với Docker và Docker Compose đã cài đặt
- Nginx đã cài đặt
- Domain `hrv.ecom.vn` trỏ về IP server
- SSL certificate (khuyến nghị dùng Let's Encrypt)

## 🔧 Các Bước Deploy

### Bước 1: Upload Code Lên Server

```bash
# Từ máy local (Windows)
scp -r c:\Me\rabbitmq-server user@your-server-ip:~/rabbitmq-server
```

Hoặc dùng Git:
```bash
# Trên server
cd ~
git clone <repository-url> rabbitmq-server
cd rabbitmq-server
```

### Bước 2: Tạo File .env

```bash
cd ~/rabbitmq-server
cp .env.example .env
nano .env
```

Chỉnh sửa các giá trị trong `.env`:
```env
RABBITMQ_USER=admin
RABBITMQ_PASS=your_secure_password
RABBITMQ_URL=amqp://admin:your_secure_password@rabbitmq:5672
PORT=3000
NODE_ENV=production
```

### Bước 3: Cấu Hình Nginx

**3.1. Copy file cấu hình:**
```bash
sudo cp nginx-config.conf /etc/nginx/sites-available/haravan-api
```

**3.2. Chỉnh sửa đường dẫn SSL certificate:**
```bash
sudo nano /etc/nginx/sites-available/haravan-api
```

Nếu chưa có SSL certificate, tạo bằng Let's Encrypt:
```bash
sudo apt update
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d hrv.ecom.vn
```

**3.3. Enable site:**
```bash
sudo ln -s /etc/nginx/sites-available/haravan-api /etc/nginx/sites-enabled/
```

**3.4. Test và reload Nginx:**
```bash
sudo nginx -t
sudo systemctl reload nginx
```

### Bước 4: Deploy Docker Containers

```bash
cd ~/rabbitmq-server
docker-compose up -d --build
```

### Bước 5: Kiểm Tra

**Kiểm tra containers đang chạy:**
```bash
docker-compose ps
```

Kết quả mong đợi - tất cả services có status "Up":
```
NAME                        STATUS
rabbitmq-server             Up (healthy)
haravan-api                 Up (healthy)
haravan-worker-orders       Up
haravan-worker-products     Up
haravan-worker-customers    Up
haravan-worker-inventory    Up
haravan-worker-user         Up
```

**Xem logs:**
```bash
docker-compose logs -f
```

**Test API:**
```bash
# Test local
curl http://localhost:3000/health

# Test qua domain
curl https://hrv.ecom.vn
```

**Truy cập RabbitMQ Management UI:**
```
http://your-server-ip:15672
Username: admin (hoặc giá trị trong .env)
Password: your_secure_password
```

## 🔄 Quản Lý Hàng Ngày

### Xem logs
```bash
# Tất cả services
docker-compose logs -f

# Service cụ thể
docker-compose logs -f api
docker-compose logs -f worker_orders
```

### Restart services
```bash
# Restart tất cả
docker-compose restart

# Restart service cụ thể
docker-compose restart api
```

### Stop services
```bash
docker-compose down
```

### Update code và redeploy
```bash
cd ~/rabbitmq-server
git pull  # nếu dùng git
docker-compose up -d --build
```

### Scale workers (nếu cần)
```bash
docker-compose up -d --scale worker_orders=3 --scale worker_products=2
```

## 🐛 Xử Lý Lỗi

### Container liên tục restart
```bash
# Xem logs để tìm lỗi
docker-compose logs <service-name>

# Kiểm tra file .env
cat .env

# Kiểm tra RabbitMQ đã sẵn sàng chưa
docker-compose logs rabbitmq
```

### Không truy cập được API qua domain
```bash
# Kiểm tra Nginx
sudo nginx -t
sudo systemctl status nginx

# Kiểm tra logs Nginx
sudo tail -f /var/log/nginx/haravan-api-error.log

# Kiểm tra DNS
nslookup hrv.ecom.vn

# Kiểm tra port 3000
curl http://localhost:3000
```

### RabbitMQ connection errors
```bash
# Kiểm tra RabbitMQ health
docker-compose exec rabbitmq rabbitmq-diagnostics ping

# Kiểm tra connections
docker-compose exec rabbitmq rabbitmqctl list_connections

# Restart RabbitMQ
docker-compose restart rabbitmq
```

## 🔒 Bảo Mật

1. **Đổi mật khẩu mặc định** trong file `.env`
2. **Cấu hình firewall:**
   ```bash
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw allow 22/tcp
   sudo ufw enable
   ```
3. **Hạn chế truy cập RabbitMQ Management UI** (chỉ từ IP cụ thể):
   ```bash
   # Trong docker-compose.yml, thay đổi:
   ports:
     - "127.0.0.1:15672:15672"  # Chỉ localhost
   
   # Sau đó dùng SSH tunnel để truy cập:
   ssh -L 15672:localhost:15672 user@your-server-ip
   # Rồi mở http://localhost:15672 trên máy local
   ```

## 📊 Monitoring

### Xem resource usage
```bash
docker stats
```

### Kiểm tra disk space
```bash
df -h
docker system df
```

### Dọn dẹp Docker
```bash
# Xóa images không dùng
docker image prune -a

# Xóa volumes không dùng (CẨNH THẬN!)
docker volume prune
```

## 💾 Backup

### Backup RabbitMQ definitions
```bash
docker-compose exec rabbitmq rabbitmqctl export_definitions /tmp/definitions.json
docker cp rabbitmq-server:/tmp/definitions.json ./backup-$(date +%Y%m%d).json
```

### Backup RabbitMQ data
```bash
# Data được lưu trong volume, backup bằng:
docker run --rm -v rabbitmq-server_rabbitmq_data:/data -v $(pwd):/backup ubuntu tar czf /backup/rabbitmq-data-$(date +%Y%m%d).tar.gz /data
```

---

**Chúc bạn deploy thành công! 🎉**
