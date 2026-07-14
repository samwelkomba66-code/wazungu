import { MapPin, GraduationCap, MessageCircle, Calendar, Info } from "lucide-react";
import { Student } from "../types";
import { motion } from "motion/react";

interface StudentCardProps {
  key?: string;
  student: Student;
  onChat: (studentId: string) => void;
  onBook: (student: Student) => void;
  onViewProfile: (student: Student) => void;
}

export default function StudentCard({
  student,
  onChat,
  onBook,
  onViewProfile,
}: StudentCardProps) {
  // Level badge styling
  const levelColors = {
    Anayeanza: "bg-amber-100 text-amber-800 border border-amber-200",
    Kati: "bg-blue-100 text-blue-800 border border-blue-200",
    Mtaalamu: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      id={`student-card-${student.id}`}
      className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden flex flex-col h-full transition-all duration-300 hover:shadow-md"
    >
      {/* Student Photo Header */}
      <div className="relative h-44 w-full bg-slate-100">
        <img
          src={student.picha}
          alt={student.jina}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-transparent to-transparent" />
        
        {/* Status indicator */}
        <div className="absolute top-3 right-3 flex items-center space-x-1.5 bg-slate-900/70 backdrop-blur-xs text-white text-[10px] px-2.5 py-1 rounded-full font-bold">
          <span className={`w-2 h-2 rounded-full ${student.online ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
          <span>{student.online ? "Yuko Mtandaoni" : "Offline kwa sasa"}</span>
        </div>

        {/* Name on card footer overlay */}
        <div className="absolute bottom-3 left-4 text-white">
          <h4 className="text-base font-bold tracking-tight">{student.jina}</h4>
          <p className="text-[11px] text-slate-300 flex items-center mt-0.5 font-medium">
            <MapPin className="w-3 mr-1 text-blue-400" />
            Kutoka: {student.nchi}
          </p>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Level Badge */}
          <div className="flex items-center justify-between mb-3">
            <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold tracking-wide flex items-center ${levelColors[student.kiwango]}`}>
              <GraduationCap className="w-3 h-3 mr-1" />
              {student.kiwango}
            </span>
            <button
              id={`btn-profile-${student.id}`}
              onClick={() => onViewProfile(student)}
              className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center hover:underline"
            >
              <Info className="w-3.5 h-3.5 mr-1" />
              Wasifu
            </button>
          </div>

          {/* About preview */}
          <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed italic">
            "{student.wasifu}"
          </p>
        </div>

        <div>
          {/* Hourly rate section */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between mb-4">
            <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">Dau analolipa</span>
            <div className="text-right">
              <span className="text-base font-bold text-blue-700">
                TZS {student.dau.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500"> /saa</span>
            </div>
          </div>

          {/* Interactive Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              id={`btn-chat-${student.id}`}
              onClick={() => onChat(student.id)}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 bg-slate-900 text-white hover:bg-slate-800 font-semibold rounded-lg text-xs transition duration-200 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Chati</span>
            </button>
            <button
              id={`btn-book-${student.id}`}
              onClick={() => onBook(student)}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 bg-blue-600 text-white hover:bg-blue-700 font-semibold rounded-lg text-xs transition duration-200 shadow-xs cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Ratibu</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
