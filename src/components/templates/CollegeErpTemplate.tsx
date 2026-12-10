import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  Users,
  CalendarDays,
  IndianRupee,
  Award,
  Search,
  CheckCircle2,
  XCircle,
  Bell,
  Building2,
  BookOpenCheck,
} from 'lucide-react';
import { TemplateExperienceBar } from './TemplateExperienceBar';

export interface CollegeErpTemplateProps {
  onRequestTemplate: (name: string) => void;
}

type ErpTab = 'overview' | 'students' | 'timetable' | 'fees' | 'exams';

interface StudentRow {
  id: string;
  rollNo: string;
  name: string;
  department: 'CSE' | 'AIML' | 'ECE' | 'MECH';
  semester: string;
  attendancePct: number;
  todayStatus: 'Present' | 'Absent';
  cgpa: number;
  feeTotal: number;
  feePaid: number;
}

const INITIAL_STUDENTS: StudentRow[] = [
  {
    id: 'st-1',
    rollNo: '22CS101',
    name: 'Aarav Sharma',
    department: 'CSE',
    semester: 'Sem VI',
    attendancePct: 91,
    todayStatus: 'Present',
    cgpa: 9.12,
    feeTotal: 85000,
    feePaid: 85000,
  },
  {
    id: 'st-2',
    rollNo: '22AI204',
    name: 'Ananya Reddy',
    department: 'AIML',
    semester: 'Sem VI',
    attendancePct: 86,
    todayStatus: 'Present',
    cgpa: 8.84,
    feeTotal: 90000,
    feePaid: 60000,
  },
  {
    id: 'st-3',
    rollNo: '22EC118',
    name: 'Karthik Varma',
    department: 'ECE',
    semester: 'Sem IV',
    attendancePct: 72,
    todayStatus: 'Absent',
    cgpa: 7.95,
    feeTotal: 80000,
    feePaid: 40000,
  },
  {
    id: 'st-4',
    rollNo: '22CS142',
    name: 'Meera Nair',
    department: 'CSE',
    semester: 'Sem VI',
    attendancePct: 95,
    todayStatus: 'Present',
    cgpa: 9.48,
    feeTotal: 85000,
    feePaid: 85000,
  },
  {
    id: 'st-5',
    rollNo: '22ME309',
    name: 'Rohan Kulkarni',
    department: 'MECH',
    semester: 'Sem IV',
    attendancePct: 68,
    todayStatus: 'Absent',
    cgpa: 7.62,
    feeTotal: 78000,
    feePaid: 78000,
  },
  {
    id: 'st-6',
    rollNo: '22AI219',
    name: 'Divya Krishnan',
    department: 'AIML',
    semester: 'Sem VI',
    attendancePct: 89,
    todayStatus: 'Present',
    cgpa: 9.05,
    feeTotal: 90000,
    feePaid: 90000,
  },
];

const TIMETABLE_SLOTS = [
  { time: '09:00 – 10:00', subject: 'Operating Systems', dept: 'CSE', room: 'Block A • 204', faculty: 'Dr. S. Rao' },
  { time: '10:15 – 11:15', subject: 'Deep Learning Lab', dept: 'AIML', room: 'AI Lab • 102', faculty: 'Prof. N. Iyer' },
  { time: '11:30 – 12:30', subject: 'VLSI Design', dept: 'ECE', room: 'Block B • 305', faculty: 'Dr. M. Prasad' },
  { time: '02:00 – 03:30', subject: 'Cloud Architecture', dept: 'CSE', room: 'Block A • 208', faculty: 'Prof. R. Verma' },
  { time: '03:45 – 04:45', subject: 'Thermodynamics II', dept: 'MECH', room: 'Block C • 110', faculty: 'Dr. V. Joshi' },
];

const CAMPUS_NOTICES = [
  { date: 'Dec 12', title: 'End-Semester Lab Internal Schedule Released', tag: 'Exams' },
  { date: 'Dec 15', title: 'Campus Placement Drive — Product & AI Roles', tag: 'Placements' },
  { date: 'Dec 18', title: 'Last Date for Even Semester Tuition Fee Submission', tag: 'Accounts' },
];

export const CollegeErpTemplate: React.FC<CollegeErpTemplateProps> = ({ onRequestTemplate }) => {
  const [activeTab, setActiveTab] = useState<ErpTab>('overview');
  const [students, setStudents] = useState<StudentRow[]>(INITIAL_STUDENTS);
  const [deptFilter, setDeptFilter] = useState<'ALL' | 'CSE' | 'AIML' | 'ECE' | 'MECH'>('ALL');
  const [search, setSearch] = useState('');

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchDept = deptFilter === 'ALL' || s.department === deptFilter;
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q);
      return matchDept && matchQuery;
    });
  }, [students, deptFilter, search]);

  const stats = useMemo(() => {
    const presentToday = students.filter((s) => s.todayStatus === 'Present').length;
    const avgAttendance = Math.round(
      students.reduce((sum, s) => sum + s.attendancePct, 0) / students.length
    );
    const totalFeePaid = students.reduce((sum, s) => sum + s.feePaid, 0);
    const totalFeeDue = students.reduce((sum, s) => sum + (s.feeTotal - s.feePaid), 0);
    const avgCgpa = (students.reduce((sum, s) => sum + s.cgpa, 0) / students.length).toFixed(2);
    return { presentToday, avgAttendance, totalFeePaid, totalFeeDue, avgCgpa };
  }, [students]);

  const toggleAttendance = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextStatus = s.todayStatus === 'Present' ? 'Absent' : 'Present';
        const delta = nextStatus === 'Present' ? 1 : -1;
        return {
          ...s,
          todayStatus: nextStatus,
          attendancePct: Math.max(0, Math.min(100, s.attendancePct + delta)),
        };
      })
    );
  };

  const markFeeCleared = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, feePaid: s.feeTotal } : s))
    );
  };

  const tabs: { id: ErpTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <Building2 className="w-4 h-4" /> },
    { id: 'students', label: 'Attendance', icon: <Users className="w-4 h-4" /> },
    { id: 'timetable', label: 'Timetable', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'fees', label: 'Fees & Accounts', icon: <IndianRupee className="w-4 h-4" /> },
    { id: 'exams', label: 'Exams & CGPA', icon: <Award className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-[#0F172A]">
      <TemplateExperienceBar
        activeSlug="erp"
        title="CampusOne College ERP"
        onRequestTemplate={onRequestTemplate}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* College ERP Header */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  CampusOne College ERP
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold border border-indigo-100">
                  Academic Year 2025–26
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Unified portal for Attendance, Faculty Timetables, Fee Ledgers &amp; Semester Results
              </p>
            </div>
          </div>

          {/* Interactive Tab Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Present Today</span>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {stats.presentToday}
              <span className="text-sm font-medium text-slate-400"> / {students.length}</span>
            </p>
            <span className="inline-block mt-2 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Avg Attendance {stats.avgAttendance}%
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Fees Collected</span>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              ₹{(stats.totalFeePaid / 100000).toFixed(2)}L
            </p>
            <span className="inline-block mt-2 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
              Live Ledger Synced
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Pending Tuition</span>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              ₹{stats.totalFeeDue.toLocaleString('en-IN')}
            </p>
            <span
              className={`inline-block mt-2 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                stats.totalFeeDue > 0
                  ? 'text-amber-700 bg-amber-50'
                  : 'text-emerald-700 bg-emerald-50'
              }`}
            >
              {stats.totalFeeDue > 0 ? 'Action Required' : 'All Clear'}
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Batch Mean CGPA</span>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{stats.avgCgpa}</p>
            <span className="inline-block mt-2 text-[11px] font-semibold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-full">
              4 Engineering Depts
            </span>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    Quick Attendance Roll Call
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tap any student&apos;s status pill to toggle Present / Absent live
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('students')}
                  className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                >
                  Open Full Roster →
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {students.slice(0, 5).map((st) => (
                  <div
                    key={st.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {st.name}{' '}
                        <span className="text-xs font-mono text-slate-400">({st.rollNo})</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {st.department} • {st.semester} • Overall {st.attendancePct}%
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAttendance(st.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
                        st.todayStatus === 'Present'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                      }`}
                    >
                      {st.todayStatus === 'Present' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{st.todayStatus}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Bell className="w-4 h-4 text-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">Campus Notice Board</h2>
                </div>
                <div className="space-y-3">
                  {CAMPUS_NOTICES.map((n) => (
                    <div
                      key={n.title}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                        <span className="text-indigo-600">{n.tag}</span>
                        <span className="text-slate-400">{n.date}</span>
                      </div>
                      <p className="text-xs font-medium text-slate-800 leading-snug">{n.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STUDENTS & ATTENDANCE TAB */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by student name or roll no…"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(['ALL', 'CSE', 'AIML', 'ECE', 'MECH'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDeptFilter(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      deptFilter === d
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-2">Roll No</th>
                    <th className="py-3 px-2">Student Name</th>
                    <th className="py-3 px-2">Dept / Sem</th>
                    <th className="py-3 px-2">Attendance %</th>
                    <th className="py-3 px-2 text-right">Today (Click to Toggle)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-2 font-mono text-xs text-slate-500">{st.rollNo}</td>
                      <td className="py-3 px-2 font-semibold text-slate-900">{st.name}</td>
                      <td className="py-3 px-2 text-xs text-slate-600">
                        {st.department} • {st.semester}
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            st.attendancePct >= 75
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {st.attendancePct}%
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => toggleAttendance(st.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                            st.todayStatus === 'Present'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-rose-600 text-white'
                          }`}
                        >
                          {st.todayStatus}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TIMETABLE TAB */}
        {activeTab === 'timetable' && (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <BookOpenCheck className="w-5 h-5 text-indigo-600" />
              <span>Today&apos;s Department Lecture &amp; Lab Schedule</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {TIMETABLE_SLOTS.map((slot) => (
                <div
                  key={slot.time + slot.subject}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70"
                >
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="text-indigo-600 font-mono">{slot.time}</span>
                    <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                      {slot.dept}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">{slot.subject}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {slot.faculty} • {slot.room}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FEES TAB */}
        {activeTab === 'fees' && (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm overflow-x-auto">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Semester Tuition Fee Ledger
            </h2>
            <table className="w-full text-left border-collapse min-w-[620px]">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-2">Student</th>
                  <th className="py-3 px-2">Total Fee</th>
                  <th className="py-3 px-2">Paid</th>
                  <th className="py-3 px-2">Balance</th>
                  <th className="py-3 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {students.map((st) => {
                  const due = st.feeTotal - st.feePaid;
                  return (
                    <tr key={st.id}>
                      <td className="py-3 px-2 font-semibold text-slate-900">
                        {st.name}{' '}
                        <span className="text-xs font-mono text-slate-400">({st.rollNo})</span>
                      </td>
                      <td className="py-3 px-2 font-mono text-xs">
                        ₹{st.feeTotal.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-2 font-mono text-xs text-emerald-700 font-semibold">
                        ₹{st.feePaid.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-2 font-mono text-xs font-semibold">
                        {due > 0 ? (
                          <span className="text-amber-700">₹{due.toLocaleString('en-IN')}</span>
                        ) : (
                          <span className="text-emerald-600">Paid</span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-right">
                        {due > 0 ? (
                          <button
                            type="button"
                            onClick={() => markFeeCleared(st.id)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            Record Payment
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-600">
                            ✓ Receipt Issued
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* EXAMS & CGPA TAB */}
        {activeTab === 'exams' && (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Semester Grade &amp; CGPA Standing
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.map((st) => (
                <div
                  key={st.id}
                  className="p-4 rounded-xl border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-sm text-slate-900">{st.name}</p>
                    <p className="text-xs text-slate-500">
                      {st.rollNo} • {st.department} ({st.semester})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold text-indigo-700">{st.cgpa.toFixed(2)}</span>
                    <span className="block text-[10px] font-mono uppercase text-slate-400">
                      CGPA
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
