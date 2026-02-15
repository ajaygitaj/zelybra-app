
import React from 'react';
import { ShieldCheck, Zap, MessageSquare, Calendar, CheckCircle2 } from 'lucide-react';

const TrustSafetyStrip: React.FC = () => {
    const proofs = [
        { icon: ShieldCheck, proof: "12-step verification", detail: "Business & quality checks" },
        { icon: MessageSquare, proof: "Post-event reviews only", detail: "No fake ratings" },
        { icon: Calendar, proof: "Date locking token", detail: "Secure your slot" },
        { icon: Zap, proof: "24hr response guarantee", detail: "Or we follow up" }
    ];

    return (
        <div className="bg-stone-50 border-y border-stone-100 py-8 md:py-16">
            <div className="max-w-7xl mx-auto px-6">
                {/* Micro-proof grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 lg:gap-12">
                    {proofs.map((p, i) => (
                        <div key={i} className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-10 h-10 bg-white rounded-xl flex items-center justify-center text-pink-600 shadow-sm border border-stone-100">
                                <p.icon size={18} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <CheckCircle2 size={12} className="text-emerald-500" />
                                    <span className="text-sm font-semibold text-stone-800">{p.proof}</span>
                                </div>
                                <div className="text-xs text-stone-500">{p.detail}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Detailed trust card */}
                <div className="mt-6 md:mt-12 p-5 md:p-8 bg-white rounded-2xl md:rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8 border border-stone-100 shadow-sm">
                    <div className="flex items-center gap-6">
                        <div className="bg-gradient-to-br from-pink-900 to-pink-600 text-white p-4 rounded-2xl shadow-lg shadow-pink-900/20">
                            <ShieldCheck size={28} />
                        </div>
                        <div>
                            <h4 className="text-lg font-bold text-stone-800">Zelybra Verified™ Protection</h4>
                            <p className="text-sm text-stone-500 font-light max-w-md">
                                Every vendor completes our 12-point quality score. Business documents, past work samples, and customer reviews—all verified before they go live.
                            </p>
                        </div>
                    </div>
                    <button className="whitespace-nowrap bg-stone-900 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-pink-600 transition-all shadow-sm">
                        See verification process
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TrustSafetyStrip;

