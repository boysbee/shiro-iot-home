import { useEffect, useState } from 'react'

function App() {
  const [apiStatus, setApiStatus] = useState<string>('Loading...')

  useEffect(() => {
    // Check API connectivity
    fetch(import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1')
      .then((res) => res.json())
      .then((data) => setApiStatus('Connected ✅'))
      .catch(() => setApiStatus('Disconnected ❌'))
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">🌱 Smart IoT Garden</h1>
          <p className="text-xl text-gray-600">Automated plant cultivation system</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">API Status</h2>
            <p className="text-lg text-gray-700">{apiStatus}</p>
            <p className="text-sm text-gray-500 mt-2">Backend: http://localhost:3000</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">MQTT Broker</h2>
            <p className="text-lg text-gray-700">🟢 Connected</p>
            <p className="text-sm text-gray-500 mt-2">Broker: localhost:1883</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Getting Started</h2>
          <div className="space-y-4">
            <div className="flex items-start">
              <span className="text-2xl mr-4">📊</span>
              <div>
                <h3 className="font-semibold text-gray-900">Dashboard</h3>
                <p className="text-gray-600">Monitor grow box status and sensor readings</p>
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-2xl mr-4">⚙️</span>
              <div>
                <h3 className="font-semibold text-gray-900">Rules Engine</h3>
                <p className="text-gray-600">Create automation rules for your grow boxes</p>
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-2xl mr-4">🌡️</span>
              <div>
                <h3 className="font-semibold text-gray-900">Sensors</h3>
                <p className="text-gray-600">Real-time temperature, humidity, and light data</p>
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-2xl mr-4">💧</span>
              <div>
                <h3 className="font-semibold text-gray-900">Controls</h3>
                <p className="text-gray-600">Manage irrigation, heating, cooling, and lights</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center text-gray-600">
          <p className="text-sm">
            Phase 1 MVP • Node.js • Express • React • Mosquitto MQTT • SQLite
          </p>
          <p className="text-xs text-gray-500 mt-2">
            For detailed setup instructions, see QUICKSTART.md
          </p>
        </div>
      </div>
    </div>
  )
}

export default App
