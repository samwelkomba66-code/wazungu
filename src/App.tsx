import React, { useState, useEffect } from "react";
import { BookOpen, Users, Calendar as CalendarIcon, MessageSquare, Plus, ArrowRight, Star, Heart, GraduationCap, MapPin, Sparkles, CheckCircle, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import Navbar from "./components/Navbar";
import StudentCard from "./components/StudentCard";
import TeacherProfileSection from "./components/TeacherProfileSection";
import CalendarSection from "./components/CalendarSection";
import ChatSection from "./components/ChatSection";
import ProfileModal from "./components/ProfileModal";
import { Student, Teacher, Lesson, Message } from "./types";

export default function App() {
  // App views
  const [currentSection, setCurrentSection] = useState<string>("home");

  // Database states
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [activeTeacher, setActiveTeacher] = useState<Teacher | null>(null);

  // Chat/Interaction states
  const [selectedStudentForProfile, setSelectedStudentForProfile] = useState<Student | null>(null);
  const [activeChatStudentId, setActiveChatStudentId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Filters for student directory
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<string>("Zote");

  // Load initial data
  useEffect(() => {
    fetchStudents();
    fetchTeachers();
    fetchLessons();
  }, []);

  // Sync active chat messages when active student changes
  useEffect(() => {
    if (activeChatStudentId) {
      fetchChatMessages(activeChatStudentId);
    }
  }, [activeChatStudentId]);

  // Fetch functions
  const fetchStudents = async () => {
    try {
      const res = await fetch("/api/students");
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
        if (data.length > 0 && !activeChatStudentId) {
          setActiveChatStudentId(data[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const fetchTeachers = async () => {
    try {
      const res = await fetch("/api/teachers");
      if (res.ok) {
        const data = await res.json();
        setTeachers(data);
        // Default active teacher to the first one (Mwalimu Neema) if not set
        const savedTeacherId = localStorage.getItem("activeTeacherId");
        const matched = data.find((t: Teacher) => t.id === savedTeacherId);
        if (matched) {
          setActiveTeacher(matched);
        } else if (data.length > 0) {
          setActiveTeacher(data[0]);
          localStorage.setItem("activeTeacherId", data[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching teachers:", err);
    }
  };

  const fetchLessons = async () => {
    try {
      const res = await fetch("/api/lessons");
      if (res.ok) {
        const data = await res.json();
        setLessons(data);
      }
    } catch (err) {
      console.error("Error fetching lessons:", err);
    }
  };

  const fetchChatMessages = async (studentId: string) => {
    try {
      const res = await fetch(`/api/messages/${studentId}`);
      if (res.ok) {
        const data = await res.json();
        setChatMessages(data);
      }
    } catch (err) {
      console.error("Error fetching chat messages:", err);
    }
  };

  // Select Teacher to view as
  const handleSelectTeacher = (teacher: Teacher) => {
    setActiveTeacher(teacher);
    localStorage.setItem("activeTeacherId", teacher.id);
  };

  // Add or edit a teacher profile
  const handleUpdateTeacher = async (teacher: Teacher) => {
    try {
      const res = await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(teacher),
      });
      if (res.ok) {
        await fetchTeachers();
        // Automatically make this the active teacher
        setActiveTeacher(teacher);
        localStorage.setItem("activeTeacherId", teacher.id);
      }
    } catch (err) {
      console.error("Error updating teacher profile:", err);
    }
  };

  // Create a booked lesson
  const handleAddLesson = async (lesson: Omit<Lesson, "id">) => {
    try {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lesson),
      });
      if (res.ok) {
        await fetchLessons();
      }
    } catch (err) {
      console.error("Error booking lesson:", err);
    }
  };

  // Change status of lesson (confirmed / cancelled)
  const handleUpdateLessonStatus = async (lessonId: string, status: Lesson["status"]) => {
    try {
      const res = await fetch(`/api/lessons/${lessonId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await fetchLessons();
      }
    } catch (err) {
      console.error("Error updating lesson status:", err);
    }
  };

  // Delete lesson completely
  const handleDeleteLesson = async (lessonId: string) => {
    try {
      const res = await fetch(`/api/lessons/${lessonId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchLessons();
      }
    } catch (err) {
      console.error("Error deleting lesson:", err);
    }
  };

  // Handle Send Message to student and auto response
  const handleSendMessage = async (studentId: string, content: string) => {
    setIsSendingMessage(true);
    // Add temporary message on client side for immediate feedback
    const tempMsg: Message = {
      id: "temp_" + Date.now(),
      studentId,
      sender: "mwalimu",
      content,
      timestamp: new Date().toISOString(),
    };
    setChatMessages((prev) => [...prev, tempMsg]);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          content,
          sender: "mwalimu",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Replace chat messages with actual db record once synced
        await fetchChatMessages(studentId);
      }
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Shortcut triggers
  const triggerChatWithStudent = (studentId: string) => {
    setActiveChatStudentId(studentId);
    setCurrentSection("chat");
  };

  const triggerBookWithStudent = (student: Student) => {
    // Open calendar, and prefill state
    setCurrentSection("calendar");
    // Wait a brief tick to let component mount
    setTimeout(() => {
      const select = document.getElementById("lesson-form-student") as HTMLSelectElement;
      if (select) {
        select.value = student.id;
        // Dispatch change event to trigger calendar state update
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }, 150);
  };

  // Filter students based on name/country and level select
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.jina.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.nchi.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesLevel =
      selectedLevelFilter === "Zote" || student.kiwango === selectedLevelFilter;

    return matchesSearch && matchesLevel;
  });

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col font-sans antialiased text-slate-800">
      {/* Navbar Component */}
      <Navbar
        currentSection={currentSection}
        setCurrentSection={setCurrentSection}
        activeTeacher={activeTeacher}
        onOpenProfile={() => {
          setCurrentSection("teachers");
          // Scroll to the bottom teacher registration area
          setTimeout(() => {
            document.getElementById("btn-toggle-add-teacher")?.scrollIntoView({ behavior: "smooth" });
          }, 300);
        }}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {/* VIEW: HOME (MWANZO) */}
          {currentSection === "home" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              key="home"
              className="space-y-12"
            >
              {/* HERO SECTION */}
              <div className="relative rounded-2xl overflow-hidden bg-[#0F172A] text-white p-8 sm:p-12 shadow-md border border-slate-800">
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />
                </div>
                
                <div className="relative max-w-3xl z-10 space-y-6">
                  <span className="inline-flex items-center space-x-1.5 bg-blue-600/20 text-blue-400 border border-blue-500/30 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    <span>Jukwaa nambari moja Tanzania</span>
                  </span>
                  
                  <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
                    Unganishwa na Wanafunzi wa Kimataifa
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl font-medium">
                    Fundisha Kiswahili kwa wageni kutoka kote duniani, dhibiti masomo yako kwa urahisi, badilishana tamaduni, na jipatie kipato kuanzia <span className="text-blue-400 font-bold">TZS 30,000 hadi 50,000</span> kwa kila saa!
                  </p>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      id="btn-hero-students"
                      onClick={() => setCurrentSection("students")}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-xs transition duration-200 flex items-center space-x-2 shadow-sm cursor-pointer"
                    >
                      <span>Angalia Wanafunzi</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      id="btn-hero-chat"
                      onClick={() => setCurrentSection("chat")}
                      className="bg-slate-800 hover:bg-slate-750 border border-slate-700 text-white font-bold px-6 py-3 rounded-xl text-xs transition flex items-center space-x-2 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Anza Chat ya Live</span>
                    </button>
                  </div>
                </div>

                {/* Swahili Flag ribbon decor */}
                <div className="absolute bottom-0 right-0 left-0 h-1.5 bg-gradient-to-r from-green-500 via-yellow-400 via-black to-blue-500" />
              </div>

              {/* STATS OVERVIEW */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {[
                  { value: "8", label: "Wazungu Mtandaoni", detail: "Kutoka USA, Italia, Ujerumani, UK, nk." },
                  { value: teachers.length.toString(), label: "Walimu Wasajiliwa", detail: "Wataalamu wa sarufi na lugha" },
                  { value: lessons.length.toString(), label: "Masomo Yaliyoratibiwa", detail: "Kwenye kalenda yako mwezi huu" },
                  { value: "100%", label: "Uthibitisho wa Malipo", detail: "Kipato kinalindwa salama" },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-left">
                    <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">{stat.label}</span>
                    <span className="text-2xl sm:text-3xl font-bold mt-1 text-slate-900 block">{stat.value}</span>
                    <span className="text-[10px] text-slate-400 mt-1 block font-medium leading-relaxed">{stat.detail}</span>
                  </div>
                ))}
              </div>

              {/* SECTION 1: NEW STUDENTS LIST */}
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight flex items-center">
                      <Users className="w-5 h-5 text-blue-600 mr-2 shrink-0" />
                      Wanafunzi Wapya (Wazungu)
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Orodha ya wanafunzi wa kimataifa waliotuma maombi ya walimu hivi karibuni.
                    </p>
                  </div>
                  
                  <button
                    id="btn-view-all-students"
                    onClick={() => setCurrentSection("students")}
                    className="text-xs text-blue-600 hover:text-blue-800 font-extrabold flex items-center hover:underline"
                  >
                    <span>Angalia wote</span>
                    <ChevronRight className="w-4 h-4 ml-0.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {students.slice(0, 4).map((student) => (
                    <StudentCard
                      key={student.id}
                      student={student}
                      onChat={triggerChatWithStudent}
                      onBook={triggerBookWithStudent}
                      onViewProfile={(s) => setSelectedStudentForProfile(s)}
                    />
                  ))}
                </div>
              </div>

              {/* QUICK CHAT CARD SHORTCUT */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-200/40 p-6 rounded-2xl border border-slate-200">
                <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 flex items-center">
                      <CalendarIcon className="w-5 h-5 text-blue-600 mr-2" />
                      Ratiba na Kalenda yako
                    </h4>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed font-medium">
                      Dhibiti saa zako za masomo, thibitisha ombi kutoka kwa wageni, na uone makadirio ya malipo ya kila wiki katika sehemu moja rahisi.
                    </p>
                  </div>
                  <button
                    id="btn-goto-calendar"
                    onClick={() => setCurrentSection("calendar")}
                    className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-lg text-xs transition duration-200 w-full sm:w-auto self-start shadow-xs flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Fungua Kalenda</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="bg-[#0F172A] text-white p-6 sm:p-8 rounded-xl border border-slate-800 flex flex-col justify-between shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-3 opacity-10">
                    <MessageSquare className="w-32 h-32 text-blue-400" />
                  </div>
                  <div className="relative z-10">
                    <h4 className="text-base font-bold flex items-center">
                      <MessageSquare className="w-5 h-5 text-blue-400 mr-2" />
                      Chat na Wanafunzi (Mzungu Chat)
                    </h4>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed font-medium">
                      Usinunue paka kwenye gunia! Ongea na mwanafunzi wako kabla ya kuanza somo kwa kutumia mfumo wetu wa Live Chat ili kuelewa malengo yake na kujadili bei ya mkataba.
                    </p>
                  </div>
                  <button
                    id="btn-goto-chat"
                    onClick={() => setCurrentSection("chat")}
                    className="relative z-10 mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-lg text-xs transition duration-200 w-full sm:w-auto self-start shadow-sm flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Fungua Chat ya Live</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* SECTION 2: TEACHERS DISPLAY */}
              <TeacherProfileSection
                teachers={teachers}
                activeTeacher={activeTeacher}
                onSelectTeacher={handleSelectTeacher}
                onUpdateTeacher={handleUpdateTeacher}
              />
            </motion.div>
          )}

          {/* VIEW: STUDENTS DIRECTORY (WANAFUNZI) */}
          {currentSection === "students" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              key="students"
              className="space-y-8"
            >
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Orodha kamili ya Wanafunzi</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Hapa kuna orodha nzima ya wageni (Wazungu) wanaotafuta walimu wa kufundisha Kiswahili.
                </p>
              </div>

              {/* Search & Filters */}
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center gap-4">
                <input
                  id="students-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tafuta kwa jina la mwanafunzi au nchi (e.g. John, Italy)..."
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />

                <div className="flex items-center space-x-2 scrollbar-none overflow-x-auto">
                  <span className="text-xs font-bold text-gray-500 whitespace-nowrap shrink-0">Ngazi ya Masomo:</span>
                  {["Zote", "Anayeanza", "Kati", "Mtaalamu"].map((level) => (
                    <button
                      key={level}
                      id={`level-filter-${level}`}
                      onClick={() => setSelectedLevelFilter(level)}
                      className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition whitespace-nowrap cursor-pointer shrink-0 ${
                        selectedLevelFilter === level
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Students grid */}
              {filteredStudents.length === 0 ? (
                <div className="text-center py-16 bg-white border border-gray-100 rounded-2xl shadow-xs">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-bold text-sm">Hakuna mwanafunzi aliyepatikana!</p>
                  <p className="text-gray-400 text-xs mt-1">Jaribu kutumia neno lingine au badilisha kichujio cha ngazi.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredStudents.map((student) => (
                    <StudentCard
                      key={student.id}
                      student={student}
                      onChat={triggerChatWithStudent}
                      onBook={triggerBookWithStudent}
                      onViewProfile={(s) => setSelectedStudentForProfile(s)}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* VIEW: TEACHERS MAIN VIEW (WALIMU) */}
          {currentSection === "teachers" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              key="teachers"
            >
              <TeacherProfileSection
                teachers={teachers}
                activeTeacher={activeTeacher}
                onSelectTeacher={handleSelectTeacher}
                onUpdateTeacher={handleUpdateTeacher}
              />
            </motion.div>
          )}

          {/* VIEW: CALENDAR SCHEDULER (RATIBA YA MASOMO) */}
          {currentSection === "calendar" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              key="calendar"
              className="space-y-6"
            >
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Kalenda na Ratiba yako</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Hariri masomo uliyopangiwa, thibitisha au ghairi uhifadhi wa wateja wako katika sehemu moja.
                </p>
              </div>

              <CalendarSection
                lessons={lessons}
                students={students}
                activeTeacher={activeTeacher}
                onAddLesson={handleAddLesson}
                onUpdateStatus={handleUpdateLessonStatus}
                onDeleteLesson={handleDeleteLesson}
              />
            </motion.div>
          )}

          {/* VIEW: LIVE CHAT SIMULATOR (CHAT) */}
          {currentSection === "chat" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              key="chat"
              className="space-y-6"
            >
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Live Chat na Wanafunzi (Wazungu)</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Ukurasa huu unakuwezesha kuongea nao moja kwa moja na kufanya mazungumzo ya utangulizi. Wanafunzi wanajibu kwa msaada wa Gemini AI!
                </p>
              </div>

              <ChatSection
                students={students}
                initialSelectedStudentId={activeChatStudentId}
                messages={chatMessages}
                onSendMessage={handleSendMessage}
                isSending={isSendingMessage}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex justify-center items-center space-x-2">
            <div className="bg-yellow-500 text-slate-900 p-1 rounded font-black text-xs tracking-tighter">TZ</div>
            <span className="text-white font-extrabold text-sm tracking-wider uppercase">Wazungu App</span>
          </div>
          <p className="text-xs max-w-md mx-auto leading-relaxed">
            Programu nambari moja ya kuwaunganisha Walimu wazalendo wa Tanzania na Wanafunzi kutoka mataifa mbalimbali wanaotaka kujifunza Kiswahili.
          </p>
          <div className="pt-4 border-t border-slate-800 text-[10px] text-slate-500">
            &copy; {new Date().getFullYear()} Wazungu App - Tanzania. Kazi imekamilika kwa ajili yako ya kuunganisha watu na kukuza Kiswahili duniani.
          </div>
        </div>
      </footer>

      {/* MODAL: STUDENT PROFILE DETAILED POPUP */}
      <AnimatePresence>
        {selectedStudentForProfile && (
          <ProfileModal
            student={selectedStudentForProfile}
            onClose={() => setSelectedStudentForProfile(null)}
            onChat={(studentId) => triggerChatWithStudent(studentId)}
            onBook={(s) => triggerBookWithStudent(s)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
