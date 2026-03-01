import { useState } from 'react'
import { useJsApiLoader } from '@react-google-maps/api'
import { useVoiceGuidance } from './utils/useVoiceGuidance'
import AppContent from './components/AppContent'

function App() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

  // Load Google Maps API with Geocoding
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    libraries: ['places', 'geometry']
  })

  const [activeTab, setActiveTab] = useState('login')
  const { guideField } = useVoiceGuidance()

  const handleTabSwitch = (tab) => {
    setActiveTab(tab)
    guideField(tab === 'login' ? 'login_tab' : 'signup_tab')
  }

  const safetyFacts = [
    {
      id: 1,
      title: 'Nutritional Support (పోషకాహార మద్దతు)',
      description: 'Ensuring balanced growth through real-time malnutrition risk tracking and dietary alerts.'
    },
    {
      id: 2,
      title: 'Health Surveillance (ఆరోగ్య పర్యవేక్షణ)',
      description: 'Proactive screening for developmental delays to provide timely medical intervention.'
    },
    {
      id: 3,
      title: 'Rural Connectivity (గ్రామీణ అనుసంధానం)',
      description: 'Bridging the gap between Anganwadi workers and specialized medical officers.'
    }
  ]

  if (loadError) {
    console.error('[GMAPS] Error loading Google Maps API:', loadError)
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <h2>⚠️ Maps Configuration Error</h2>
        <p>Failed to load Google Maps API. Check console for details.</p>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>
          Ensure VITE_GOOGLE_MAPS_API_KEY is set in frontend/.env
        </p>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh'
      }}>
        <div style={{ textAlign: 'center' }}>
          <p>Loading Google Maps...</p>
        </div>
      </div>
    )
  }

  return (
    <AppContent
      activeTab={activeTab}
      handleTabSwitch={handleTabSwitch}
      safetyFacts={safetyFacts}
      guideField={guideField}
    />
  )
}

export default App
