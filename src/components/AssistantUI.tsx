import { useState, useEffect, useRef } from "react";
import {
  Settings as SettingsIcon,
  Mic,
  MicOff,
  Volume2,
  Globe,
  Phone,
  MessageSquare,
  AlertCircle,
  Send,
  Smartphone,
  History,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AssistantSettings, Message } from "../types";

interface AssistantUIProps {
  settings: AssistantSettings;
  onOpenSettings: () => void;
  onOpenHistory?: () => void;
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  messages: Message[];
  onToggleListen: () => void;
  onStopSpeaking: () => void;
  onSendText?: (text: string) => void;
  onOpenAssistantSetup?: () => void;
}

export function AssistantUI({
  settings,
  onOpenSettings,
  onOpenHistory,
  isListening,
  isProcessing,
  isSpeaking,
  messages,
  onToggleListen,
  onStopSpeaking,
  onSendText,
  onOpenAssistantSetup,
}: AssistantUIProps) {
  const currentMsgRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isProcessing]);

  return (
    <div
      className="flex flex-col h-full w-full bg-slate-900 text-slate-50 font-sans relative"
      role="main"
      aria-label="Aura Assistant"
    >
      {/* Header */}
      <header className="flex justify-between items-center p-4 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="w-4 h-4 rounded-full bg-blue-400 animate-pulse" />
          </div>
          <h1 className="text-xl font-medium tracking-wide">Aura Assistant</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSendText?.("What is the latest news?")}
            className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Quick Search"
            aria-label="Search Latest News"
          >
            <Globe size={20} />
          </button>
          <button
            onClick={onOpenHistory}
            className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Chat History"
            aria-label="Open Chat History"
          >
            <History size={20} />
          </button>
          <button
            onClick={onOpenAssistantSetup}
            className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors focus:ring-4 focus:ring-blue-500 outline-none"
            title="Setup as System Assistant"
            aria-label="Setup as System Assistant"
          >
            <Smartphone size={20} />
          </button>
          <button
            onClick={onOpenSettings}
            className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors focus:ring-4 focus:ring-blue-500 outline-none"
            aria-label="Open Settings"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 pb-32 overscroll-contain touch-pan-y"
        aria-live="polite"
        role="log"
      >
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={msg.id}
              className={`max-w-[85%] p-4 rounded-2xl text-lg shadow-sm ${
                msg.role === "user"
                  ? "bg-blue-600 self-end rounded-tr-sm text-white"
                  : "bg-slate-800 self-start rounded-tl-sm border border-slate-700 text-slate-50"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="flex items-center gap-2 mb-2 text-blue-300 text-sm font-medium uppercase tracking-wider">
                  <Volume2 size={16} aria-hidden="true" />
                  <span>Assistant</span>
                </div>
              )}
              <p className="whitespace-pre-wrap leading-relaxed">
                {msg.content}
              </p>
            </motion.div>
          ))}
          {isProcessing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-slate-800 self-start rounded-2xl rounded-tl-sm p-4 border border-slate-700"
              aria-label="Assistant is thinking"
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full bg-blue-400 animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <div
                  className="w-2 h-2 rounded-full bg-blue-400 animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <div
                  className="w-2 h-2 rounded-full bg-blue-400 animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer / Controls */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-950 via-slate-900 to-transparent flex flex-col items-center justify-end z-10 pt-20">
        <div className="mb-4 text-center">
          {isListening ? (
            <p
              className="text-blue-400 font-medium animate-pulse"
              aria-live="assertive"
            >
              Listening...
            </p>
          ) : isSpeaking ? (
            <p className="text-emerald-400 font-medium" aria-live="polite">
              Speaking... (Tap mic to interrupt)
            </p>
          ) : (
            <p className="text-slate-400" aria-live="polite">
              Tap the microphone or say "{settings.wakeWord}"
            </p>
          )}
        </div>

        <div className="flex w-full max-w-4xl items-center gap-4 px-4 pb-4">
          {/* Text Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const text = (e.target as any).message.value.trim();
              if (text) {
                onSendText?.(text);
                (e.target as any).reset();
              }
            }}
            className="flex-1 flex items-center gap-2"
          >
            <input
              name="message"
              type="text"
              placeholder="Type a message..."
              disabled={isListening || isProcessing}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-full px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 transition-all min-w-0"
              aria-label="Text Command Input"
            />
            <button
              type="submit"
              disabled={isListening || isProcessing}
              className="w-14 h-14 shrink-0 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center transition-colors disabled:opacity-50 outline-none focus:ring-4 focus:ring-blue-500/50"
              aria-label="Send Text Command"
            >
              <Send size={24} className="text-white ml-[-2px]" />
            </button>
          </form>

          {/* Voice Button */}
          <button
            onClick={isSpeaking ? onStopSpeaking : onToggleListen}
            className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all focus:ring-4 focus:ring-blue-500/50 outline-none shrink-0
               ${
                 isListening
                   ? "bg-red-500 hover:bg-red-600 shadow-red-500/50 scale-110"
                   : isSpeaking
                     ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/50"
                     : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/50"
               }`}
            aria-label={
              isListening
                ? "Stop Listening"
                : isSpeaking
                  ? "Stop Speaking"
                  : "Start Voice Assistant"
            }
          >
            {isListening ? (
              <div className="relative flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0.2, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute inset-0 bg-white rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                >
                  <Mic size={32} className="text-white relative z-10" />
                </motion.div>
              </div>
            ) : isSpeaking ? (
              <Volume2 size={32} className="text-white animate-pulse" />
            ) : (
              <Mic size={32} className="text-white" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
