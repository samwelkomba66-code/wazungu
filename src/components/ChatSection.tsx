import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Sparkles, AlertCircle, Info, MapPin, GraduationCap, Clock } from "lucide-react";
import { Student, Message } from "../types";
import { motion } from "motion/react";

interface ChatSectionProps {
  students: Student[];
  initialSelectedStudentId: string | null;
  messages: Message[];
  onSendMessage: (studentId: string, content: string) => Promise<void>;
  isSending: boolean;
}

export default function ChatSection({
  students,
  initialSelectedStudentId,
  messages,
  onSendMessage,
  isSending,
}: ChatSectionProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    initialSelectedStudentId || students[0]?.id || ""
  );
  const [typedMessage, setTypedMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending, selectedStudentId]);

  // Keep selected student state in sync if parent changes it
  useEffect(() => {
    if (initialSelectedStudentId) {
      setSelectedStudentId(initialSelectedStudentId);
    }
  }, [initialSelectedStudentId]);

  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  // Filter messages for current student
  const currentChatMessages = messages.filter(
    (m) => m.studentId === selectedStudentId
  );

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!typedMessage.trim() || isSending) return;

    const text = typedMessage;
    setTypedMessage("");
    await onSendMessage(selectedStudentId, text);
  };

  // Quick action Swahili templates for easy teaching
  const quickTemplates = [
    "Habari yako! Karibu tujifunze Kiswahili.",
    "Tunaweza kufanya somo kesho saa ngapi?",
    "Nimefurahi sana kukufahamu! Jina langu ni...",
    "Bei ya TZS " + (selectedStudent?.dau.toLocaleString() || "40,000") + " ni sawa kabisa kwangu.",
    "Leo tutajifunza jinsi ya kuamkia na kujitambulisha.",
    "Kazi nzuri sana! Hongera kwa kujitahidi.",
  ];

  const handleSendQuickTemplate = async (templateText: string) => {
    if (isSending) return;
    await onSendMessage(selectedStudentId, templateText);
  };

  return (
    <div
      id="chat-workspace"
      className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row h-[650px]"
    >
      {/* LEFT: Students Roster List */}
      <div className="w-full md:w-80 border-r border-slate-200 flex flex-col bg-slate-50/50">
        <div className="p-4 border-b border-slate-200 bg-white">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center">
            <MessageSquare className="w-4 h-4 text-blue-600 mr-2" />
            Wanafunzi wako (Chat)
          </h3>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">
            Chagua mwanafunzi kuanza kupiga chati naye.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
          {students.map((student) => {
            const isSelected = student.id === selectedStudentId;
            const studentMessages = messages.filter((m) => m.studentId === student.id);
            const lastMsg = studentMessages[studentMessages.length - 1];

            return (
              <button
                key={student.id}
                id={`chat-roster-item-${student.id}`}
                onClick={() => setSelectedStudentId(student.id)}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-blue-600 text-white shadow-xs"
                    : "hover:bg-slate-100 text-slate-700 bg-white border border-slate-200"
                }`}
              >
                {/* Avatar and Online indicator */}
                <div className="relative shrink-0">
                  <img
                    src={student.picha}
                    alt={student.jina}
                    className="w-11 h-11 rounded-lg object-cover border-2 border-white shadow-xs"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                      student.online ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h4 className={`text-xs font-black truncate ${isSelected ? "text-white" : "text-gray-900"}`}>
                      {student.jina}
                    </h4>
                    <span className={`text-[9px] font-bold ${isSelected ? "text-blue-200" : "text-gray-400"}`}>
                      {student.nchi}
                    </span>
                  </div>
                  <p className={`text-[10px] truncate mt-0.5 ${isSelected ? "text-blue-100" : "text-gray-500"}`}>
                    {lastMsg ? lastMsg.content : `Anza kuongea na ${student.jina}`}
                  </p>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-sm font-bold mt-1 inline-block ${
                    isSelected 
                      ? "bg-blue-500 text-white" 
                      : "bg-gray-100 text-gray-600"
                  }`}>
                    {student.kiwango}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT: Selected Chat Frame */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-white">
        {selectedStudent ? (
          <>
            {/* Chat Frame Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/20 shrink-0">
              <div className="flex items-center space-x-3 min-w-0">
                <img
                  src={selectedStudent.picha}
                  alt={selectedStudent.jina}
                  className="w-10 h-10 rounded-full object-cover border-2 border-blue-50"
                />
                <div className="min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <h3 className="text-sm font-extrabold text-gray-900 truncate">
                      {selectedStudent.jina}
                    </h3>
                    <span className="text-xs text-gray-300">•</span>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-sm">
                      {selectedStudent.kiwango}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2.5 text-[10px] text-gray-500 font-medium mt-0.5">
                    <span className="flex items-center">
                      <MapPin className="w-3 h-3 text-red-500 mr-0.5" />
                      {selectedStudent.nchi}
                    </span>
                    <span>•</span>
                    <span className="flex items-center text-green-700 font-bold">
                      <Clock className="w-3 h-3 mr-0.5" />
                      TZS {selectedStudent.dau.toLocaleString()}/saa
                    </span>
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex bg-blue-50 border border-blue-100 p-2 rounded-xl max-w-xs text-right text-[10px] text-blue-900 font-semibold leading-normal">
                Lengo: {selectedStudent.malengo}
              </div>
            </div>

            {/* Chat History Panel */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50 space-y-4">
              {currentChatMessages.length === 0 ? (
                <div className="text-center py-12 px-4 max-w-sm mx-auto">
                  <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <h4 className="text-sm font-bold text-gray-800">
                    Msalimie {selectedStudent.jina}!
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Yuko tayari kujifunza Swahili. Andika salamu au chagua kiolezo cha haraka kuanza mazungumzo.
                  </p>
                </div>
              ) : (
                currentChatMessages.map((msg) => {
                  const isMe = msg.sender === "mwalimu";
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-xl px-4 py-2.5 text-xs shadow-xs ${
                          isMe
                            ? "bg-blue-600 text-white rounded-br-none"
                            : "bg-white text-slate-800 border border-slate-200 rounded-bl-none"
                        }`}
                      >
                        <p className="leading-relaxed whitespace-pre-line font-medium">
                          {msg.content}
                        </p>
                        <span
                          className={`text-[9px] block text-right mt-1 font-bold ${
                            isMe ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Bot typing state */}
              {isSending && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-xl rounded-bl-none px-4 py-3 text-xs text-slate-500 flex items-center space-x-2 shadow-xs">
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                    <span className="font-semibold italic text-[10px]">{selectedStudent.jina} anajibu...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* QUICK SWALAHI REPLY SHORTCUTS */}
            <div className="px-4 py-2 bg-slate-50 border-t border-b border-slate-100 overflow-x-auto flex space-x-2 shrink-0 scrollbar-none">
              {quickTemplates.map((text, i) => (
                <button
                  key={i}
                  id={`btn-shortcut-${i}`}
                  onClick={() => handleSendQuickTemplate(text)}
                  disabled={isSending}
                  className="bg-white hover:bg-blue-50 text-blue-600 hover:text-blue-800 border border-slate-200 hover:border-blue-300 px-3 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap transition cursor-pointer shrink-0"
                >
                  {text}
                </button>
              ))}
            </div>

            {/* Chat Send Input Box */}
            <form
              onSubmit={handleSend}
              className="p-4 border-t border-slate-200 bg-white flex items-center space-x-2 shrink-0"
            >
              <input
                id="chat-input"
                type="text"
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                placeholder={`Mwandikie ujumbe ${selectedStudent.jina} hapa...`}
                disabled={isSending}
                className="flex-1 border border-slate-200 rounded-lg px-4 py-3 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 bg-white"
              />
              <button
                id="chat-send-btn"
                type="submit"
                disabled={!typedMessage.trim() || isSending}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-3 rounded-lg transition duration-200 cursor-pointer shadow-xs shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-slate-50">
            <MessageSquare className="w-16 h-16 text-slate-300 mb-3" />
            <h4 className="text-sm font-bold text-slate-800">Chagua Mwanafunzi kuanza Chat</h4>
            <p className="text-xs text-slate-400 mt-1">Tafadhali chagua mwanafunzi mmoja kwenye orodha ili uanze kuwasiliana naye.</p>
          </div>
        )}
      </div>
    </div>
  );
}
