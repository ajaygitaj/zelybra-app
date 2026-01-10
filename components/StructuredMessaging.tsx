
import React, { useState, useRef, useEffect } from 'react';
import {
    MessageCircle, Send, AlertCircle, Clock, Check, CheckCheck,
    X, ShieldCheck, Sparkles, Lock, Calendar, Users, IndianRupee, HelpCircle
} from 'lucide-react';
import { User, Vendor } from '../types';

interface StructuredMessagingProps {
    vendor: Vendor;
    user: User | null;
    bookingId?: string;
    onClose: () => void;
    onRequestAuth?: () => void;
}

interface Message {
    id: string;
    senderId: string;
    senderName: string;
    content: string;
    timestamp: Date;
    status: 'sending' | 'sent' | 'delivered' | 'read';
    isBlocked?: boolean;
    blockReason?: string;
}

interface MessageTemplate {
    id: string;
    label: string;
    icon: React.ReactNode;
    message: string;
}

const StructuredMessaging: React.FC<StructuredMessagingProps> = ({
    vendor, user, onClose, onRequestAuth
}) => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'm1',
            senderId: 'system',
            senderName: 'Zelybra',
            content: `Welcome! This is a secure conversation with ${vendor.name}. Keep all communication within the platform.`,
            timestamp: new Date(Date.now() - 3600000),
            status: 'read'
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [showTemplates, setShowTemplates] = useState(true);
    const [blockedContent, setBlockedContent] = useState<{ detected: boolean; type: string } | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const messageTemplates: MessageTemplate[] = [
        { id: 't1', label: 'Availability', icon: <Calendar size={12} />, message: `Hi ${vendor.name}, I'm interested in booking. Could you confirm availability?` },
        { id: 't2', label: 'Pricing', icon: <IndianRupee size={12} />, message: `Hello! Could you share pricing for [X] guests?` },
        { id: 't3', label: 'Capacity', icon: <Users size={12} />, message: `Hi! Can you accommodate [X] guests?` },
        { id: 't4', label: 'Custom', icon: <Sparkles size={12} />, message: `Hello! I have specific requirements. Can we discuss?` },
        { id: 't5', label: 'General', icon: <HelpCircle size={12} />, message: `Hi ${vendor.name}, I have questions about your services.` }
    ];

    const detectBlockedContent = (text: string): { detected: boolean; type: string } | null => {
        const phonePatterns = [/(\+91[\s-]?)?[789]\d{9}/g, /\d{10,}/g];
        const linkPatterns = [/https?:\/\/[^\s]+/gi, /www\.[^\s]+/gi, /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi];
        const externalPatterns = [/whatsapp/gi, /call me/gi, /my number/gi];

        for (const pattern of phonePatterns) if (pattern.test(text)) return { detected: true, type: 'phone' };
        for (const pattern of linkPatterns) if (pattern.test(text)) return { detected: true, type: 'link' };
        for (const pattern of externalPatterns) if (pattern.test(text)) return { detected: true, type: 'external' };
        return null;
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setInputValue(value);
        setBlockedContent(detectBlockedContent(value));
    };

    const handleSendMessage = () => {
        if (!user) { onRequestAuth?.(); return; }
        if (!inputValue.trim()) return;

        const blocked = detectBlockedContent(inputValue);
        if (blocked) {
            setMessages(prev => [...prev, {
                id: `msg-${Date.now()}`,
                senderId: user.id,
                senderName: user.name,
                content: inputValue,
                timestamp: new Date(),
                status: 'sent',
                isBlocked: true,
                blockReason: blocked.type === 'phone' ? 'Phone numbers are blocked' : blocked.type === 'link' ? 'Links not allowed' : 'External contact blocked'
            }]);
            setInputValue('');
            setBlockedContent(null);
            return;
        }

        const newMessage: Message = {
            id: `msg-${Date.now()}`,
            senderId: user.id,
            senderName: user.name,
            content: inputValue,
            timestamp: new Date(),
            status: 'sending'
        };

        setMessages(prev => [...prev, newMessage]);
        setInputValue('');
        setShowTemplates(false);

        setTimeout(() => setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'delivered' } : m)), 500);
        setTimeout(() => setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'read' } : m)), 2000);
    };

    const handleTemplateClick = (template: MessageTemplate) => {
        setInputValue(template.message);
        setShowTemplates(false);
    };

    const formatTime = (date: Date): string => date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const getStatusIcon = (status: Message['status']) => {
        switch (status) {
            case 'sending': return <Clock size={10} className="text-stone-300" />;
            case 'sent': return <Check size={10} className="text-stone-400" />;
            case 'delivered': return <CheckCheck size={10} className="text-stone-400" />;
            case 'read': return <CheckCheck size={10} className="text-blue-500" />;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-sm">
            <div className="w-full max-w-xl h-[75vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                {/* Header */}
                <div className="bg-stone-950 px-5 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden">
                            <img src={vendor.image} alt={vendor.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5">
                                <h3 className="text-white font-semibold text-sm">{vendor.name}</h3>
                                {vendor.isVerified && <ShieldCheck size={12} className="text-emerald-400" />}
                            </div>
                            <div className="flex items-center gap-1.5 text-white/50 text-xs">
                                <Clock size={10} /> {vendor.responseTime || '< 2 hours'}
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all">
                        <X size={16} />
                    </button>
                </div>

                {/* Security Notice */}
                <div className="bg-blue-50 border-b border-blue-100 px-5 py-2 flex items-center gap-2">
                    <Lock size={12} className="text-blue-600" />
                    <span className="text-[10px] text-blue-700 font-medium">
                        Messages are monitored. Don't share contact info outside the app.
                    </span>
                </div>

                {/* Messages */}
                <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-stone-50">
                    {messages.map(message => (
                        <div key={message.id} className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] ${message.senderId === 'system' ? 'bg-blue-50 border border-blue-100 text-blue-800' :
                                    message.senderId === user?.id
                                        ? message.isBlocked ? 'bg-red-50 border border-red-200 text-red-800' : 'bg-violet-600 text-white'
                                        : 'bg-white border border-stone-100 text-stone-800'
                                } px-4 py-3 rounded-xl ${message.senderId === user?.id ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}>
                                {message.isBlocked && (
                                    <div className="flex items-center gap-1.5 text-red-600 text-[10px] font-medium mb-1">
                                        <AlertCircle size={12} /> {message.blockReason}
                                    </div>
                                )}
                                <p className="text-sm leading-relaxed">{message.content}</p>
                                <div className={`flex items-center gap-1.5 mt-1.5 ${message.senderId === user?.id && !message.isBlocked ? 'text-white/60' : 'text-stone-400'
                                    } text-[9px]`}>
                                    <span>{formatTime(message.timestamp)}</span>
                                    {message.senderId === user?.id && !message.isBlocked && getStatusIcon(message.status)}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Templates */}
                {showTemplates && (
                    <div className="border-t border-stone-100 p-3 bg-white">
                        <div className="text-[9px] font-medium text-stone-400 mb-2 px-1">Quick Messages</div>
                        <div className="flex flex-wrap gap-1.5">
                            {messageTemplates.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => handleTemplateClick(t)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-50 hover:bg-violet-50 border border-stone-100 hover:border-violet-200 rounded-lg text-xs font-medium text-stone-600 hover:text-violet-600 transition-all"
                                >
                                    {t.icon} {t.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="border-t border-stone-100 p-3 bg-white">
                    {blockedContent && (
                        <div className="mb-2 p-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                            <AlertCircle size={14} className="text-red-500" />
                            <span className="text-[10px] text-red-700 font-medium">
                                {blockedContent.type === 'phone' && 'Phone number detected'}
                                {blockedContent.type === 'link' && 'External link detected'}
                                {blockedContent.type === 'external' && 'External contact detected'}
                                – will be blocked.
                            </span>
                        </div>
                    )}
                    <div className="flex items-end gap-2">
                        <textarea
                            value={inputValue}
                            onChange={handleInputChange}
                            placeholder="Type your message..."
                            className={`flex-grow resize-none border rounded-xl px-3 py-2.5 text-sm outline-none transition-all ${blockedContent ? 'border-red-300 focus:ring-2 focus:ring-red-100 bg-red-50' : 'border-stone-200 focus:ring-2 focus:ring-violet-100'
                                }`}
                            rows={2}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                        />
                        <button
                            onClick={handleSendMessage}
                            disabled={!inputValue.trim()}
                            className={`p-3 rounded-xl transition-all ${inputValue.trim() && !blockedContent ? 'bg-violet-600 text-white hover:bg-violet-700' : 'bg-stone-100 text-stone-300 cursor-not-allowed'
                                }`}
                        >
                            <Send size={16} />
                        </button>
                    </div>
                    <div className="mt-2 flex items-center justify-center gap-1.5 text-stone-400 text-[9px]">
                        <Clock size={10} /> Avg. response: {vendor.responseTime || '< 2 hours'}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StructuredMessaging;
