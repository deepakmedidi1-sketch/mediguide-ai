import React, { useRef, useState } from 'react';
import { Send, FileText, Image as ImageIcon, X, ShieldAlert } from 'lucide-react';

interface UploadSectionProps {
  onSendMessage: (text: string, file: File | null, fileType: 'pdf' | 'image' | null) => void;
  isPending: boolean;
  onShowPrivacy: () => void;
  hasAcceptedPrivacy: boolean;
}

export const UploadSection: React.FC<UploadSectionProps> = ({ 
  onSendMessage, 
  isPending, 
  onShowPrivacy,
  hasAcceptedPrivacy 
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<'pdf' | 'image' | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const triggerFileSelect = (type: 'pdf' | 'image') => {
    if (!hasAcceptedPrivacy) {
      onShowPrivacy();
      return;
    }
    setFileType(type);
    if (fileInputRef.current) {
      fileInputRef.current.accept = type === 'pdf' ? '.pdf' : 'image/*';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);

      // Create preview for images
      if (file.type.startsWith('image/')) {
        setFileType('image');
        const reader = new FileReader();
        reader.onload = (event) => {
          setFilePreview(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      } else if (file.name.endsWith('.pdf')) {
        setFileType('pdf');
        setFilePreview(null);
      }
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFileType(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSend = () => {
    if (!inputText.trim() && !selectedFile) return;

    onSendMessage(inputText, selectedFile, fileType);
    setInputText('');
    removeFile();
  };

  return (
    <div className="border-t border-white/10 bg-slate-950/60 backdrop-blur-md p-4 space-y-3 z-10">
      {/* Upload Preview Banner */}
      {selectedFile && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-white/5 max-w-xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center border border-white/5 relative overflow-hidden flex-shrink-0">
              {filePreview ? (
                <img src={filePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : fileType === 'pdf' ? (
                <FileText className="w-5 h-5 text-red-400" />
              ) : (
                <ImageIcon className="w-5 h-5 text-blue-400" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-white truncate max-w-[200px] md:max-w-[300px]">
                {selectedFile.name}
              </p>
              <p className="text-[10px] text-slate-400">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • {fileType === 'pdf' ? 'Report PDF' : 'Symptom Image'}
              </p>
            </div>
          </div>
          <button
            onClick={removeFile}
            className="p-1 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main input controls */}
      <div className="max-w-4xl mx-auto flex items-end gap-3">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Paperclip upload options */}
        <div className="flex items-center gap-1.5 mb-1 flex-shrink-0">
          <button
            type="button"
            title="Upload Lab/Blood Report PDF"
            onClick={() => triggerFileSelect('pdf')}
            disabled={isPending}
            className="w-10 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-300 hover:text-white flex items-center justify-center transition-all disabled:opacity-50"
          >
            <FileText className="w-4 h-4 text-red-400" />
          </button>
          <button
            type="button"
            title="Upload Symptom or Skin Image"
            onClick={() => triggerFileSelect('image')}
            disabled={isPending}
            className="w-10 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-300 hover:text-white flex items-center justify-center transition-all disabled:opacity-50"
          >
            <ImageIcon className="w-4 h-4 text-blue-400" />
          </button>
        </div>

        {/* Input box */}
        <div className="flex-1 relative">
          <textarea
            value={inputText}
            onChange={handleTextChange}
            onKeyDown={handleKeyPress}
            disabled={isPending}
            placeholder={
              selectedFile 
                ? fileType === 'pdf' 
                  ? "Describe what notes or questions you have about this report..."
                  : "Describe the visible symptoms in this image (e.g. duration, location, itching)..."
                : "Describe your symptoms, ask health/medication questions..."
            }
            rows={1}
            className="w-full rounded-2xl glass-input px-4 py-3 text-sm resize-none focus:outline-none focus:border-medical-500/50 pr-12 min-h-[44px] max-h-[120px] scrollbar-thin"
          />
          <button
            onClick={handleSend}
            disabled={isPending || (!inputText.trim() && !selectedFile)}
            className="absolute right-2 bottom-1.5 w-8 h-8 rounded-xl bg-medical-500 hover:bg-medical-600 disabled:opacity-30 text-slate-950 font-bold flex items-center justify-center transition-all active:scale-95 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Pre-upload privacy notice */}
      <div className="max-w-xl mx-auto flex items-center justify-center gap-1.5 text-[10px] text-slate-400 tracking-normal text-center">
        <ShieldAlert className="w-3.5 h-3.5 text-medical-500" />
        <span>Privacy Notice: Files are parsed in-memory and immediately discarded. Never permanently saved.</span>
      </div>
    </div>
  );
};
