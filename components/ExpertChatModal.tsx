import React, { useState } from 'react';
import { X, MessageCircle, Sparkles, Phone, User, MapPin, Calendar, ChevronRight, CheckCircle } from 'lucide-react';
import { CELEBRATION_TYPES } from '../constants';

interface ExpertChatModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ExpertChatModal: React.FC<ExpertChatModalProps> = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        eventType: '',
        city: '',
        date: '',
        message: ''
    });
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Replace with your actual WhatsApp Business number (without +)
    const WHATSAPP_NUMBER = '919876543210'; // Example: 91 + 10 digit number

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Build WhatsApp message
        const whatsappMessage = encodeURIComponent(
            `Hi Zelybra! 👋\n\n` +
            `I need help planning my celebration:\n` +
            `• Name: ${formData.name}\n` +
            `• Phone: ${formData.phone}\n` +
            `• Event: ${formData.eventType}\n` +
            `• City: ${formData.city}\n` +
            `${formData.date ? `• Date: ${formData.date}\n` : ''}` +
            `${formData.message ? `• Note: ${formData.message}\n` : ''}\n` +
            `Please help me find the perfect vendors!`
        );

        // Store lead in localStorage for backup
        const leads = JSON.parse(localStorage.getItem('zelybra_leads') || '[]');
        leads.push({ ...formData, timestamp: new Date().toISOString() });
        localStorage.setItem('zelybra_leads', JSON.stringify(leads));

        // Show success state briefly
        setIsSubmitted(true);

        // Open WhatsApp after a short delay
        setTimeout(() => {
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`, '_blank');
            onClose();
            setIsSubmitted(false);
            setFormData({ name: '', phone: '', eventType: '', city: '', date: '', message: '' });
        }, 1000);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="bg-gradient-to-br from-pink-50 via-white to-fuchsia-50 p-6 border-b border-pink-100">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors"
                    >
                        <X size={20} />
                    </button>

                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-pink-600/25">
                            <MessageCircle size={24} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-stone-900">Talk to Expert</h2>
                            <p className="text-sm text-stone-500">We'll connect you via WhatsApp</p>
                        </div>
                    </div>
                </div>

                {/* Success State */}
                {isSubmitted ? (
                    <div className="p-8 text-center">
                        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                            <CheckCircle size={32} className="text-emerald-600" />
                        </div>
                        <h3 className="text-lg font-bold text-stone-900 mb-2">Opening WhatsApp...</h3>
                        <p className="text-sm text-stone-500">You'll be connected to our expert shortly!</p>
                    </div>
                ) : (
                    /* Form */
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        {/* Name */}
                        <div>
                            <label className="block text-xs font-semibold text-stone-500 mb-1.5">Your Name *</label>
                            <div className="relative">
                                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Enter your name"
                                    className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block text-xs font-semibold text-stone-500 mb-1.5">WhatsApp Number *</label>
                            <div className="relative">
                                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                <input
                                    type="tel"
                                    required
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+91 98765 43210"
                                    className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
                                />
                            </div>
                        </div>

                        {/* Row: Event Type + City */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-stone-500 mb-1.5">Event Type *</label>
                                <div className="relative">
                                    <Sparkles size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                    <select
                                        required
                                        value={formData.eventType}
                                        onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                                        className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all appearance-none"
                                    >
                                        <option value="">Select</option>
                                        {CELEBRATION_TYPES.map(type => (
                                            <option key={type.type} value={type.label}>{type.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-stone-500 mb-1.5">City *</label>
                                <div className="relative">
                                    <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                    <input
                                        type="text"
                                        required
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        placeholder="Mumbai"
                                        className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Date (Optional) */}
                        <div>
                            <label className="block text-xs font-semibold text-stone-500 mb-1.5">Event Date (Optional)</label>
                            <div className="relative">
                                <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                <input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
                                />
                            </div>
                        </div>

                        {/* Message (Optional) */}
                        <div>
                            <label className="block text-xs font-semibold text-stone-500 mb-1.5">Special Requirements (Optional)</label>
                            <textarea
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                placeholder="Tell us about your celebration..."
                                rows={2}
                                className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all resize-none"
                            />
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-700 hover:to-fuchsia-700 text-white py-4 rounded-xl font-bold text-base transition-all shadow-lg shadow-pink-600/25 hover:shadow-xl hover:shadow-pink-600/30"
                        >
                            <MessageCircle size={20} />
                            Chat on WhatsApp
                            <ChevronRight size={18} />
                        </button>

                        <p className="text-xs text-center text-stone-400">
                            By submitting, you agree to our Terms & Privacy Policy
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ExpertChatModal;
