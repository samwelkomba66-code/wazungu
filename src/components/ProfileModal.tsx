import { X, MapPin, GraduationCap, Clock, CheckCircle, Target, User } from "lucide-react";
import { Student } from "../types";
import { motion } from "motion/react";

interface ProfileModalProps {
  student: Student | null;
  onClose: () => void;
  onChat: (studentId: string) => void;
  onBook: (student: Student) => void;
}

export default function ProfileModal({
  student,
  onClose,
  onChat,
  onBook,
}: ProfileModalProps) {
  if (!student) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-xl overflow-hidden shadow-xl max-w-lg w-full border border-slate-200 flex flex-col relative"
      >
        {/* Header Close button */}
        <button
          id="btn-close-modal"
          onClick={onClose}
          className="absolute top-4 right-4 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full transition-colors z-10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Hero Banner with Avatar */}
        <div className="relative h-48 bg-[#0F172A] flex items-end p-6 border-b border-slate-800">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-repeat bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
          </div>
          
          <div className="relative flex items-center space-x-4 z-10">
            <img
              src={student.picha}
              alt={student.jina}
              className="w-20 h-20 rounded-lg object-cover border-4 border-slate-800 shadow-md"
            />
            <div className="text-white">
              <span className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">
                {student.kiwango}
              </span>
              <h3 className="text-xl font-bold mt-1.5 tracking-tight">{student.jina}</h3>
              <p className="text-xs text-slate-300 flex items-center mt-0.5">
                <MapPin className="w-3.5 h-3.5 mr-1 text-blue-400" />
                Kutoka: {student.nchi}
              </p>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Statistics summary row */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="text-center border-r border-slate-200">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Gharama kwa saa</span>
              <span className="text-lg font-bold text-slate-950 mt-0.5 block">
                TZS {student.dau.toLocaleString()}
              </span>
            </div>
            <div className="text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Hali ya sasa</span>
              <span className={`text-xs font-bold mt-1.5 inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full ${
                student.online 
                  ? "bg-emerald-50 text-emerald-800" 
                  : "bg-slate-100 text-slate-700"
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${student.online ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
                {student.online ? "Online sasa" : "Offline kwa sasa"}
              </span>
            </div>
          </div>

          {/* About / Wasifu */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center">
              <User className="w-4 h-4 mr-1.5 text-blue-600" />
              Kuhusu Mwanafunzi (Wasifu)
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium bg-slate-50/50 p-4 rounded-lg border border-slate-100 italic">
              "{student.wasifu}"
            </p>
          </div>

          {/* Goals / Malengo */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center">
              <Target className="w-4 h-4 mr-1.5 text-blue-600" />
              Malengo ya Kujifunza Kiswahili
            </h4>
            <div className="bg-blue-50/20 p-4 rounded-lg border border-blue-100 space-y-2">
              <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                {student.malengo}
              </p>
            </div>
          </div>

          {/* Quick Checklist rules for Swahili tutoring safety */}
          <div className="text-[10px] text-slate-400 italic bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-start space-x-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>Kazi imekamilika! Unaweza kuongea na mwanafunzi huyu kwanza, na kisha kufanya ombi la masomo kupitia kalenda ya masomo.</span>
          </div>

          {/* Action Footer */}
          <div className="flex space-x-3 pt-4 border-t border-slate-200">
            <button
              id="modal-btn-chat"
              onClick={() => {
                onChat(student.id);
                onClose();
              }}
              className="flex-1 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold py-3 rounded-lg text-xs transition duration-200 flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <span>Fungua Chat</span>
            </button>
            <button
              id="modal-btn-book"
              onClick={() => {
                onBook(student);
                onClose();
              }}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg text-xs transition duration-200 flex items-center justify-center space-x-1.5 shadow-xs cursor-pointer"
            >
              <span>Ratibu Somo</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
