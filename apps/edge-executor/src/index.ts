/**
 * Smart IoT Garden - Edge Executor
 * Local Rule Executor running on Raspberry Pi
 * Evaluates rules locally without depending on Backend API
 */

import mqtt from 'mqtt';
import dotenv from 'dotenv';

dotenv.config();

const MQTT_HOST = process.env.MQTT_HOST || 'localhost';
const MQTT_PORT = parseInt(process.env.MQTT_PORT || '1883', 10);

class EdgeExecutor {
  private client: mqtt.MqttClient | null = null;

  async start(): Promise<void> {
    console.log('🚀 Starting Edge Executor...');
    console.log(`📡 Connecting to MQTT broker: ${MQTT_HOST}:${MQTT_PORT}`);

    const connectUrl = `mqtt://${MQTT_HOST}:${MQTT_PORT}`;

    this.client = mqtt.connect(connectUrl, {
      clientId: `shiro-edge-executor-${Date.now()}`,
      clean: true,
      reconnectPeriod: 5000,
    });

    this.client.on('connect', () => {
      console.log('✅ Connected to MQTT broker');

      // Subscribe to all sensor topics
      this.client!.subscribe('growbox/+/sensors/+', (err) => {
        if (err) {
          console.error('Failed to subscribe:', err);
        } else {
          console.log('📡 Subscribed to sensor topics');
        }
      });

      // Subscribe to rule updates
      this.client!.subscribe('system/rules/changed', (err) => {
        if (err) {
          console.error('Failed to subscribe to rules:', err);
        } else {
          console.log('📡 Subscribed to rule updates');
        }
      });
    });

    this.client.on('message', (topic: string, message: Buffer) => {
      try {
        const payload = JSON.parse(message.toString());
        console.log(`📨 [${topic}]: ${JSON.stringify(payload)}`);

        // TODO: Evaluate rules and publish control commands
        // This is where rule evaluation logic will go
      } catch (err) {
        console.error(`Failed to parse message on ${topic}:`, err);
      }
    });

    this.client.on('error', (err: Error) => {
      console.error('MQTT Error:', err.message);
    });

    this.client.on('disconnect', () => {
      console.warn('⚠️ Disconnected from MQTT broker');
    });
  }

  async stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.client) {
        this.client.end(() => {
          console.log('👋 Edge Executor stopped');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

// Start the executor
const executor = new EdgeExecutor();

executor.start().catch((err) => {
  console.error('Failed to start Edge Executor:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down...');
  await executor.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down...');
  await executor.stop();
  process.exit(0);
});
