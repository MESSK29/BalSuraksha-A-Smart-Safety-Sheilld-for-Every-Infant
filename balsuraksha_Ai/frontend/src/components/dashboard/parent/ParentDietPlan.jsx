import React, { useState, useEffect } from 'react'
import { Utensils, RefreshCw, AlertTriangle, Coffee, Sun, Moon, Apple, Heart, Droplets } from 'lucide-react'
import api from '../../../utils/apiConfig'

const ParentDietPlan = () => {
    const [plan, setPlan] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const fetchPlan = async () => {
        setLoading(true)
        setError('')
        try {
            const resp = await api.post('/api/parent/diet-plan')
            if (resp.data.success) setPlan(resp.data.dietPlan)
            else setError(resp.data.message || 'Failed to generate plan')
        } catch (e) {
            setError('Could not generate diet plan. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchPlan()
    }, [])

    if (loading) return <div className="loading-bar"></div>

    if (error) {
        return (
            <div className="page-content">
                <div className="empty-state card">
                    <AlertTriangle size={48} color="#ef4444" strokeWidth={1} />
                    <p className="t-label">{error}</p>
                    <button className="btn btn-primary mt-2" onClick={fetchPlan}>
                        <RefreshCw size={14} className="mr-1" /> Retry | మళ్ళీ ప్రయత్నించండి
                    </button>
                </div>
            </div>
        )
    }

    if (!plan) {
        return (
            <div className="page-content">
                <div className="empty-state card">
                    <Utensils size={48} color="var(--teal)" strokeWidth={1} />
                    <p className="t-label">No diet plan available.</p>
                    <span className="te">ఆహార ప్రణాళిక అందుబాటులో లేదు</span>
                    <button className="btn btn-primary mt-2" onClick={fetchPlan}>
                        <RefreshCw size={14} className="mr-1" /> Generate Plan | ప్రణాళికను రూపొందించండి
                    </button>
                </div>
            </div>
        )
    }

    const renderList = (items) => {
        if (!items || !Array.isArray(items)) return <p className="t-data" style={{ opacity: 0.5 }}>---</p>
        return (
            <ul className="t-body" style={{ listStyle: 'none', padding: 0 }}>
                {items.map((item, i) => (
                    <li key={i} className="flex align-center mb-1" style={{ fontSize: '0.85rem' }}>
                        <div style={{ width: '4px', height: '4px', backgroundColor: 'var(--teal)', borderRadius: '50%', marginRight: '8px' }}></div>
                        {item}
                    </li>
                ))}
            </ul>
        )
    }

    return (
        <div className="page-content">
            <div className="flex flex-between mb-3 align-center">
                <div className="t-section-hdr">
                    Personalized Nutrition & Recovery Plan
                    <span className="te" style={{ marginLeft: '8px', color: '#666' }}>వ్యక్తిగత ఆహార మరియు పునరుద్ధరణ ప్రణాళిక</span>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={fetchPlan}>
                    <RefreshCw size={14} className="mr-1" /> Regenerate | మళ్ళీ తయారు చేయండి
                </button>
            </div>

            {/* Health status summary */}
            <div className="kpi-strip mb-3">
                <div className="kpi-card">
                    <span className="kpi-label">NUTRITIONAL STATUS | పోషక స్థితి</span>
                    <span className="kpi-value t-mono" style={{ color: 'var(--teal)' }}>{plan.nutritionalStatus?.toUpperCase() || 'N/A'}</span>
                </div>
                <div className="kpi-card">
                    <span className="kpi-label">RISK LEVEL | ప్రమాద స్థాయి</span>
                    <span className={`kpi-value t-mono ${plan.riskLevel?.toLowerCase().includes('high') ? 'color-high' : 'color-low'}`}>
                        {plan.riskLevel?.toUpperCase() || 'NORMAL'}
                    </span>
                </div>
                <div className="kpi-card">
                    <span className="kpi-label">RECOVERY PERIOD | క్లినికల్ అంచనా</span>
                    <span className="kpi-value t-mono">{plan.recoveryEstimate?.toUpperCase() || 'STABLE'}</span>
                </div>
            </div>

            <div className="grid grid-4 flex-gap-md mb-3">
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Breakfast | అల్పాహారం</h4>
                        <Coffee size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body">
                        {renderList(plan.breakfast)}
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Lunch | భోజనం</h4>
                        <Sun size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body">
                        {renderList(plan.lunch)}
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Evening Snacks | స్నాక్స్</h4>
                        <Apple size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body">
                        {renderList(plan.snacks)}
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Dinner | రాత్రి భోజనం</h4>
                        <Sun size={16} color="var(--teal)" opacity={0.6} />
                    </div>
                    <div className="card-body">
                        {renderList(plan.dinner)}
                    </div>
                </div>
            </div>

            <div className="grid grid-2 flex-gap-md">
                <div className="card" style={{ borderLeft: '4px solid var(--teal)' }}>
                    <div className="card-header">
                        <h4 className="card-title">Weekly Nutrition Boost | వారపు బూస్ట్</h4>
                        <Heart size={16} color="var(--teal)" />
                    </div>
                    <div className="card-body">
                        {renderList(plan.weeklyBoost)}
                        <div className="divider mt-2 mb-2"></div>
                        <div className="flex align-center flex-gap-sm">
                            <Droplets size={16} color="#3b82f6" />
                            <div>
                                <span className="t-label">Hydration Guidance | హైడ్రేషన్ సలహా</span>
                                <p className="t-body" style={{ fontSize: '0.85rem' }}>{plan.hydration || 'Ensure consistent water intake throughout the day.'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
                    <div className="card-header">
                        <h4 className="card-title" style={{ color: '#ef4444' }}>Strictly Avoid | తినకూడనివి</h4>
                        <AlertTriangle size={16} color="#ef4444" />
                    </div>
                    <div className="card-body">
                        {renderList(plan.foodsToAvoid)}
                        <div className="mt-2 p-1" style={{ backgroundColor: '#fff5f5', borderRadius: '4px', border: '1px dashed #feb2b2' }}>
                            <p className="t-label" style={{ color: '#c53030', fontSize: '0.75rem' }}>
                                WARNING: Consumption of prohibited foods during treatment may delay recovery.
                                <span className="te" style={{ display: 'block' }}>చికిత్స సమయంలో నిషేధించబడిన ఆహారాలు తీసుకోవడం వల్ల కోలుకోవడం ఆలస్యం కావచ్చు.</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ParentDietPlan
