import React, { useState } from 'react'
import { Activity, Hand, MessageSquare, Brain, Heart, Info, ChevronRight } from 'lucide-react'
import api from '../../utils/apiConfig'
import { useToast } from '../../utils/ToastContext'

const EcdAnalysis = () => {
    const toast = useToast()
    const [data, setData] = useState({ gm: 80, fm: 75, lc: 70, cog: 85, se: 90 })
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)

    const handleAnalyze = async () => {
        setLoading(true)
        try {
            const r = await api.post('/api/worker/ecd-analyze', data)
            setResult(r.data.result)
            toast.success('ECD analysis completed!')
        } catch (err) {
            toast.error('Analysis failed. Please try again.')
        } finally { setLoading(false) }
    }

    const indicators = [
        { id: 'gm', label: 'Gross Motor (మోటార్ స్కిల్స్)', color: 'var(--color-primary)' },
        { id: 'fm', label: 'Fine Motor (ఫైన్ మోటార్)', color: 'var(--color-secondary)' },
        { id: 'lc', label: 'Language & Comm (భాష)', color: 'var(--color-accent)' },
        { id: 'cog', label: 'Cognitive (జ్ఞానాత్మక)', color: 'var(--color-success)' },
        { id: 'se', label: 'Social Emotional (సామాజిక)', color: 'var(--color-warning)' },
    ]

    return (
        <div className="page-content">
            <div className="t-section-hdr mb-3">
                ECD Risk Analysis
                <span className="te" style={{ color: '#555', marginLeft: '8px' }}>ICDS అభివృద్ధి అంచనా</span>
            </div>

            {/* ECD Development Domains Section */}
            <div className="ecd-domains-section mb-4">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <Info size={18} color="var(--google-blue)" />
                    <h4 style={{ fontSize: '1rem', fontWeight: 600, color: '#3c4043', margin: 0 }}>
                        ECD Development Domains (శిశు అభివృద్ధి విభాగాలు)
                    </h4>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '16px'
                }}>
                    {[
                        {
                            title: 'Gross Motor (స్థూల కదలిక నైపుణ్యాలు)',
                            desc: 'Development of large muscle groups such as crawling, walking, running, and jumping. (పెద్ద కండరాల అభివృద్ధి — ఉదాహరణకు తొంగడం, నడవడం, పరుగెత్తడం, దూకడం.)',
                            icon: <Activity size={24} />,
                            bg: '#E6F4EA',
                            color: '#1E8E3E',
                            tooltip: 'Used in AI ECD Screening Analysis (AI ECD విశ్లేషణలో ఉపయోగించబడుతుంది)'
                        },
                        {
                            title: 'Fine Motor (సూక్ష్మ కదలిక నైపుణ్యాలు)',
                            desc: 'Coordination of small muscle movements like grasping objects, drawing, and writing. (చిన్న కండరాల సమన్వయం — వస్తువులను పట్టుకోవడం, గీయడం, వ్రాయడం.)',
                            icon: <Hand size={24} />,
                            bg: '#E8F0FE',
                            color: '#1967D2',
                            tooltip: 'Used in AI ECD Screening Analysis (AI ECD విశ్లేషణలో ఉపయోగించబడుతుంది)'
                        },
                        {
                            title: 'Language & Communication (భాష మరియు సంభాషణ)',
                            desc: 'Ability to understand others and express thoughts through sounds, words, and speech. (ఇతరులను అర్థం చేసుకోవడం మరియు శబ్దాలు, పదాలు, మాటల ద్వారా భావాలను వ్యక్తపరచే సామర్థ్యం.)',
                            icon: <MessageSquare size={24} />,
                            bg: '#F3E8FD',
                            color: '#9334E6',
                            tooltip: 'Used in AI ECD Screening Analysis (AI ECD విశ్లేషణలో ఉపయోగించబడుతుంది)'
                        },
                        {
                            title: 'Cognitive (జ్ఞాన సంబంధిత అభివృద్ధి)',
                            desc: 'Problem-solving skills, memory, thinking ability, and information processing. (సమస్య పరిష్కరణ నైపుణ్యాలు, జ్ఞాపకశక్తి, ఆలోచనా సామర్థ్యం మరియు సమాచారాన్ని గ్రహించే శక్తి.)',
                            icon: <Brain size={24} />,
                            bg: '#FEF7E0',
                            color: '#E37400',
                            tooltip: 'Used in AI ECD Screening Analysis (AI ECD విశ్లేషణలో ఉపయోగించబడుతుంది)'
                        },
                        {
                            title: 'Social Emotional (సామాజిక & భావోద్వేగ అభివృద్ధి)',
                            desc: 'Ability to build relationships, interact with others, and understand emotions. (సంబంధాలను ఏర్పరచుకోవడం, ఇతరులతో మమేకం అవడం మరియు భావోద్వేగాలను అర్థం చేసుకునే సామర్థ్యం.)',
                            icon: <Heart size={24} />,
                            bg: '#FCE8E6',
                            color: '#D93025',
                            tooltip: 'Used in AI ECD Screening Analysis (AI ECD విశ్లేషణలో ఉపయోగించబడుతుంది)'
                        }
                    ].map((domain, i) => (
                        <div
                            key={i}
                            title={domain.tooltip}
                            className="ecd-domain-card"
                            style={{
                                background: domain.bg,
                                padding: '16px',
                                borderRadius: '16px',
                                border: `1px solid ${domain.color}22`,
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                cursor: 'help',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '12px',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.04)'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                                e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'none';
                                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.04)';
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    background: 'white',
                                    padding: '8px',
                                    borderRadius: '12px',
                                    color: domain.color,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                                }}>
                                    {domain.icon}
                                </div>
                                <h5 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: '#202124' }}>
                                    {domain.title}
                                </h5>
                            </div>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: '#5f6368', lineHeight: '1.5' }}>
                                {domain.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="card" style={{ padding: '24px' }}>
                    <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '20px' }}>Developmental Indicators</h4>
                    {indicators.map(ind => (
                        <div key={ind.id} style={{ marginBottom: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <label style={{ fontSize: '0.82rem', fontWeight: 500 }}>{ind.label}</label>
                                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: ind.color }}>{data[ind.id]}%</span>
                            </div>
                            <input
                                type="range" min="0" max="100" value={data[ind.id]}
                                onChange={e => setData({ ...data, [ind.id]: parseInt(e.target.value) })}
                                style={{ width: '100%', accentColor: 'var(--teal)' }}
                            />
                        </div>
                    ))}
                    <button className="btn btn-primary w-full" onClick={handleAnalyze} disabled={loading}>
                        {loading ? 'Processing...' : (
                            <>
                                <Activity size={16} /> Run Risk Assessment
                                <span className="btn-te">ప్రమాద అంచనా</span>
                            </>
                        )}
                    </button>
                </div>

                <div className="card" style={{ padding: '24px' }}>
                    {result ? (
                        <div style={{ animation: 'fadeIn 0.3s ease' }}>
                            <div style={{
                                padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '16px',
                                background: result.level === 'high' ? 'var(--color-danger-bg)' : result.level === 'low' ? 'var(--color-success-bg)' : 'var(--color-warning-bg)'
                            }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>
                                    Risk: {result.level?.toUpperCase()}
                                </h3>
                                <p style={{ fontSize: '0.88rem' }}>Overall Score: {result.score?.toFixed(1)}%</p>
                            </div>
                            {result.contributingFactors?.length > 0 && (
                                <div style={{ marginBottom: '12px' }}>
                                    <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '8px' }}>Contributing Factors:</h4>
                                    <ul style={{ paddingLeft: '18px', fontSize: '0.82rem', lineHeight: 1.8 }}>
                                        {result.contributingFactors.map((f, i) => <li key={i}>{f}</li>)}
                                    </ul>
                                </div>
                            )}
                            {result.referralRequired && (
                                <div style={{ padding: '12px', background: 'var(--color-danger-bg)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-danger)' }}>
                                    🚨 Referral to PHC Recommended (PHC రిఫరల్ అవసరం)
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="zero-state" style={{ padding: '60px 20px' }}>
                            <Activity size={40} />
                            <p>Adjust developmental metrics and click<br />"Run Risk Assessment" to start analysis.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default EcdAnalysis
