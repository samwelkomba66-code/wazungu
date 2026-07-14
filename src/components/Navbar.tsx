import { useState } from "react";
import { BookOpen, Calendar, MessageSquare, Users, User, Menu, X } from "lucide-react";
import { Teacher } from "../types";

interface NavbarProps {
  currentSection: string;
  setCurrentSection: (section: string) => void;
  activeTeacher: Teacher | null;
  onOpenProfile: () => void;
}

export default function Navbar({
  currentSection,
  setCurrentSection,
  activeTeacher,
  onOpenProfile,
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: "home", label: "Mwanzo", icon: BookOpen },
    { id: "students", label: "Wanafunzi Wapya", icon: Users },
    { id: "teachers", label: "Walimu", icon: User },
    { id: "calendar", label: "Ratiba na Kalenda", icon: Calendar },
    { id: "chat", label: "Chat ya Live", icon: MessageSquare },
  ];

  return (
    <nav className="bg-[#0F172A] text-white border-b border-slate-800 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentSection("home")}>
            <div className="bg-blue-600 text-white p-2 rounded-lg font-bold text-lg tracking-tighter flex items-center justify-center shadow-md w-9 h-9">
              W
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                WAZUNGU <span className="text-blue-400">APP</span>
              </h1>
              <p className="text-[10px] text-slate-400 tracking-wider font-semibold uppercase">Jifunze Kiswahili</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-1 lg:space-x-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-${item.id}`}
                  onClick={() => setCurrentSection(item.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Teacher Profile Widget */}
          <div className="hidden sm:flex items-center space-x-3 bg-slate-800/40 border border-slate-700/50 px-3 py-1.5 rounded-full">
            {activeTeacher ? (
              <div className="flex items-center space-x-2.5 cursor-pointer" onClick={onOpenProfile}>
                <img
                  src={activeTeacher.picha}
                  alt={activeTeacher.jina}
                  className="w-7 h-7 rounded-full border-2 border-emerald-400 object-cover"
                />
                <div className="text-left">
                  <div className="text-[10px] text-slate-400 font-medium">Mwalimu:</div>
                  <div className="text-xs font-bold text-white hover:text-blue-400 transition-colors">
                    {activeTeacher.jina}
                  </div>
                </div>
              </div>
            ) : (
              <button
                id="btn-login-teacher"
                onClick={onOpenProfile}
                className="text-xs bg-blue-600 text-white font-bold px-3 py-1.5 rounded-full hover:bg-blue-500 transition"
              >
                Ingia kama Mwalimu
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {activeTeacher && (
              <img
                src={activeTeacher.picha}
                alt={activeTeacher.jina}
                className="w-8 h-8 rounded-full border border-yellow-400 object-cover cursor-pointer"
                onClick={onOpenProfile}
              />
            )}
            <button
              id="btn-mobile-menu"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-blue-100 hover:text-white hover:bg-blue-800 focus:outline-hidden"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-[#0F172A] border-t border-slate-800 px-2 pt-2 pb-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;
            return (
              <button
                key={item.id}
                id={`nav-btn-mobile-${item.id}`}
                onClick={() => {
                  setCurrentSection(item.id);
                  setIsOpen(false);
                }}
                className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-blue-600 text-white font-bold"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
          {!activeTeacher && (
            <button
              id="btn-mobile-login"
              onClick={() => {
                onOpenProfile();
                setIsOpen(false);
              }}
              className="flex items-center justify-center space-x-2 w-full mt-2 bg-blue-600 text-white font-bold py-2.5 rounded-lg hover:bg-blue-500 transition"
            >
              <User className="w-5 h-5" />
              <span>Ingia kama Mwalimu</span>
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
