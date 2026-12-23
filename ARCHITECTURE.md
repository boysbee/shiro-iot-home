# Smart IoT Garden - RPi-Only Architecture

**Deployment Model**: Single Raspberry Pi machine hosting all services
**Tech Stack**: Node.js + Express + TypeScript + Mosquitto + SQLite
**Status**: Phase 1 Architecture Design Complete

---

## Overview

**Smart IoT Garden** is an automated plant cultivation system running entirely on a **single Raspberry Pi** for maximum simplicity and cost efficiency.

### Key Principles
- 🌱 **Phase 1 MVP**: Small grow box system (compact, focused)
- 🏠 **Single Machine**: All services on RPi (no external dependencies)
- 🔌 **Offline-First**: System works even if internet goes down
- 📱 **Local Network**: Dashboard accessible from any device on home WiFi
- 🚀 **Future Extensible**: Easy to add more grow boxes and features

---

## System Architecture

### High-Level Overview

```
┌──────────────────────────────────────────────────────────────┐
│          Raspberry Pi - Central Hub (Single Machine)          │
│                   🏠 (At home, local network)                 │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Services running in Docker Compose:                         │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 1. Frontend (React Dashboard)                       │   │
│  │    - Accessed: http://raspberrypi.local             │   │
│  │    - Real-time sensor display                       │   │
│  │    - Rule management UI                             │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓ WebSocket                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 2. Backend API (Node.js + Express + TypeScript)     │   │
│  │    - Port: 3000                                     │   │
│  │    - REST API endpoints                             │   │
│  │    - WebSocket server                               │   │
│  │    - Rule evaluation engine                         │   │
│  │    - Device management                              │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓ MQTT                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 3. MQTT Broker (Mosquitto)                          │   │
│  │    - Port: 1883                                     │   │
│  │    - Message hub for all devices                    │   │
│  │    - Topic-based pub/sub routing                    │   │
│  └──────────────────────────────────────────────────────┘   │
│        ↙ MQTT Subscribe     ↓ MQTT Publish                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 4. Rule Executor (Node.js Service)                  │   │
│  │    - Evaluates rules locally                        │   │
│  │    - Publishes control commands                     │   │
│  │    - Works even if REST API is down                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓ MQTT                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 5. SQLite Databases                                 │   │
│  │    - Device registry                                │   │
│  │    - Rules configuration                            │   │
│  │    - Sensor readings (time-series)                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└──────────────────────────────────────────────────────────────┘
                              ↓ MQTT
        ┌─────────────────────┼─────────────────────┐
        ↓                     ↓                     ↓
   ┌─────────┐           ┌─────────┐           ┌─────────┐
   │Grow Box │           │Grow Box │           │Grow Box │
   │  #1     │           │  #2     │           │  #3     │
   │(ESP32)  │           │(ESP32)  │           │(ESP32)  │
   └─────────┘           └─────────┘           └─────────┘
       ↓ I2C/GPIO            ↓ I2C/GPIO           ↓ I2C/GPIO
   [Sensors &            [Sensors &            [Sensors &
    Actuators]           Actuators]            Actuators]
```

### Resource Budget (1-2GB RPi)

```
Mosquitto MQTT Broker      ~80-100MB
Backend API (Node.js)      ~150-200MB  
Rule Executor (Node.js)    ~50-80MB
Frontend (browser)         ~50-100MB
SQLite Databases           ~20-50MB
System + OS                ~300-400MB
─────────────────────────────────────
Total                      ~700-900MB ✅ Comfortable
```

---

## Technology Stack

| Component | Technology | Justification |
|-----------|-----------|----------------|
| **IoT Edge** | ESP32 + ESPHome | Low cost, WiFi, proven for home automation |
| **Central Hub** | Raspberry Pi 4B/5 (1-2GB) | Economical (~$50-80), sufficient for hobby projects |
| **Message Bus** | Mosquitto MQTT | Lightweight, reliable, perfect for IoT |
| **Backend API** | Node.js + Express + TypeScript | Lightweight, event-driven, great for MQTT |
| **Rule Executor** | Node.js + TypeScript | Same language, shared code with backend |
| **Database** | SQLite | Zero external dependencies, embedded, RPi-friendly |
| **Frontend** | React + TailwindCSS + TypeScript | Modern, responsive, real-time capable |
| **Real-time** | WebSocket | Native Node.js support, low latency |
| **Deployment** | Docker Compose | Easy orchestration, all on RPi |

---

## Component Details

### 1. ESP32 Firmware (Grow Box Controllers)

**Technology**: ESPHome + MQTT client

**Responsibilities**:
- Read sensors: temperature, humidity, light level, soil moisture
- Control actuators: pump, heater, lights, fan
- Publish sensor data to MQTT topics every 5 minutes
- Subscribe to control commands via MQTT
- Continue operation independently if WiFi drops

**Safety Features**:
- Local threshold-based limits (never exceed safe ranges)
- MQTT Last Will & Testament for connection monitoring
- Configuration stored in non-volatile memory

**Example MQTT Topics**:
```
growbox/1/sensors/temperature    → {"value": 28.5, "unit": "°C"}
growbox/1/sensors/humidity       → {"value": 65.2, "unit": "%"}
growbox/1/actuators/pump/set    ← {"state": "on", "duration": 3600}
growbox/1/status                 → {"online": true, "battery": 85}
```

---

### 2. Mosquitto MQTT Broker

**Technology**: Mosquitto in Docker container

**Responsibilities**:
- Central message hub for all device communication
- Persistent message queuing (Last Will & Testament)
- Topic-based pub/sub routing
- Retained messages for state recovery

**Configuration**:
- Port: 1883 (default MQTT)
- Persistence: Enabled
- Storage: `/var/lib/mosquitto/data/`
- Max connections: 100

---

### 3. Backend API Server

**Technology**: Node.js + Express + TypeScript

**Port**: 3000

**Responsibilities**:
- RESTful API for dashboard/clients
- WebSocket server for real-time updates
- Device provisioning and management
- Rule management (CRUD)
- Historical data aggregation
- User authentication (Phase 2)

**Key Features**:
- Event-driven architecture (great for MQTT)
- Async/await pattern for all I/O
- Graceful error handling
- Structured logging

**Main Endpoints**:
```
GET    /api/v1/growboxes                    # List grow boxes
POST   /api/v1/growboxes                    # Create grow box
GET    /api/v1/growboxes/:id                # Get grow box details
GET    /api/v1/growboxes/:id/sensors        # Current sensor values
GET    /api/v1/growboxes/:id/history        # Historical sensor data
POST   /api/v1/commands/:id/:actuator       # Manual control

GET    /api/v1/rules                        # List rules
POST   /api/v1/rules                        # Create rule
PUT    /api/v1/rules/:id                    # Update rule
DELETE /api/v1/rules/:id                    # Delete rule
POST   /api/v1/rules/:id/test               # Test rule with mock data

WS     /api/v1/live                         # WebSocket: real-time updates
```

---

### 4. Rule Executor Service

**Technology**: Node.js + TypeScript (separate service)

**Responsibilities**:
- Subscribe to all sensor data via MQTT
- Evaluate rules in real-time
- Publish actuator control commands to MQTT
- Maintain execution history
- **Works even if REST API is down**

**Key Features**:
- In-memory rule cache (synced with backend)
- Event-driven evaluation (triggered by sensor updates)
- Priority-based rule execution
- Action queuing to prevent conflicts
- Comprehensive logging

**Example Rule Engine**:
```typescript
class RuleExecutor {
  async evaluateSensorUpdate(growboxId, sensorType, value) {
    const rules = this.rulesCache.get(growboxId);
    
    for (const rule of rules) {
      if (rule.enabled && this.matchesCondition(rule, sensorType, value)) {
        await this.executeAction(rule.action);
        this.logExecution(rule.id, { sensorType, value });
      }
    }
  }
}
```

---

### 5. SQLite Databases

**Location**: `/var/lib/shiro-iot/data/`

**Three Databases** (or combined):

#### a) Device Registry Database
```sql
CREATE TABLE growboxes (
  id TEXT PRIMARY KEY,
  name TEXT,
  location TEXT,
  type TEXT,  -- 'seedling', 'veg', 'flowering'
  createdAt DATETIME,
  metadata JSON
);

CREATE TABLE devices (
  id TEXT PRIMARY KEY,
  growboxId TEXT,
  type TEXT,  -- 'esp32'
  firmwareVersion TEXT,
  lastSeen DATETIME,
  FOREIGN KEY (growboxId) REFERENCES growboxes(id)
);
```

#### b) Rules Configuration Database
```sql
CREATE TABLE rules (
  id TEXT PRIMARY KEY,
  growboxId TEXT,
  name TEXT,
  enabled BOOLEAN,
  priority INT,
  trigger JSON,    -- Condition definition
  action JSON,     -- What to do
  createdAt DATETIME,
  FOREIGN KEY (growboxId) REFERENCES growboxes(id)
);
```

#### c) Sensor Data (Time-Series)
```sql
CREATE TABLE sensor_readings (
  id TEXT PRIMARY KEY,
  growboxId TEXT,
  sensorType TEXT,  -- 'temperature', 'humidity', etc.
  value REAL,
  unit TEXT,
  recordedAt DATETIME,
  FOREIGN KEY (growboxId) REFERENCES growboxes(id)
);

CREATE INDEX idx_growbox_time 
  ON sensor_readings(growboxId, recordedAt DESC);
```

---

## Data Flow

### Real-Time Sensor Update
```
1. ESP32 reads temperature sensor
   ↓
2. ESP32 publishes to MQTT: growbox/1/sensors/temperature
   ↓
3. MQTT Broker routes message to subscribers:
   ├─→ Rule Executor (evaluates rules)
   ├─→ Backend API (stores in database)
   └─→ Dashboard (via WebSocket)
   ↓
4. Rule Executor checks: "If temp > 30°C, turn on fan"
   ├─→ Condition matches ✓
   ├─→ Publishes: growbox/1/actuators/fan/set ← {"state": "on"}
   ↓
5. ESP32 receives command, activates GPIO relay
   ↓
6. Cooling fan turns on ✅
   ↓
7. Dashboard displays: "Fan ON", temperature gauge updates in real-time
```

### Manual Control
```
1. User clicks "Turn on pump" in Dashboard
   ↓
2. Browser sends HTTP POST to /api/v1/commands/growbox-1/pump
   ↓
3. Backend API:
   ├─→ Validates command
   ├─→ Publishes to MQTT: growbox/1/actuators/pump/set
   ├─→ Logs command to database
   └─→ Sends confirmation to client
   ↓
4. ESP32 receives MQTT command, activates pump
   ↓
5. Pump runs for specified duration
   ↓
6. Dashboard shows "Pump ON" with countdown timer
```

---

## Project Structure

```
shiro-iot-home/
│
├── apps/
│   │
│   ├── backend/                       # Node.js Backend API
│   │   ├── src/
│   │   │   ├── api/
│   │   │   │   ├── routes/            # Express route handlers
│   │   │   │   │   ├── growbox.ts
│   │   │   │   │   ├── rules.ts
│   │   │   │   │   ├── sensors.ts
│   │   │   │   │   └── commands.ts
│   │   │   │   ├── middleware/
│   │   │   │   │   ├── auth.ts
│   │   │   │   │   ├── errorHandler.ts
│   │   │   │   │   └── requestLogger.ts
│   │   │   │   └── server.ts          # Express app setup
│   │   │   │
│   │   │   ├── domain/                # Business logic
│   │   │   │   ├── rules/
│   │   │   │   │   ├── RuleEngine.ts
│   │   │   │   │   ├── RuleValidator.ts
│   │   │   │   │   └── types.ts
│   │   │   │   ├── growbox/
│   │   │   │   │   ├── GrowboxService.ts
│   │   │   │   │   └── types.ts
│   │   │   │   ├── sensors/
│   │   │   │   │   ├── SensorService.ts
│   │   │   │   │   └── types.ts
│   │   │   │   └── commands/
│   │   │   │       ├── CommandService.ts
│   │   │   │       └── types.ts
│   │   │   │
│   │   │   ├── infrastructure/
│   │   │   │   ├── mqtt/
│   │   │   │   │   ├── MqttClient.ts
│   │   │   │   │   ├── topics.ts
│   │   │   │   │   └── types.ts
│   │   │   │   ├── database/
│   │   │   │   │   ├── Database.ts
│   │   │   │   │   ├── migrations/
│   │   │   │   │   │   ├── 001_create_tables.ts
│   │   │   │   │   │   └── 002_add_indices.ts
│   │   │   │   │   └── types.ts
│   │   │   │   └── websocket/
│   │   │   │       ├── WebSocketServer.ts
│   │   │   │       └── events.ts
│   │   │   │
│   │   │   └── index.ts               # App entry point
│   │   │
│   │   ├── tests/
│   │   │   ├── unit/                  # Unit tests
│   │   │   ├── integration/           # Integration tests
│   │   │   └── fixtures/              # Mock data
│   │   │
│   │   ├── Dockerfile                 # Docker build config
│   │   ├── package.json               # Dependencies
│   │   ├── tsconfig.json              # TypeScript config
│   │   └── README.md
│   │
│   ├── frontend/                      # React Dashboard
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── GrowboxDetail.tsx
│   │   │   │   ├── RuleEditor.tsx
│   │   │   │   ├── SensorGauge.tsx
│   │   │   │   ├── HistoryChart.tsx
│   │   │   │   └── Layout.tsx
│   │   │   │
│   │   │   ├── services/
│   │   │   │   ├── api.ts             # HTTP client
│   │   │   │   ├── websocket.ts       # WebSocket client
│   │   │   │   └── types.ts           # Shared types
│   │   │   │
│   │   │   ├── pages/
│   │   │   │   ├── DashboardPage.tsx
│   │   │   │   ├── GrowboxPage.tsx
│   │   │   │   ├── RulesPage.tsx
│   │   │   │   └── SettingsPage.tsx
│   │   │   │
│   │   │   ├── App.tsx
│   │   │   └── index.tsx
│   │   │
│   │   ├── public/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── tailwind.config.js
│   │
│   └── edge-executor/                 # Node.js Rule Executor
│       ├── src/
│       │   ├── RuleExecutor.ts        # Main rule evaluation engine
│       │   ├── MqttSubscriber.ts      # MQTT subscription logic
│       │   ├── StateManager.ts        # Local state tracking
│       │   ├── Logger.ts              # Logging utilities
│       │   └── index.ts               # Entry point
│       │
│       ├── tests/
│       │   └── RuleExecutor.test.ts
│       │
│       ├── package.json
│       ├── tsconfig.json
│       ├── Dockerfile
│       └── README.md
│
├── firmware/                          # ESP32 ESPHome Configs
│   └── growbox/
│       ├── growbox-1.yaml             # Grow box #1 config
│       ├── components/
│       │   ├── sensors.yaml           # DHT22, light sensors, etc.
│       │   ├── actuators.yaml         # Pump relay, heater, fan, lights
│       │   ├── mqtt.yaml              # MQTT config template
│       │   └── common.yaml            # Shared settings
│       └── README.md
│
├── deployment/                        # Docker & Deployment Config
│   ├── docker-compose.yml             # Main compose file (all services)
│   ├── .env.example                   # Environment template
│   ├── mosquitto/
│   │   ├── config/
│   │   │   └── mosquitto.conf         # MQTT broker config
│   │   └── data/                      # Persistent MQTT data (created at runtime)
│   │
│   ├── sqlite/
│   │   └── data/                      # SQLite database files (created at runtime)
│   │
│   └── scripts/
│       ├── backup.sh                  # Daily backup script
│       ├── health-check.sh            # System health check
│       ├── update-rules.sh            # Rules update utility
│       └── setup.sh                   # Initial setup script
│
├── docs/
│   ├── ARCHITECTURE.md                # This file
│   ├── SETUP.md                       # Installation & setup guide
│   ├── QUICKSTART.md                  # Get running in 5 minutes
│   ├── API.md                         # API documentation
│   ├── RULE_SCHEMA.md                 # Rule definition format
│   ├── MQTT_TOPICS.md                 # MQTT topic namespace
│   ├── TROUBLESHOOTING.md             # Common issues & solutions
│   └── DEVELOPMENT.md                 # Development guide
│
├── .github/
│   └── workflows/
│       ├── backend-test.yml           # Backend CI/CD
│       ├── frontend-test.yml          # Frontend CI/CD
│       └── lint.yml                   # Linting checks
│
├── CLAUDE.md                          # Claude Code instructions
├── ARCHITECTURE.md                    # This file
├── README.md                          # Project overview
├── package.json                       # Root workspace (optional)
└── docker-compose.yml                 # Convenience link to deployment/

```

---

## Phase 1 MVP Implementation Plan (4 Sprints)

### Sprint 1: Foundation & Infrastructure (2-3 weeks)

**Goals**: Set up core infrastructure, communication layer, basic data flow

**Tasks**:
1. **MQTT Broker Setup**
   - Create Mosquitto Docker configuration
   - Define topic namespace and schema
   - Set up persistence and data retention

2. **ESP32 Firmware Development**
   - Set up ESPHome development environment
   - Implement sensor reading (DHT22 for temp/humidity, BH1750 for light)
   - Implement actuator control (relay outputs for pump, heater, fan, lights)
   - Configure WiFi and MQTT connection
   - Implement safety limits (max/min thresholds per actuator)

3. **Backend API Skeleton**
   - Initialize Node.js project with Express
   - Set up TypeScript configuration
   - Create SQLite database schema
   - Implement MQTT client for data collection
   - Implement basic device registration endpoint
   - Write docker-compose for local development

4. **Testing Infrastructure**
   - Set up Jest for unit testing
   - Create test fixtures and mocks

**Deliverables**:
- ✅ Mosquitto running in Docker with persistent storage
- ✅ ESP32 devices publishing sensor data every 5 minutes
- ✅ Backend API receiving and storing sensor data
- ✅ Manual curl/Postman tests working
- ✅ Docker Compose brings up all services with one command

**Effort**: 2-3 weeks

---

### Sprint 2: Real-time Dashboard & Manual Control (2-3 weeks)

**Goals**: UI for monitoring, manual control, real-time updates

**Tasks**:
1. **Frontend Development**
   - Create React SPA project with TypeScript
   - Implement dashboard page (grow box overview)
   - Implement grow box detail page (sensor gauges, charts)
   - Implement real-time WebSocket client
   - Add CSS styling with TailwindCSS
   - Implement manual control buttons (pump, heat, lights)

2. **Backend API Expansion**
   - Implement WebSocket server for real-time updates
   - Add `/growboxes` CRUD endpoints
   - Add `/commands` endpoint for manual control
   - Add `/sensors/history` endpoint with time-range filtering
   - Implement CORS for frontend access

3. **Testing**
   - Write integration tests for API endpoints
   - Write end-to-end tests for dashboard workflows

**Deliverables**:
- ✅ Dashboard showing real-time sensor values
- ✅ Manual control buttons working (can toggle pump/heat/lights)
- ✅ Real-time updates via WebSocket
- ✅ Historical data displayed in charts
- ✅ Responsive design works on mobile browsers

**Effort**: 2-3 weeks

---

### Sprint 3: Automation Rules Engine (3 weeks)

**Goals**: Core automation capability, local rule execution

**Tasks**:
1. **Rule Engine Development**
   - Design JSON rule schema (conditions, triggers, actions)
   - Implement rule evaluator (threshold checks, logic operators)
   - Implement rule executor service (separate Node.js process)
   - Add rule persistence to SQLite
   - Implement rule priority and conflict resolution
   - Write comprehensive unit tests

2. **Backend Rule API**
   - Implement `/rules` CRUD endpoints
   - Add rule validation (safe thresholds, conflicting rules detection)
   - Add rule versioning and rollback
   - Implement rule sync to edge executor via MQTT

3. **Dashboard Rule UI**
   - Implement rule list page
   - Implement rule editor (visual builder for simple rules)
   - Add rule testing interface (simulate sensor values)
   - Show rule execution history and logs

**Deliverables**:
- ✅ Fully functional rule engine with real-time evaluation
- ✅ Rules continue executing even if dashboard is down
- ✅ Dashboard can create/edit/test rules
- ✅ Rule execution history visible in dashboard
- ✅ Comprehensive logging of rule executions

**Effort**: 3 weeks

---

### Sprint 4: Polish & Production Readiness (2-3 weeks)

**Goals**: Security, monitoring, stability, documentation

**Tasks**:
1. **Security Hardening**
   - Implement JWT-based authentication (optional for Phase 1)
   - Add password hashing (bcrypt)
   - Add rate limiting to API endpoints
   - Input validation on all endpoints
   - CORS configuration hardening

2. **Monitoring & Logging**
   - Implement structured logging (Winston/Pino)
   - Add health check endpoints for all services
   - Create system status dashboard
   - Implement metrics collection (response times, error rates)
   - Set up alerting for critical events

3. **Data Management**
   - Implement data retention policy (auto-cleanup old readings)
   - Set up automated backup scripts
   - Implement export functionality (JSON/CSV)
   - Database optimization and indexing

4. **Documentation & Deployment**
   - Write setup guide (hardware shopping list, wiring diagrams)
   - Create deployment documentation
   - Write troubleshooting guide
   - Create user documentation for dashboard
   - Set up GitHub Actions for CI/CD (testing, linting, build)

5. **Performance Optimization**
   - Optimize database queries
   - Implement caching strategies
   - Profile memory usage on RPi
   - Load testing

**Deliverables**:
- ✅ Production-ready system with authentication
- ✅ Comprehensive documentation
- ✅ CI/CD pipeline for automated testing
- ✅ Monitoring and alerting in place
- ✅ Automated backups configured
- ✅ Ready for 24/7 operation

**Effort**: 2-3 weeks

**Total Phase 1 Effort**: ~9-12 weeks (~2-3 months)

---

## MQTT Topic Namespace

```
growbox/{growboxId}/
  sensors/
    temperature      → {"value": 28.5, "unit": "°C", "timestamp": "2024-01-15T10:30:00Z"}
    humidity         → {"value": 65.2, "unit": "%", "timestamp": "2024-01-15T10:30:00Z"}
    light            → {"value": 850, "unit": "lux", "timestamp": "2024-01-15T10:30:00Z"}
    soil_moisture    → {"value": 42.0, "unit": "%", "timestamp": "2024-01-15T10:30:00Z"}
  
  actuators/
    pump/
      set           ← {"state": "on|off", "duration": 3600}
      status        → {"state": "on|off", "last_changed": "2024-01-15T10:30:00Z"}
    heater/
      set           ← {"state": "on|off", "power": 1000}
      status        → {"state": "on|off", "power": 1000}
    fan/
      set           ← {"state": "on|off", "speed": 100}
      status        → {"state": "on|off", "speed": 100}
    light/
      set           ← {"brightness": 0-100}
      status        → {"brightness": 75}
  
  status            → {"online": true, "battery": 85, "rssi": -65, "uptime": 86400}
  config/
    update          ← {"rules_version": "v1.2.3", "timestamp": "2024-01-15T10:30:00Z"}

system/
  rules/changed     → {"version": "v1.2.3", "timestamp": "2024-01-15T10:30:00Z"}
  health/api        → {"status": "healthy", "uptime": 86400, "memory": 75}
  health/executor   → {"status": "healthy", "rules_count": 5, "last_eval": "2024-01-15T10:30:00Z"}
```

---

## Example Rule Schemas

### Simple Threshold Rule (Phase 1)

```json
{
  "id": "rule-temp-control",
  "growboxId": "gb-001",
  "name": "Temperature Control - Cooling",
  "enabled": true,
  "priority": 10,
  "trigger": {
    "type": "threshold",
    "sensor": "temperature",
    "operator": ">",
    "value": 30,
    "duration": 300  // Must exceed threshold for 5 minutes
  },
  "action": {
    "type": "set_actuator",
    "target": "fan",
    "state": "on",
    "duration": 1800  // Run for 30 minutes
  },
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

### Time-Based Rule (Phase 1+)

```json
{
  "id": "rule-light-schedule",
  "growboxId": "gb-001",
  "name": "Daily Light Schedule",
  "enabled": true,
  "priority": 5,
  "trigger": {
    "type": "time",
    "startTime": "06:00",
    "endTime": "22:00",
    "daysOfWeek": ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]
  },
  "action": {
    "type": "set_actuator",
    "target": "light",
    "brightness": 100
  }
}
```

### Complex Composite Rule (Phase 2+)

```json
{
  "id": "rule-flowering",
  "growboxId": "gb-001",
  "name": "Flowering Stage Control",
  "enabled": true,
  "priority": 15,
  "trigger": {
    "type": "composite",
    "logic": "AND",
    "conditions": [
      {
        "type": "stage_duration",
        "stageName": "flowering",
        "minDays": 0,
        "maxDays": 60
      },
      {
        "type": "time",
        "startTime": "08:00",
        "endTime": "20:00"
      }
    ]
  },
  "action": {
    "type": "multi_action",
    "actions": [
      {"target": "light", "brightness": 100},
      {"target": "fan", "speed": 50},
      {"target": "heater", "power": 500}
    ]
  }
}
```

---

## Scaling & Future Phases

### Phase 2: Multi-User & Cloud Sync
- Add user authentication (JWT)
- Multi-user tenancy in database
- Cloud backend sync (optional)
- Mobile app

### Phase 3: Intelligence & Optimization
- Machine learning for optimal conditions
- Predictive maintenance alerts
- Multiple installation federation
- Advanced analytics dashboard

### Phase 4: Commercial
- Multi-location dashboard
- Sensor marketplace integration
- Community rule sharing
- Professional UI/UX

---

## Deployment on Raspberry Pi

### Prerequisites
- Raspberry Pi 4B/5 with 2GB+ RAM
- Micro SD card (64GB+ recommended)
- Raspberry Pi OS (Lite or Desktop)
- Docker and Docker Compose installed

### Quick Start

```bash
# 1. Clone repository
git clone https://github.com/yourusername/shiro-iot-home.git
cd shiro-iot-home

# 2. Create environment file
cp deployment/.env.example deployment/.env

# 3. Start all services
docker-compose -f deployment/docker-compose.yml up -d

# 4. Access dashboard
# Open browser: http://raspberrypi.local

# 5. Configure ESP32 devices
# Flash ESPHome firmware to each ESP32
# Configure WiFi and MQTT broker address
```

---

## Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| RPi Runs Out of Memory | System crashes | Monitor memory, optimize Node.js heap size |
| SD Card Corruption | Data loss | Regular backups, enable journaling |
| WiFi Dropout | Devices disconnect | Local rule executor continues operating |
| MQTT Broker Crash | No communication | Auto-restart, persistent queue |
| Sensor Malfunction | Wrong readings → wrong actions | Range validation, anomaly detection |
| Database Corruption | Loss of historical data | Daily backups, transaction support |
| Power Loss | Complete system failure | UPS for RPi and router (optional) |

---

## Performance Considerations

### Memory Usage Optimization
- Use Node.js cluster mode if needed
- Implement memory pooling for MQTT messages
- Regular garbage collection
- Monitor with `ps aux | grep node`

### Database Optimization
- Index frequently queried columns
- Implement data retention policies
- Use WAL (Write-Ahead Logging) for SQLite
- Regular VACUUM and ANALYZE

### MQTT Optimization
- Set QoS appropriately (QoS 1 recommended)
- Use retained messages for state recovery
- Implement message rate limits
- Monitor broker connections

---

## Development Guide

### Local Development Setup
```bash
# Backend
cd apps/backend
npm install
npm run dev      # Starts on port 3000

# Frontend
cd apps/frontend
npm install
npm run dev      # Starts on port 3001

# Edge Executor
cd apps/edge-executor
npm install
npm run dev      # Starts subscriber service

# MQTT Broker (Docker)
docker run -p 1883:1883 eclipse-mosquitto
```

### Testing
```bash
npm run test            # All tests
npm run test:watch      # Watch mode
npm run test:coverage   # Coverage report
npm run lint            # Linting
```

---

## References

- [MQTT Specification](http://mqtt.org/)
- [ESPHome Documentation](https://esphome.io/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Mosquitto Documentation](https://mosquitto.org/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [Raspberry Pi Documentation](https://www.raspberrypi.com/documentation/)

---

**Last Updated**: 2026-12-23  
**Status**: RPi-Only Architecture - Phase 1 Design Complete ✅  
**Deployment Model**: Single Raspberry Pi (Docker Compose)  
**Tech Stack**: Node.js + Express + TypeScript + Mosquitto + SQLite + React
