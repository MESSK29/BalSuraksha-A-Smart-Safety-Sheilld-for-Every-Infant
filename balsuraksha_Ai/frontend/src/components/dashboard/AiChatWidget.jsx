import React, { useState, useEffect, useRef } from 'react'
import { Send, Bot, User, Loader2, Mic, Speaker } from 'lucide-react'
import api from '../../utils/apiConfig'
import { useToast } from '../../utils/ToastContext'

const AiChatWidget = () => {
    const [messages, setMessages] = useState([
        { id: 'initial', text: "Hello! I am your BalSuraksha AI Assistant. How can I help you today regarding child health, nutrition, or vaccinations? (శిశు ఆరోగ్యానికి సహాయం కోసం మీ ప్రశ్నను అడగండి)", sender: 'ai', ts: new Date().toISOString() }
    ])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [initialLoading, setInitialLoading] = useState(true)
    const messagesEndRef = useRef(null)
    const toast = useToast()

    // Resovle base endpoint based on role
    const getBaseUrl = () => {
        const auth = JSON.parse(localStorage.getItem('auth'))
        const role = auth?.user?.role || auth?.role // handle different storage formats
        return role === 'parent' ? '/api/parent/chat' : '/api/worker/chat'
    }

    const scrollToBottom = (behavior = "smooth") => {
        messagesEndRef.current?.scrollIntoView({ behavior })
    }

    // Load Chat History
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await api.get(`${getBaseUrl()}/history`)
                if (response.data.success && response.data.history?.length > 0) {
                    setMessages(prev => {
                        // Keep initial message if no history, otherwise use history
                        return response.data.history
                    })
                }
            } catch (err) {
                console.error('Failed to load history', err)
            } finally {
                setInitialLoading(false)
                setTimeout(() => scrollToBottom("auto"), 100)
            }
        }
        fetchHistory()
    }, [])

    useEffect(() => {
        if (!initialLoading) scrollToBottom("smooth")
    }, [messages])

    const handleSend = async (e) => {
        e?.preventDefault()
        const text = input.trim()
        if (!text || loading) return

        const userMsg = { id: Date.now(), text, sender: 'user', ts: new Date().toISOString() }
        setMessages(prev => [...prev, userMsg])
        setInput('')
        setLoading(true)

        try {
            const response = await api.post(getBaseUrl(), { message: text })
            if (response.data.success) {
                const aiMsg = { id: Date.now() + 1, text: response.data.reply, sender: 'ai', ts: new Date().toISOString() }
                setMessages(prev => [...prev, aiMsg])
            } else {
                throw new Error(response.data.message || 'AI failed')
            }
        } catch (err) {
            console.error('Chat error', err)
            toast.error('AI response failed. (ఏఐ సమాధానం విఫలమైంది)')
        } finally {
            setLoading(false)
        }
    }

    const clearChat = async () => {
        if (!window.confirm('Are you sure you want to clear chat history? (చాట్ క్లియర్ చేయాలనుకుంటున్నారా?)')) return
        try {
            await api.post(`${getBaseUrl()}/clear`)
            setMessages([{ id: 'initial', text: "Chat cleared. I am ready for new questions. (చాట్ క్లియర్ చేయబడింది.)", sender: 'ai', ts: new Date().toISOString() }])
            toast.success('Chat cleared (చాట్ క్లియర్ చేయబడింది)')
        } catch (e) {
            console.error(e)
            toast.error('Failed to clear chat')
        }
    }

    if (initialLoading) {
        return (
            <div className="ai-chat-container card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
                <div style={{ textAlign: 'center' }}>
                    <Loader2 size={40} className="animate-spin" style={{ margin: '0 auto 12px', color: 'var(--color-primary)' }} />
                    <p>Loading conversation... (లోడ్ అవుతోంది...)</p>
                </div>
            </div>
        )
    }

    return (
        <div className="page-content">
            <div className="chat-widget card" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div className="card-header flex-between" style={{ background: '#000', color: '#FFF' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Bot size={20} color="var(--teal)" />
                        <div className="card-title" style={{ color: '#FFF' }}>AI Assistant <span className="te" style={{ opacity: 0.7 }}>ఏఐ సహాయకుడు</span></div>
                    </div>
                    <button className="btn btn-secondary" onClick={clearChat} style={{ height: '28px', padding: '0 10px', fontSize: '0.7rem', color: '#FFF', borderColor: '#444' }}>Clear | క్లియర్</button>
                </div>

                <div className="chat-messages" style={{ flex: 1, padding: '20px', overflowY: 'auto', background: 'var(--surface)' }}>
                    {messages.map(msg => (
                        <div key={msg.id} style={{ display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start', margin: '12px 0' }}>
                            <div style={{
                                maxWidth: '80%',
                                padding: '12px 16px',
                                borderRadius: '12px',
                                background: msg.sender === 'user' ? 'var(--teal)' : '#FFF',
                                color: msg.sender === 'user' ? '#FFF' : '#000',
                                border: msg.sender === 'user' ? 'none' : '1px solid var(--divider)',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                                borderBottomRightRadius: msg.sender === 'user' ? '2px' : '12px',
                                borderBottomLeftRadius: msg.sender === 'ai' ? '2px' : '12px',
                            }}>
                                <div style={{ fontSize: '0.92rem', lineHeight: 1.5 }}>{msg.text}</div>
                                <div style={{ fontSize: '0.65rem', opacity: 0.6, marginTop: '6px', textAlign: 'right' }}>
                                    {new Date(msg.ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div style={{ display: 'flex', justifyContent: 'flex-start', margin: '8px 0' }}>
                            <div style={{ padding: '12px 16px', background: '#FFF', border: '1px solid var(--divider)', borderRadius: '12px', borderBottomLeftRadius: '2px' }}>
                                <Loader2 size={16} className="animate-spin" style={{ color: 'var(--teal)' }} />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div style={{ padding: '20px', background: '#FFF', borderTop: '1px solid var(--divider)' }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 12, overflowX: 'auto', paddingBottom: 4 }}>
                        <button className="suggestion-chip" onClick={() => { setInput('Explain child malnutrition risk signs.'); }}>Malnutrition Signs</button>
                        <button className="suggestion-chip" onClick={() => { setInput('Provide nutrition advice for 6-month-old babies.'); }}>Nutrition (6m+)</button>
                        <button className="suggestion-chip" onClick={() => { setInput('What vaccines are due at 9 months?'); }}>Vaccines (9m)</button>
                    </div>

                    <form className="chat-input-area" onSubmit={handleSend} style={{ display: 'flex', gap: 10 }}>
                        <input
                            type="text"
                            placeholder="Ask anything about child care..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={loading}
                            style={{
                                flex: 1,
                                padding: '12px 16px',
                                borderRadius: '24px',
                                border: '1px solid var(--color-border)',
                                outline: 'none',
                                fontSize: '0.95rem'
                            }}
                        />
                        <button type="submit" disabled={!input.trim() || loading} className="btn-primary" style={{ borderRadius: '50%', width: '40px', height: '40px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--black)', color: '#FFF' }}>
                            <Send size={18} />
                        </button>
                    </form>
                </div>

                <style jsx>{`
                .suggestion-chip {
                    background: var(--color-bg-main);
                    border: 1px solid var(--color-border);
                    border-radius: 16px;
                    padding: 6px 12px;
                    font-size: 0.8rem;
                    white-space: nowrap;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .suggestion-chip:hover {
                    border-color: var(--color-primary);
                    color: var(--color-primary);
                }
                .ai-icon {
                    color: var(--color-primary);
                }
            `}</style>
            </div>
        </div>
    )
}

export default AiChatWidget
