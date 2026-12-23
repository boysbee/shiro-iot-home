# Quick Start Guide - Smart IoT Garden

Get the Smart IoT Garden system running in 5 minutes! 🌱

## Prerequisites

- **Docker & Docker Compose** installed
- **Git** installed
- **Node.js 18+** (for local development without Docker)

### For Raspberry Pi

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y

# Add user to docker group (optional, to avoid sudo)
sudo usermod -aG docker $USER
```

---

## Quick Start with Docker Compose

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/shiro-iot-home.git
cd shiro-iot-home
```

### 2. Create Environment File

```bash
cp deployment/.env.example deployment/.env
# Edit if needed: nano deployment/.env
```

### 3. Start All Services

```bash
docker-compose up -d
```

This starts:
- 🟢 **Mosquitto MQTT Broker** (port 1883)
- 🟢 **Backend API Server** (port 3000)
- 🟢 **Frontend Dashboard** (port 3001)
- 🟢 **Rule Executor** (edge service)

### 4. Access Dashboard

Open browser and navigate to:
- **Dashboard**: http://localhost:3001
- **API**: http://localhost:3000/api/v1
- **MQTT Broker**: localhost:1883

### 5. Check Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mosquitto
```

### 6. Stop Services

```bash
docker-compose down
```

---

## Local Development (Without Docker)

### Backend Setup

```bash
cd apps/backend

# Install dependencies
npm install

# Start development server
npm run dev

# API will be available at http://localhost:3000
```

### Frontend Setup

```bash
cd apps/frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Dashboard will be available at http://localhost:3001
```

### Edge Executor Setup

```bash
cd apps/edge-executor

# Install dependencies
npm install

# Start
npm run dev
```

**Important**: Make sure MQTT broker is running (via Docker or manually with Mosquitto)

---

## First Time Setup

### 1. Register a Grow Box

```bash
curl -X POST http://localhost:3000/api/v1/growboxes \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Grow Box 1",
    "location": "Living Room",
    "type": "seedling"
  }'
```

### 2. Configure ESP32 Device

Upload ESPHome firmware to ESP32:

```bash
# Using ESPHome CLI
cd firmware/growbox
esphome run growbox-1.yaml
```

Configure WiFi and MQTT broker address when prompted.

### 3. Create Your First Rule

```bash
curl -X POST http://localhost:3000/api/v1/rules \
  -H "Content-Type: application/json" \
  -d '{
    "growboxId": "gb-001",
    "name": "Temperature Control",
    "enabled": true,
    "priority": 10,
    "trigger": {
      "type": "threshold",
      "sensor": "temperature",
      "operator": ">",
      "value": 30,
      "duration": 300
    },
    "action": {
      "type": "set_actuator",
      "target": "fan",
      "state": "on",
      "duration": 1800
    }
  }'
```

---

## Common Commands

### View MQTT Messages

```bash
# Subscribe to all topics
mosquitto_sub -h localhost -t "growbox/#"

# Subscribe to specific topic
mosquitto_sub -h localhost -t "growbox/1/sensors/temperature"
```

### Publish Test Message

```bash
mosquitto_pub -h localhost -t "growbox/1/sensors/temperature" \
  -m '{"value": 28.5, "unit": "°C", "timestamp": "2024-01-15T10:30:00Z"}'
```

### Check Service Status

```bash
# Backend health check
curl http://localhost:3000/health

# Docker container status
docker ps
```

### View Database

```bash
# SQLite database location
# sqlite3 deployment/sqlite/data/garden.db

# Or use a GUI tool like DBeaver
```

---

## Troubleshooting

### Services won't start

```bash
# Check Docker logs
docker-compose logs

# Try rebuilding
docker-compose build --no-cache
docker-compose up -d
```

### MQTT Broker not responding

```bash
# Test connection
mosquitto_sub -h localhost -t "\$SYS/broker/status"

# Restart broker
docker-compose restart mosquitto
```

### Port already in use

```bash
# Check what's using port 3000
lsof -i :3000

# Change port in docker-compose.yml or .env
```

### Frontend can't connect to API

Check VITE environment variables:
```bash
# In deployment/.env
VITE_API_URL=http://localhost:3000/api/v1
VITE_WS_URL=ws://localhost:3000/api/v1/live
```

---

## Next Steps

1. 📖 Read [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
2. 🏗️ Read [SETUP.md](./docs/SETUP.md) for detailed setup
3. 📝 Read [API.md](./docs/API.md) for API documentation
4. 🚀 Start implementing Sprint 1 features

---

## Project Structure

```
shiro-iot-home/
├── apps/
│   ├── backend/          # Node.js Express API
│   ├── frontend/         # React Dashboard
│   └── edge-executor/    # Rule Executor
├── firmware/             # ESP32 ESPHome configs
├── deployment/           # Docker & config files
├── docs/                 # Documentation
├── ARCHITECTURE.md       # System design
└── docker-compose.yml    # Quick start orchestration
```

---

## Tips for Raspberry Pi

### Optimize Disk Space

```bash
# Docker cleanup
docker system prune -a

# Remove old containers/images
docker image prune
```

### Monitor Resources

```bash
# CPU/Memory usage
docker stats

# Real-time system monitor
top
```

### Enable SSH (optional)

```bash
sudo raspi-config
# Navigate to: Interfacing Options > SSH > Enable
```

---

## Need Help?

- 📚 Check [TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)
- 🐛 GitHub Issues: [Report a bug](https://github.com/yourusername/shiro-iot-home/issues)
- 💬 Discussions: [Ask a question](https://github.com/yourusername/shiro-iot-home/discussions)

---

**Last Updated**: 2026-12-23
**Status**: Phase 1 MVP Setup Ready ✅
