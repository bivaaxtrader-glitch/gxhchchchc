
import React from 'react';
import { X, FileText, ShieldCheck, Scale, AlertTriangle, Lock } from 'lucide-react';

export type DocType = 'TERMS' | 'PRIVACY' | 'AML' | 'PAYMENT' | 'RISK' | null;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  docType: DocType;
}

const LegalDocOverlay: React.FC<Props> = ({ isOpen, onClose, docType }) => {
  if (!isOpen || !docType) return null;

  const getDocContent = () => {
    switch (docType) {
      case 'PRIVACY':
        return {
          title: "Privacy Policy",
          icon: <Lock size={24} className="text-blue-500" />,
          content: (
            <div className="space-y-4 text-gray-300 text-sm leading-relaxed">
              <p><strong>1. Data Collection:</strong> We collect information you provide directly to us, such as when you create an account, update your profile, or request customer support. This includes your name, email, phone number, and financial information.</p>
              <p><strong>2. Usage of Data:</strong> We use your information to provide, maintain, and improve our services, process transactions, send you technical notices, and respond to your comments.</p>
              <p><strong>3. Data Protection:</strong> We implement industry-standard security measures, including 256-bit SSL encryption, to protect your personal information from unauthorized access.</p>
              <p><strong>4. Third Parties:</strong> We do not sell your personal data. We may share data with trusted third-party service providers (e.g., payment processors) solely for the purpose of facilitating our services.</p>
            </div>
          )
        };
      case 'TERMS':
        return {
          title: "Terms of Service",
          icon: <FileText size={24} className="text-[#FCD535]" />,
          content: (
            <div className="space-y-4 text-gray-300 text-sm leading-relaxed">
              <p><strong>1. Acceptance:</strong> By accessing Hamproo, you agree to be bound by these Terms of Service and all applicable laws and regulations.</p>
              <p><strong>2. Eligibility:</strong> You must be at least 18 years old to use this platform. Use of the service is void where prohibited.</p>
              <p><strong>3. Trading Risks:</strong> You acknowledge that trading involves a significant risk of loss. You agree that Hamproo is not liable for any financial losses incurred.</p>
              <p><strong>4. Account Termination:</strong> We reserve the right to terminate or suspend your account immediately, without prior notice, for conduct that we believe violates these Terms.</p>
            </div>
          )
        };
      case 'AML':
        return {
          title: "AML & KYC Policy",
          icon: <ShieldCheck size={24} className="text-green-500" />,
          content: (
            <div className="space-y-4 text-gray-300 text-sm leading-relaxed">
              <p><strong>1. Policy Statement:</strong> Hamproo is committed to the highest standards of Anti-Money Laundering (AML) and Counter-Terrorist Financing (CTF) compliance.</p>
              <p><strong>2. KYC Requirements:</strong> All users must verify their identity by providing a valid government-issued ID (Passport, NID, or Driver's License) before withdrawing funds.</p>
              <p><strong>3. Monitoring:</strong> We continuously monitor transactions for suspicious activity. Large or unusual transactions may trigger a manual review.</p>
              <p><strong>4. Reporting:</strong> We are legally required to report suspicious transactions to relevant financial intelligence authorities.</p>
            </div>
          )
        };
      case 'RISK':
        return {
          title: "Risk Disclosure",
          icon: <AlertTriangle size={24} className="text-red-500" />,
          content: (
            <div className="space-y-4 text-gray-300 text-sm leading-relaxed">
              <p className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200">
                <strong>WARNING:</strong> Trading financial instruments involves a high degree of risk and may not be suitable for all investors. You could lose some or all of your initial investment.
              </p>
              <p><strong>1. Volatility:</strong> Market prices can fluctuate rapidly and unpredictably.</p>
              <p><strong>2. Leverage:</strong> While leverage can magnify profits, it also magnifies losses.</p>
              <p><strong>3. Technology:</strong> Internet connectivity delays or hardware failures are not the responsibility of the platform.</p>
              <p><strong>4. No Advice:</strong> Hamproo provides an execution-only service. We do not provide investment advice.</p>
            </div>
          )
        };
      case 'PAYMENT':
        return {
          title: "Payment Policy",
          icon: <Scale size={24} className="text-purple-500" />,
          content: (
            <div className="space-y-4 text-gray-300 text-sm leading-relaxed">
              <p><strong>1. Deposits:</strong> Funds must be deposited from an account (Bank, Card, or E-wallet) held in the user's own name.</p>
              <p><strong>2. Withdrawals:</strong> Withdrawals are generally processed to the same method used for deposit. Processing times vary by method (1-24 hours).</p>
              <p><strong>3. Fees:</strong> Hamproo does not charge deposit fees. Withdrawal fees may apply depending on the payment processor.</p>
              <p><strong>4. Refunds:</strong> In cases of technical errors, refunds will be processed after a thorough investigation by our finance team.</p>
            </div>
          )
        };
      default:
        return { title: "", icon: null, content: null };
    }
  };

  const { title, icon, content } = getDocContent();

  return (
    <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onClose}>
      <div 
        className="bg-[#0F172A] w-full max-w-2xl h-[80vh] rounded-3xl border border-[#1E293B] shadow-2xl flex flex-col overflow-hidden relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1E293B] bg-[#0B1222] flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#1E293B] rounded-xl border border-[#334155]">
                {icon}
            </div>
            <div>
                <h2 className="text-xl font-black text-white tracking-tight">{title}</h2>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Official Document • Updated 2024</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[#1E293B] rounded-full text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#0F172A]">
            <div className="prose prose-invert max-w-none">
                {content}
                
                <div className="mt-8 pt-8 border-t border-[#1E293B]">
                    <p className="text-xs text-gray-500 italic text-center">
                        This document constitutes a binding legal agreement between you and Hamproo Ltd.
                        <br/>Last updated: December 12, 2024.
                    </p>
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[#1E293B] bg-[#0B1222] flex justify-end">
            <button onClick={onClose} className="px-6 py-2.5 bg-[#315CFD] hover:bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-colors">
                I Understand
            </button>
        </div>
      </div>
    </div>
  );
};

export default LegalDocOverlay;
