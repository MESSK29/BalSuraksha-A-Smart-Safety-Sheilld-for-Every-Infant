import React, { useState, useEffect } from 'react'
import { FileText, Download, TrendingUp, Syringe, Brain } from 'lucide-react'
import api from '../../../utils/apiConfig'

const ParentReports = () => {
    const [childId, setChildId] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetch = async () => {
            try {
                const resp = await api.get('/api/parent/child-profile')
                if (resp.data.success && resp.data.child) {
                    setChildId(resp.data.child.id)
                }
            } catch (e) { console.error(e) }
            finally { setLoading(false) }
        }
        fetch()
    }, [])

    const downloadReport = (type) => {
        if (!childId) return
        const url = `${api.defaults.baseURL}/api/parent/reports/pdf/${childId}`
        window.open(url, '_blank')
    }

    if (loading) {
        return <div className="parent-loading"><div className="parent-spinner"></div><p>Loading Reports (నివేదికలు లోడ్ అవుతున్నాయి)...</p></div>
    }

    if (!childId) {
        return (
            <div className="parent-empty-state">
                <FileText size={48} />
                <p>No child registered for reports (నివేదికల కోసం శిశువు నమోదు కాలేదు)</p>
            </div>
        )
    }

    const reports = [
        {
            title: 'AI Screening Report (AI పరిశీలన నివేదిక)',
            description: 'Complete AI-based health screening analysis with risk assessment and recommendations.',
            icon: <Brain size={28} />,
            type: 'screening'
        },
        {
            title: 'Growth Report (ఎదుగుదల నివేదిక)',
            description: 'Height, weight, and BMI trends with developmental milestone tracking.',
            icon: <TrendingUp size={28} />,
            type: 'growth'
        },
        {
            title: 'Vaccination Report (టీకా నివేదిక)',
            description: 'Complete vaccination history with pending and overdue status.',
            icon: <Syringe size={28} />,
            type: 'vaccination'
        },
        {
            title: 'Health Summary (ఆరోగ్య సారాంశం)',
            description: 'Comprehensive health summary including all assessments and records.',
            icon: <FileText size={28} />,
            type: 'summary'
        },
    ]

    return (
        <div className="parent-reports">
            <h2 className="parent-section-title"><FileText size={22} /> Reports & Downloads (నివేదికలు మరియు డౌన్‌లోడ్‌లు)</h2>

            <div className="parent-reports-grid">
                {reports.map((r, i) => (
                    <div key={i} className="parent-report-card">
                        <div className="parent-report-icon">{r.icon}</div>
                        <div className="parent-report-info">
                            <h3>{r.title}</h3>
                            <p>{r.description}</p>
                        </div>
                        <button className="parent-btn parent-btn-primary" onClick={() => downloadReport(r.type)}>
                            <Download size={16} /> Download PDF
                        </button>
                    </div>
                ))}
            </div>

            <div className="parent-reports-note">
                <p>All reports are professionally formatted, bilingual (English and Telugu), and follow government-standard layout guidelines.</p>
                <p>(అన్ని నివేదికలు వృత్తిపరంగా ఫార్మాట్ చేయబడ్డాయి, ద్విభాషా (ఆంగ్లం మరియు తెలుగు), మరియు ప్రభుత్వ ప్రమాణ లేఔట్ మార్గదర్శకాలను అనుసరిస్తాయి.)</p>
            </div>
        </div>
    )
}

export default ParentReports
