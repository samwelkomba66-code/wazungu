import React, { useState } from "react";
import { Star, DollarSign, Award, Briefcase, PlusCircle, Check, UserCheck, Edit3 } from "lucide-react";
import { Teacher } from "../types";
import { motion } from "motion/react";

interface TeacherProfileSectionProps {
  teachers: Teacher[];
  activeTeacher: Teacher | null;
  onSelectTeacher: (teacher: Teacher) => void;
  onUpdateTeacher: (teacher: Teacher) => Promise<void>;
}

export default function TeacherProfileSection({
  teachers,
  activeTeacher,
  onSelectTeacher,
  onUpdateTeacher,
}: TeacherProfileSectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Partial<Teacher> | null>(null);

  const [jina, setJina] = useState("");
  const [uzoefu, setUzoefu] = useState("Miaka 2 ya Uzoefu");
  const [sifa, setSifa] = useState("Sarufi na Mazungumzo ya Msingi");
  const [bei, setBei] = useState(25000);
  const [picha, setPicha] = useState("https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jina) return;

    const teacherData: Teacher = {
      id: editingTeacher?.id || "custom_" + Date.now(),
      jina: jina.startsWith("Mwalimu ") ? jina : `Mwalimu ${jina}`,
      uzoefu,
      sifa,
      rating: editingTeacher?.rating || 5.0,
      bei: Number(bei),
      picha: picha || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
    };

    await onUpdateTeacher(teacherData);
    setEditingTeacher(null);
    setShowAddForm(false);
    
    // reset form fields
    setJina("");
    setUzoefu("Miaka 2 ya Uzoefu");
    setSifa("Sarufi na Mazungumzo ya Msingi");
    setBei(25000);
  };

  const handleEditClick = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setJina(teacher.jina.replace("Mwalimu ", ""));
    setUzoefu(teacher.uzoefu);
    setSifa(teacher.sifa);
    setBei(teacher.bei);
    setPicha(teacher.picha);
    setShowAddForm(true);
  };

  return (
    <section id="teachers-section" className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="bg-blue-50 text-blue-600 text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest border border-blue-200">
            Walimu Bora wa Tanzania
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-3 tracking-tight">
            Walimu Wetu Bora (Tanzania)
          </h2>
          <p className="text-slate-500 mt-2 text-xs sm:text-sm leading-relaxed font-medium">
            Chagua mwalimu unayetaka kuingia kama yeye ili upokee maombi ya masomo, upige chati na kupanga ratiba na wanafunzi wa kimataifa.
          </p>
        </div>

        {/* Teachers grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {teachers.map((teacher) => {
            const isMe = activeTeacher?.id === teacher.id;
            return (
              <motion.div
                whileHover={{ scale: 1.01 }}
                key={teacher.id}
                id={`teacher-card-${teacher.id}`}
                className={`bg-white rounded-xl shadow-xs overflow-hidden border p-6 transition-all relative flex flex-col justify-between ${
                  isMe
                    ? "border-emerald-500 ring-4 ring-emerald-100/60"
                    : "border-slate-200 hover:border-blue-400"
                }`}
              >
                {/* Active Marker */}
                {isMe && (
                  <div className="absolute top-3 right-3 bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center space-x-1 shadow-xs">
                    <Check className="w-3 h-3" />
                    <span>NDIYO WEWE</span>
                  </div>
                )}

                <div>
                  <img
                    src={teacher.picha}
                    className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-slate-100 object-cover shadow-xs"
                    alt={teacher.jina}
                  />
                  <h4 className="text-lg font-bold text-center text-slate-900">
                    {teacher.jina}
                  </h4>
                  <p className="text-blue-600 text-center font-bold text-[10px] flex items-center justify-center space-x-1 mt-1 bg-blue-50 max-w-max mx-auto px-3 py-1 rounded-full border border-blue-100">
                    <Award className="w-3.5 h-3.5 mr-1" />
                    {teacher.uzoefu}
                  </p>

                  <div className="mt-5 space-y-2.5 text-xs text-slate-600 border-t border-b border-slate-100 py-4">
                    <p className="flex items-center">
                      <Briefcase className="w-4 h-4 text-blue-600 mr-2 shrink-0" />
                      <span className="font-bold text-[10px] text-slate-500 mr-1.5 uppercase">Sifa:</span>
                      <span className="font-medium text-slate-700">{teacher.sifa}</span>
                    </p>
                    <p className="flex items-center">
                      <Star className="w-4 h-4 text-amber-500 mr-2 fill-amber-500 shrink-0" />
                      <span className="font-bold text-[10px] text-slate-500 mr-1.5 uppercase">Rating:</span>
                      <span className="font-bold text-slate-900">{teacher.rating.toFixed(1)} / 5.0</span>
                    </p>
                    <p className="flex items-center">
                      <DollarSign className="w-4 h-4 text-emerald-600 mr-2 shrink-0" />
                      <span className="font-bold text-[10px] text-slate-500 mr-1.5 uppercase">Gharama:</span>
                      <span className="font-bold text-emerald-700">TZS {teacher.bei.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400 font-normal"> / saa</span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <button
                    id={`btn-select-teacher-${teacher.id}`}
                    onClick={() => onSelectTeacher(teacher)}
                    disabled={isMe}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                      isMe
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-xs"
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{isMe ? "Umeingia kama huyu" : "Ingia kama Mimi"}</span>
                  </button>

                  <button
                    id={`btn-edit-teacher-${teacher.id}`}
                    onClick={() => handleEditClick(teacher)}
                    className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Badili Wasifu</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Add/Edit Custom Teacher Profile */}
        <div className="text-center">
          <button
            id="btn-toggle-add-teacher"
            onClick={() => {
              setEditingTeacher(null);
              setShowAddForm(!showAddForm);
            }}
            className="inline-flex items-center space-x-2 bg-slate-800 text-white px-5 py-3 rounded-lg text-xs font-bold hover:bg-slate-900 transition shadow-xs cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Sajili au Hariri Wasifu wako wa Mwalimu</span>
          </button>
        </div>

        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto mt-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm"
          >
            <h3 className="text-sm font-bold text-slate-900 mb-6 text-center border-b border-slate-200 pb-4">
              {editingTeacher ? "Badili Wasifu wa Mwalimu" : "Sajili Wasifu Mpya wa Mwalimu (Tanzania)"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Jina la Mwalimu (e.g. Neema, Juma, Salma)
                </label>
                <div className="flex items-center">
                  <span className="bg-slate-50 text-slate-600 border border-r-0 border-slate-300 rounded-l-lg px-3 py-2 text-xs font-bold">
                    Mwalimu
                  </span>
                  <input
                    id="teacher-form-name"
                    type="text"
                    required
                    value={jina}
                    onChange={(e) => setJina(e.target.value)}
                    placeholder="Weka jina lako hapa..."
                    className="flex-1 border border-slate-300 rounded-r-lg px-3 py-2 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Uzoefu wa Kazi
                  </label>
                  <select
                    id="teacher-form-exp"
                    value={uzoefu}
                    onChange={(e) => setUzoefu(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="Mwaka 1 ya Uzoefu">Mwaka 1 ya Uzoefu</option>
                    <option value="Miaka 2 ya Uzoefu">Miaka 2 ya Uzoefu</option>
                    <option value="Miaka 3 ya Uzoefu">Miaka 3 ya Uzoefu</option>
                    <option value="Miaka 5 ya Uzoefu">Miaka 5 ya Uzoefu</option>
                    <option value="Uzoefu wa Miaka 8">Uzoefu wa Miaka 8</option>
                    <option value="Zaidi ya Miaka 10 ya Uzoefu">Zaidi ya Miaka 10 ya Uzoefu</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Gharama kwa saa (TZS)
                  </label>
                  <input
                    id="teacher-form-price"
                    type="number"
                    min="10000"
                    max="100000"
                    step="5000"
                    required
                    value={bei}
                    onChange={(e) => setBei(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Sifa & Umaalumu wako
                </label>
                <input
                  id="teacher-form-sifa"
                  type="text"
                  required
                  value={sifa}
                  onChange={(e) => setSifa(e.target.value)}
                  placeholder="e.g. Mtaalamu wa Sarufi, Kiswahili cha Biashara, nk."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Kiunganishi cha Picha ya Wasifu (URL)
                </label>
                <input
                  id="teacher-form-pic"
                  type="text"
                  value={picha}
                  onChange={(e) => setPicha(e.target.value)}
                  placeholder="Kiungo cha picha (Unsplash, Imgur, nk.)"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>

              <div className="flex space-x-3 pt-4 border-t border-slate-200">
                <button
                  id="btn-teacher-cancel"
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer"
                >
                  Ghairi
                </button>
                <button
                  id="btn-teacher-submit"
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  {editingTeacher ? "Hifadhi Mabadiliko" : "Sajili Mwalimu"}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </div>
    </section>
  );
}
