import React, { useEffect, useRef } from 'react';
import { Bot, User, FileText, Image as ImageIcon, MessageSquare, AlertCircle } from 'lucide-react';
import type { Message } from '../types';

interface ChatPanelProps {
  messages: Message[];
  isPending: boolean;
  onSelectQuestion: (question: string) => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ messages, isPending, onSelectQuestion }) => {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isPending]);

  return (
    <div className="flex-1 flex flex-col overflow-y-auto px-6 py-4 space-y-4 min-h-0 bg-slate-950/20">
      {messages.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center mb-4 text-medical-500">
            <Bot className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Welcome to MediGuide AI</h2>
          <p className="text-sm text-slate-400 max-w-md">
            I am your health education assistant. Describe your symptoms, ask health-related questions, or upload laboratory reports and images for preliminary guidance.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-8 w-full max-w-lg">
            <button 
              onClick={() => onSelectQuestion("My throat has been ticklish for two days, no fever. What could it be?")}
              className="p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/60 border border-white/5 hover:border-white/10 text-left text-xs text-slate-300 transition-all hover:-translate-y-0.5"
            >
              "My throat has been ticklish for two days, no fever. What could it be?"
            </button>
            <button 
              onClick={() => onSelectQuestion("Explain what HGB (Hemoglobin) is and what normal levels mean.")}
              className="p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/60 border border-white/5 hover:border-white/10 text-left text-xs text-slate-300 transition-all hover:-translate-y-0.5"
            >
              "Explain what HGB (Hemoglobin) is and what normal levels mean."
            </button>
          </div>
        </div>
      ) : (
        messages.map((message) => {
          const isAI = message.role === 'model';
          return (
            <div
              key={message.id}
              className={`flex items-start gap-4 ${isAI ? '' : 'flex-row-reverse'}`}
            >
              {/* Avatar */}
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center border flex-shrink-0 ${
                isAI 
                  ? 'bg-medical-500/15 border-medical-500/25 text-medical-500' 
                  : 'bg-slate-800 border-white/10 text-slate-200'
              }`}>
                {isAI ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>

              {/* Message Content */}
              <div className={`max-w-[75%] flex flex-col gap-1.5 ${isAI ? 'items-start' : 'items-end'}`}>
                {/* File Attachment Pill */}
                {message.hasFile && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/5 text-xs text-slate-300 mb-1">
                    {message.fileType === 'pdf' ? (
                      <FileText className="w-4 h-4 text-red-400" />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-blue-400" />
                    )}
                    <span className="font-medium truncate max-w-[150px]">{message.fileName}</span>
                  </div>
                )}

                {/* Main bubble */}
                <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isAI 
                    ? message.assessment?.isEmergency
                      ? 'bg-danger-500/10 border border-danger-500/25 text-red-200 glow-red'
                      : 'bg-slate-900/70 border border-white/5 text-slate-100' 
                    : 'bg-medical-500 text-slate-950 font-medium'
                }`}>
                  {isAI ? (
                    <div>
                      {message.assessment?.isEmergency && (
                        <div className="flex items-center gap-2 text-danger-500 font-bold mb-2 text-xs uppercase tracking-wider animate-pulse">
                          <AlertCircle className="w-4 h-4" />
                          <span>Emergency Warning Triggered</span>
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">
                        {message.assessment?.educationalExplanation || message.text}
                      </p>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{message.text}</p>
                  )}
                </div>

                {/* Follow up questions for AI responses */}
                {isAI && message.assessment?.followUpQuestions && message.assessment.followUpQuestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {message.assessment.followUpQuestions.map((question, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSelectQuestion(question)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/60 hover:bg-slate-800 border border-white/5 hover:border-white/15 text-xs text-slate-300 transition-all hover:text-white"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-medical-500" />
                        <span>{question}</span>
                      </button>
                    ))}
                  </div>
                )}
                
                <span className="text-[10px] text-slate-500 px-1 mt-0.5">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })
      )}

      {/* Typing loader */}
      {isPending && (
        <div className="flex items-start gap-4">
          <div className="w-9 h-9 rounded-xl bg-medical-500/15 border border-medical-500/25 text-medical-500 flex items-center justify-center flex-shrink-0 animate-pulse">
            <Bot className="w-5 h-5" />
          </div>
          <div className="bg-slate-900/70 border border-white/5 rounded-2xl px-4 py-3 flex items-center gap-1.5 h-10">
            <div className="w-2 h-2 rounded-full bg-medical-500 animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 rounded-full bg-medical-500 animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 rounded-full bg-medical-500 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};
