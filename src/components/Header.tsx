import React, { useState } from "react";
import { Award, BookOpen, GraduationCap, Settings, User, Menu, X, Cpu } from "lucide-react";
import { StudentProgress } from "../types";

interface HeaderProps {
  progress: StudentProgress;
  onUpdateProfile: (name: string, email: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Header({ progress, onUpdateProfile, activeTab, setActiveTab }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Calculate lecture reading progress
  const totalPages = 60; // 6 lectures * 10 pages
  let readPagesCount = 0;
  Object.values(progress.completedPages).forEach((pages) => {
    readPagesCount += pages.length;
  });
  const readingPercent = Math.min(100, Math.round((readPagesCount / totalPages) * 100));

  // Calculate quizzes completed
  const quizzesTaken = Object.keys(progress.testScores).length;

  // Calculate average score
  let totalScoreSum = 0;
  let totalTestsCount = 0;
  Object.values(progress.testScores).forEach((attempts) => {
    if (attempts.length > 0) {
      const bestAttempt = Math.max(...attempts.map((a) => a.score));
      totalScoreSum += bestAttempt;
      totalTestsCount++;
    }
  });
  const avgQuizScore = totalTestsCount > 0 ? Math.round((totalScoreSum / (totalTestsCount * 30)) * 100) : 0;

  // Certificates earned (scores >= 20 out of 30)
  let certificatesCount = 0;
  Object.values(progress.testScores).forEach((attempts) => {
    if (attempts.some((a) => a.score >= 20)) {
      certificatesCount++;
    }
  });

  const navItems = [
    { id: "welcome", label: "Главная" },
    { id: "lectures", label: "Теория" },
    { id: "practices", label: "Лабораторные" },
    { id: "cheatsheet", label: "Шпаргалки" },
    { id: "simulator", label: "Конфигуратор", icon: true },
    { id: "analyzer", label: "Анализатор СУБД" },
    { id: "profile", label: "Кабинет" },
  ];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm relative">
      {/* Slim 1C Signature Accent bar at the very top */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FFCC00] via-[#E30613] to-[#FFCC00]" />
      
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Logo and Brand */}
        <div 
          className="flex items-center gap-2.5 cursor-pointer select-none shrink-0"
          onClick={() => {
            setActiveTab("welcome");
            setMobileMenuOpen(false);
          }}
          id="logo-1c"
        >
          <div className="bg-[#E30613] text-white font-mono font-black text-lg px-2 py-0.5 rounded-sm italic border border-white transform skew-x-[-10deg] shadow-sm flex items-center justify-center">
            1С
          </div>
          <div>
            <h1 className="text-gray-900 font-extrabold text-sm md:text-base tracking-tight leading-none">
              Академия
            </h1>
            <p className="text-gray-400 font-mono text-[9px] uppercase tracking-wider leading-none mt-0.5">
              Подготовка
            </p>
          </div>
        </div>

        {/* Desktop Navigation - Clean Tabs integrated in Header */}
        <nav className="hidden lg:flex items-center gap-1.5" id="header-nav">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-gray-100 text-[#E30613] font-extrabold"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                {item.icon && <Cpu className="w-3.5 h-3.5 text-[#E30613] animate-pulse" />}
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Compact Right Stats Panel */}
        <div className="hidden sm:flex items-center gap-3 shrink-0">
          {/* Progress pill */}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-full text-[11px]">
            <BookOpen className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-gray-400 font-medium">Теория:</span>
            <span className="font-extrabold text-gray-800 font-mono">{readPagesCount}/60 ({readingPercent}%)</span>
          </div>

          {/* Average quiz score pill */}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-full text-[11px]">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-gray-400 font-medium font-sans">Рекорд:</span>
            <span className="font-extrabold text-gray-800 font-mono">{avgQuizScore}%</span>
          </div>

          {/* Certificates count */}
          <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full text-[11px]">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-extrabold text-emerald-700 font-mono">{certificatesCount} из 6</span>
          </div>
        </div>

        {/* Mobile menu toggle buttons */}
        <div className="flex lg:hidden items-center gap-2">
          {/* Certificates badge compact */}
          <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full text-xs">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span className="font-bold text-emerald-700 font-mono">{certificatesCount}</span>
          </div>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
            id="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-200 shadow-md z-40 py-3 px-4 flex flex-col gap-2 animate-fade-in">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? "bg-[#E30613]/10 text-[#E30613]"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {item.icon && <Cpu className="w-4 h-4 text-[#E30613]" />}
                {item.label}
              </button>
            );
          })}
          
          {/* Mobilestats summary */}
          <div className="border-t border-gray-100 pt-3 mt-1 grid grid-cols-2 gap-2 text-[11px]">
            <div className="bg-gray-50 p-2 rounded-lg text-center">
              <p className="text-gray-400 font-mono uppercase tracking-widest text-[9px]">Прогресс теории</p>
              <p className="font-extrabold text-gray-800 mt-0.5">{readPagesCount}/60 ({readingPercent}%)</p>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg text-center">
              <p className="text-gray-400 font-mono uppercase tracking-widest text-[9px]">Ср. успеваемость</p>
              <p className="font-extrabold text-gray-800 mt-0.5">{avgQuizScore}%</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
