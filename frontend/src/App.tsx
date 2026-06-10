import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ChatPanel } from './components/ChatPanel';
import { RiskPanel } from './components/RiskPanel';
import { UploadSection } from './components/UploadSection';
import { PrivacyModal } from './components/PrivacyModal';
import type { Message, Assessment } from './types';
import { Stethoscope } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeAssessment, setActiveAssessment] = useState<Assessment | null>(null);
  const [isPending, setIsPending] = useState<boolean>(false);
  
  // Modals
  const [showPrivacyModal, setShowPrivacyModal] = useState<boolean>(false);
  const [showAboutModal, setShowAboutModal] = useState<boolean>(false);
  const [isInitialPrivacyModal, setIsInitialPrivacyModal] = useState<boolean>(false);
  const [hasAcceptedPrivacy, setHasAcceptedPrivacy] = useState<boolean>(false);

  // Check localStorage for privacy policy acceptance on load
  useEffect(() => {
    const accepted = localStorage.getItem('mediguide_privacy_accepted');
    if (accepted === 'true') {
      setHasAcceptedPrivacy(true);
    } else {
      setIsInitialPrivacyModal(true);
      setShowPrivacyModal(true);
    }
  }, []);

  const handleAcceptPrivacy = () => {
    localStorage.setItem('mediguide_privacy_accepted', 'true');
    setHasAcceptedPrivacy(true);
    setShowPrivacyModal(false);
    setIsInitialPrivacyModal(false);
  };

  const handleNewChat = () => {
    setMessages([]);
    setActiveAssessment(null);
  };

  const handleSendMessage = async (text: string, file: File | null, fileType: 'pdf' | 'image' | null) => {
    setIsPending(true);

    const userMsgId = Date.now().toString();
    const newUserMessage: Message = {
      id: userMsgId,
      role: 'user',
      text: text || (fileType === 'pdf' ? `Uploaded report: ${file?.name}` : `Uploaded image: ${file?.name}`),
      timestamp: new Date(),
      hasFile: !!file,
      fileName: file?.name,
      fileType: fileType || undefined
    };

    setMessages((prev) => [...prev, newUserMessage]);

    try {
      let assessment: Assessment;

      if (file) {
        // Multipart upload path
        const formData = new FormData();
        formData.append('file', file);

        if (fileType === 'pdf') {
          formData.append('userNotes', text);
          const response = await fetch(`${API_BASE}/analyze-report`, {
            method: 'POST',
            body: formData,
          });
          if (!response.ok) throw new Error("Report analysis failed");
          assessment = await response.json();
        } else {
          formData.append('description', text);
          const response = await fetch(`${API_BASE}/analyze-image`, {
            method: 'POST',
            body: formData,
          });
          if (!response.ok) throw new Error("Image analysis failed");
          assessment = await response.json();
        }
      } else {
        // Normal chat API path
        const chatHistory = messages.map(m => ({
          role: m.role,
          text: m.text
        }));

        const response = await fetch(`${API_BASE}/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: text,
            history: chatHistory
          }),
        });

        if (!response.ok) throw new Error("Chat request failed");
        assessment = await response.json();
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: assessment.educationalExplanation,
        timestamp: new Date(),
        assessment: assessment
      };

      setMessages((prev) => [...prev, aiMessage]);
      setActiveAssessment(assessment);
    } catch (err) {
      console.error("API error:", err);
      // Construct an error safety assessment to prevent app crash
      const errorAssessment: Assessment = {
        isEmergency: false,
        riskLevel: 'Low',
        confidenceScore: 10,
        reasoning: "Failed to connect to the backend server. Please check that the server is running on http://localhost:5000.",
        recommendedActions: [
          "Check backend connection.",
          "Ensure your .env file has a valid GEMINI_API_KEY if testing live."
        ],
        educationalExplanation: "I'm having trouble connecting to my service layer. Please verify that the Node/Express backend is running locally on port 5000.",
        safetyNote: "Connection Error: Unable to complete AI diagnostic processing."
      };

      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: errorAssessment.educationalExplanation,
        timestamp: new Date(),
        assessment: errorAssessment
      }]);
      setActiveAssessment(errorAssessment);
    } finally {
      setIsPending(false);
    }
  };

  const handleSelectQuestion = (question: string) => {
    handleSendMessage(question, null, null);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-slate-950 text-slate-100 overflow-hidden relative">
      {/* Background patterns */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 z-0">
        <div className="absolute top-[10%] left-[20%] w-[30vw] h-[30vw] bg-medical-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[20%] right-[10%] w-[40vw] h-[40vw] bg-blue-500/5 rounded-full blur-[140px]"></div>
      </div>

      {/* Navigation */}
      <Navbar 
        onNewChat={handleNewChat}
        onShowPrivacy={() => {
          setIsInitialPrivacyModal(false);
          setShowPrivacyModal(true);
        }}
        onShowAbout={() => setShowAboutModal(true)}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 relative z-1">
        {/* Left Side: Chat Workspace */}
        <div className="flex-1 flex flex-col min-h-0 border-b md:border-b-0 border-white/5">
          {/* Chat Feed */}
          <ChatPanel 
            messages={messages} 
            isPending={isPending} 
            onSelectQuestion={handleSelectQuestion}
          />
          
          {/* Bottom Upload Section */}
          <UploadSection 
            onSendMessage={handleSendMessage}
            isPending={isPending}
            onShowPrivacy={() => {
              setIsInitialPrivacyModal(false);
              setShowPrivacyModal(true);
            }}
            hasAcceptedPrivacy={hasAcceptedPrivacy}
          />
        </div>

        {/* Right Side: Risk Assessment Panel */}
        <RiskPanel assessment={activeAssessment} />
      </div>

      {/* Privacy Notice Modal */}
      <PrivacyModal 
        isOpen={showPrivacyModal} 
        onClose={handleAcceptPrivacy} 
        isInitial={isInitialPrivacyModal}
      />

      {/* About Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/90 shadow-2xl p-6 relative">
            <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <Stethoscope className="w-6 h-6 text-medical-500" />
              <span>About MediGuide AI</span>
            </h2>
            <div className="space-y-4 text-xs text-slate-300 leading-relaxed my-4">
              <p>
                <strong>MediGuide AI</strong> is a submission for the healthcare AI challenge, demonstrating best practices in responsible AI design, uncertainty handling, patient safety, and multimodal learning.
              </p>
              <div>
                <h4 className="font-bold text-white mb-1">How it works:</h4>
                <ul className="list-disc pl-5 space-y-1 text-slate-400">
                  <li><strong>Emergency Filter</strong>: Scans user query before AI execution to immediately intercept chest pain, severe bleeding, or allergic shocks.</li>
                  <li><strong>JSON Structured output</strong>: Restricts Gemini 2.5 Pro to educational bounds, forcing it to provide reasoning, risk scores, and uncertainty factors in a structured JSON schema.</li>
                  <li><strong>Vision Integration</strong>: Leverages Gemini's vision capability to analyze rashes and skin conditions with high caution.</li>
                  <li><strong>Security Sandbox</strong>: Extracts text from PDFs and processes image buffers purely in memory, instantly discarding raw bytes.</li>
                </ul>
              </div>
              <p className="text-slate-400 italic">
                Built using React, Vite, Tailwind CSS v4, Express, and Google Gemini API.
              </p>
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowAboutModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
