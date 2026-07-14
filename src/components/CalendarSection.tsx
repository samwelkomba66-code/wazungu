import React, { useState } from "react";
import { Calendar as CalendarIcon, Clock, DollarSign, CheckCircle2, XCircle, Trash2, PlusCircle, AlertCircle, Sparkles } from "lucide-react";
import { Lesson, Student, Teacher } from "../types";
import { motion } from "motion/react";

interface CalendarSectionProps {
  lessons: Lesson[];
  students: Student[];
  activeTeacher: Teacher | null;
  onAddLesson: (lesson: Omit<Lesson, "id">) => Promise<void>;
  onUpdateStatus: (lessonId: string, status: Lesson["status"]) => Promise<void>;
  onDeleteLesson: (lessonId: string) => Promise<void>;
}

export default function CalendarSection({
  lessons,
  students,
  activeTeacher,
  onAddLesson,
  onUpdateStatus,
  onDeleteLesson,
}: CalendarSectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [tarehe, setTarehe] = useState("");
  const [muda, setMuda] = useState("");
  const [maelezo, setMaelezo] = useState("");
  const [error, setError] = useState("");

  // Filter lessons for the active teacher if set
  const filteredLessons = activeTeacher
    ? lessons.filter((l) => l.teacherId === activeTeacher.id)
    : lessons;

  // Calculate statistics
  const totalHours = filteredLessons.length;
  const confirmedEarnings = filteredLessons
    .filter((l) => l.status === "Imethibitishwa")
    .reduce((sum, l) => sum + l.dau, 0);

  const pendingEarnings = filteredLessons
    .filter((l) => l.status === "Inasubiri")
    .reduce((sum, l) => sum + l.dau, 0);

  const handleStudentChange = (id: string) => {
    setStudentId(id);
  };

  const handleAddLessonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!studentId || !tarehe || !muda) {
      setError("Tafadhali jaza mwanafunzi, tarehe na muda wa kuanza.");
      return;
    }

    const selectedStudent = students.find((s) => s.id === studentId);
    if (!selectedStudent) return;

    const teacherName = activeTeacher ? activeTeacher.jina : "Mwalimu Neema";
    const teacherId = activeTeacher ? activeTeacher.id : "neema";

    const newLesson: Omit<Lesson, "id"> = {
      studentId,
      studentName: selectedStudent.jina,
      teacherId,
      teacherName,
      tarehe,
      muda,
      dau: selectedStudent.dau,
      maelezo,
      status: "Inasubiri",
    };

    await onAddLesson(newLesson);

    // Reset Form
    setStudentId("");
    setTarehe("");
    setMuda("");
    setMaelezo("");
    setShowAddForm(false);
  };

  return (
    <div id="calendar-section" className="space-y-8">
      {/* Earnings and Summary Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-slate-50 text-blue-600 rounded-lg border border-slate-200">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Idadi ya Masomo</p>
            <h4 className="text-2xl font-bold text-slate-900 mt-0.5">{totalHours}</h4>
            <p className="text-[10px] text-slate-400 font-medium">Katika ratiba yako sasa</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-slate-50 text-emerald-600 rounded-lg border border-slate-200">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Kipato Kilichothibitishwa</p>
            <h4 className="text-2xl font-bold text-emerald-600 mt-0.5">TZS {confirmedEarnings.toLocaleString()}</h4>
            <p className="text-[10px] text-emerald-600 font-medium flex items-center">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Imeshathibitishwa
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-slate-50 text-amber-600 rounded-lg border border-slate-200">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Kipato Kinachosubiri</p>
            <h4 className="text-2xl font-bold text-amber-600 mt-0.5">TZS {pendingEarnings.toLocaleString()}</h4>
            <p className="text-[10px] text-amber-500 font-medium">Inasubiri thibitisho lako</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Calendar List vs Add Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Scheduled list (col-span-2) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center">
                <CalendarIcon className="w-5 h-5 text-blue-600 mr-2 shrink-0" />
                Orodha ya Ratiba za Masomo
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeTeacher ? `Masomo ya ${activeTeacher.jina}` : "Masomo yote yaliyopangwa"}
              </p>
            </div>
            
            <button
              id="btn-trigger-add-lesson"
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg text-xs transition duration-200 flex items-center space-x-1.5 shadow-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ratibu Somo Jipya</span>
            </button>
          </div>

          {filteredLessons.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
              <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-semibold text-sm">Huna somo lililoratibiwa kwa sasa.</p>
              <p className="text-slate-400 text-xs mt-1">Bonyeza 'Ratibu Somo Jipya' kuanza sasa au piga chati na mwanafunzi.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLessons.map((lesson) => {
                const isConfirmed = lesson.status === "Imethibitishwa";
                const isCancelled = lesson.status === "Imeghairiwa";
                const isPending = lesson.status === "Inasubiri";

                return (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={lesson.id}
                    id={`lesson-item-${lesson.id}`}
                    className={`p-5 rounded-xl border transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                      isConfirmed
                        ? "bg-emerald-50/20 border-emerald-100 hover:border-emerald-300"
                        : isCancelled
                        ? "bg-rose-50/20 border-rose-100 opacity-70"
                        : "bg-amber-50/20 border-amber-100 hover:border-amber-300"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-sm sm:text-base">
                          {lesson.studentName}
                        </span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                          {lesson.teacherName}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-600 pt-1 font-medium">
                        <span className="flex items-center">
                          <CalendarIcon className="w-3.5 h-3.5 text-slate-400 mr-1" />
                          {lesson.tarehe}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-3.5 h-3.5 text-slate-400 mr-1" />
                          {lesson.muda}
                        </span>
                        <span className="flex items-center text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                          TZS {lesson.dau.toLocaleString()} / saa
                        </span>
                      </div>

                      {lesson.maelezo && (
                        <p className="text-xs text-slate-500 italic mt-1.5 leading-relaxed bg-slate-50/50 p-2 rounded-lg border border-slate-100">
                          Maelezo: {lesson.maelezo}
                        </p>
                      )}
                    </div>

                    {/* Status & Action controls */}
                    <div className="flex flex-row sm:flex-col items-end gap-2 w-full sm:w-auto border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0 shrink-0">
                      <div className="mr-auto sm:mr-0">
                        {isConfirmed && (
                          <span className="inline-flex items-center space-x-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>LITHIBITISHWA</span>
                          </span>
                        )}
                        {isPending && (
                          <span className="inline-flex items-center space-x-1 text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase">
                            <Clock className="w-3 h-3" />
                            <span>INASUBIRI</span>
                          </span>
                        )}
                        {isCancelled && (
                          <span className="inline-flex items-center space-x-1 text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase">
                            <XCircle className="w-3 h-3" />
                            <span>LIMEGHAIRIWA</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-1.5">
                        {isPending && (
                          <button
                            id={`btn-confirm-lesson-${lesson.id}`}
                            onClick={() => onUpdateStatus(lesson.id, "Imethibitishwa")}
                            title="Thibitisha Somo"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white p-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        
                        {!isCancelled && (
                          <button
                            id={`btn-cancel-lesson-${lesson.id}`}
                            onClick={() => onUpdateStatus(lesson.id, "Imeghairiwa")}
                            title="Ghairi Somo"
                            className="bg-amber-600 hover:bg-amber-700 text-white p-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          id={`btn-delete-lesson-${lesson.id}`}
                          onClick={() => onDeleteLesson(lesson.id)}
                          title="Futa Somo"
                          className="bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-700 p-1.5 rounded-lg border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar Schedule Form */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <h3 className="text-base font-bold text-slate-900 mb-2 tracking-tight flex items-center">
            <Clock className="w-5 h-5 text-blue-600 mr-2 shrink-0" />
            Panga Somo Jipya
          </h3>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed font-medium">
            Panga tarehe na muda wa kuanza somo na mwanafunzi. Dau litahesabiwa moja kwa moja kutokana na bajeti yake.
          </p>

          <form onSubmit={handleAddLessonSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs font-bold flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Chagua Mwanafunzi
              </label>
              <select
                id="lesson-form-student"
                value={studentId}
                onChange={(e) => handleStudentChange(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">-- Chagua Mwanafunzi --</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.jina} (Kutoka {student.nchi} - TZS {student.dau.toLocaleString()}/saa)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Tarehe ya Somo
              </label>
              <input
                id="lesson-form-date"
                type="date"
                required
                value={tarehe}
                onChange={(e) => setTarehe(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Muda wa Kuanza
              </label>
              <input
                id="lesson-form-time"
                type="time"
                required
                value={muda}
                onChange={(e) => setMuda(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Maelezo / Mada ya Somo
              </label>
              <textarea
                id="lesson-form-notes"
                value={maelezo}
                onChange={(e) => setMaelezo(e.target.value)}
                placeholder="e.g. Masomo ya salamu, kujadili ngeli ya KI-VI, mazungumzo ya sokoni..."
                rows={3}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {studentId && (
              <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg flex items-start space-x-2">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div className="text-[11px] text-blue-900 leading-relaxed font-semibold">
                  Mwanafunzi huyu analipa <span className="font-extrabold text-blue-700">TZS {(students.find(s => s.id === studentId)?.dau || 0).toLocaleString()}</span> kwa saa. Baada ya somo kukamilika, utapokea kiasi hiki.
                </div>
              </div>
            )}

            <button
              id="btn-lesson-submit"
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg text-xs transition duration-200 shadow-xs mt-2 cursor-pointer"
            >
              Hifadhi na Tuma Ombi
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
