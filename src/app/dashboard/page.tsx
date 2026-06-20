// src/app/dashboard/page.tsx
"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, clearAuth, getProfessorId } from "@/lib/api";
import { AttendanceRecord, Classroom, Nav, PastSession, Session } from "@/components/types";
import { getMondayOf, getWeekDates, GridData, POLL_INTERVAL, toStr } from "@/lib/dashboard";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { OverviewTab } from "@/components/OverviewTab";
import { LiveTab } from "@/components/LiveTab";
import { TimetableTab } from "@/components/TimetableTab";
import { HistoryTab } from "@/components/HistoryTab";
import { TimetableModal } from "@/components/TimetableModal";


const NAV_LABEL: Record<Nav, string> = {
  overview: "Overview",
  live: "Live session",
  timetable: "Timetable",
  history: "Sessions",
};

export default function DashboardPage() {
  const router = useRouter();
  const [nav, setNav] = useState<Nav>("overview");

  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [subject, setSubject] = useState("");
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [pastSessions, setPastSessions] = useState<PastSession[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [ttYear, setTtYear] = useState("1st Year");
  const [weekMonday, setWeekMonday] = useState<Date>(getMondayOf(new Date()));
  const [grid, setGrid] = useState<GridData>({});
  const [gridLoading, setGridLoading] = useState(false);
  const weekDates = getWeekDates(weekMonday);

  const [modal, setModal] = useState<{ date: string; slot: string; day: string } | null>(null);
  const [mSubject, setMSubject] = useState("");
  const [mRoomId, setMRoomId] = useState("");
  const [mSaving, setMSaving] = useState(false);

  const [copyFrom, setCopyFrom] = useState("");
  const [copyTo, setCopyTo] = useState("");
  const [copyLoading, setCopyLoading] = useState(false);
  const [copyMsg, setCopyMsg] = useState("");

  const [profName, setProfName] = useState("Professor");

  useEffect(() => {
    const token = localStorage.getItem("presentsz_token");
    if (!token) { router.push("/login"); return; }
    const name = localStorage.getItem("presentsz_prof_name");
    if (name) setProfName(name);
    fetchClassrooms();
    fetchPastSessions();
  }, []);

  useEffect(() => {
    if (activeSession && (nav === "live" || nav === "overview")) {
      fetchAttendance(activeSession.id);
      pollRef.current = setInterval(() => fetchAttendance(activeSession.id), POLL_INTERVAL);
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [activeSession, nav]);

  useEffect(() => { if (nav === "timetable") fetchGrid(); }, [nav, ttYear, weekMonday]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal(null);
      if (e.key === "Enter" && modal) saveCell();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [modal, mSubject, mRoomId]);

  const fetchClassrooms = async () => {
    try {
      const res = await apiFetch("/classrooms");
      const data = await res.json();
      if (res.ok) {
        setClassrooms(data.classrooms ?? []);
        if (data.classrooms?.length > 0) setMRoomId(data.classrooms[0].id);
      }
    } catch (e) { console.error(e); }
  };

  const fetchAttendance = useCallback(async (sessionId: string) => {
    setAttendanceLoading(true);
    try {
      const res = await apiFetch(`/sessions/${sessionId}/attendance`);
      const data = await res.json();
      if (res.ok) setRecords(data.records ?? []);
    } catch (e) { console.error(e); }
    finally { setAttendanceLoading(false); }
  }, []);

  const fetchPastSessions = async () => {
    setHistoryLoading(true);
    try {
      const profId = getProfessorId();
      const res = await apiFetch(`/professor/${profId}/sessions`);
      const data = await res.json();
      if (res.ok) setPastSessions(data.sessions ?? []);
    } catch (e) { console.error(e); }
    finally { setHistoryLoading(false); }
  };

  const fetchGrid = async () => {
    setGridLoading(true);
    try {
      const res = await apiFetch(`/timetable/week?year=${encodeURIComponent(ttYear)}&date=${toStr(weekMonday)}`);
      const data = await res.json();
      if (res.ok) {
        const g: GridData = {};
        weekDates.forEach(d => { g[toStr(d)] = {}; });
        (data.entries ?? []).forEach((e: any) => {
          if (!g[e.class_date]) g[e.class_date] = {};
          g[e.class_date][e.time_slot] = {
            id: e.id, subject: e.subject, room_id: e.room_id, room_name: e.room_name,
          };
        });
        setGrid(g);
      }
    } catch (e) { console.error(e); }
    finally { setGridLoading(false); }
  };

  const openModal = (date: string, slot: string, day: string) => {
    const existing = grid[date]?.[slot];
    setMSubject(existing?.subject ?? "");
    setMRoomId(existing?.room_id ?? classrooms[0]?.id ?? "");
    setModal({ date, slot, day });
  };

  const saveCell = async () => {
    if (!modal || !mSubject.trim() || !mRoomId) return;
    setMSaving(true);
    try {
      const existing = grid[modal.date]?.[modal.slot];
      if (existing?.id) await apiFetch(`/timetable/${existing.id}`, { method: "DELETE" });
      const res = await apiFetch("/timetable", {
        method: "POST",
        body: JSON.stringify({
          year: ttYear, class_date: modal.date, time_slot: modal.slot,
          subject: mSubject.trim(), room_id: mRoomId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const room = classrooms.find(c => c.id === mRoomId);
      setGrid(prev => ({
        ...prev,
        [modal.date]: {
          ...prev[modal.date],
          [modal.slot]: { id: data.id, subject: mSubject.trim(), room_id: mRoomId, room_name: room?.room_name ?? "" },
        },
      }));
      setModal(null);
    } catch (e: any) { alert(e.message); }
    finally { setMSaving(false); }
  };

  const deleteCell = async (date: string, slot: string) => {
    const entry = grid[date]?.[slot];
    if (!entry?.id) return;
    try {
      await apiFetch(`/timetable/${entry.id}`, { method: "DELETE" });
      setGrid(prev => {
        const next = { ...prev, [date]: { ...prev[date] } };
        delete next[date][slot];
        return next;
      });
    } catch (e) { console.error(e); }
  };

  const copyWeek = async () => {
    if (!copyFrom || !copyTo) return;
    setCopyLoading(true); setCopyMsg("");
    try {
      const res = await apiFetch("/timetable/copy-week", {
        method: "POST",
        body: JSON.stringify({ from_date: copyFrom, to_date: copyTo, year: ttYear }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCopyMsg(data.message); fetchGrid();
    } catch (e: any) { alert(e.message); }
    finally { setCopyLoading(false); }
  };

  const prevWeek = () => { const d = new Date(weekMonday); d.setDate(d.getDate() - 7); setWeekMonday(d); };
  const nextWeek = () => { const d = new Date(weekMonday); d.setDate(d.getDate() + 7); setWeekMonday(d); };
  const goToday = () => setWeekMonday(getMondayOf(new Date()));

  const startSession = async () => {
    if (!selectedRoom || !subject.trim()) return;
    setSessionLoading(true);
    try {
      const res = await apiFetch("/sessions", {
        method: "POST",
        body: JSON.stringify({ room_id: selectedRoom, subject }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const room = classrooms.find(c => c.id === selectedRoom);
      setActiveSession({
        id: data.session_id, subject, room_name: room?.room_name ?? "",
        active: true, start_time: new Date().toISOString(),
      });
      setSubject(""); setSelectedRoom("");
      setNav("live");
      fetchAttendance(data.session_id);
    } catch (e: any) { alert(e.message); }
    finally { setSessionLoading(false); }
  };

  const stopSession = async () => {
    if (!activeSession || !confirm("End this session?")) return;
    try {
      await apiFetch(`/sessions/${activeSession.id}/stop`, { method: "POST" });
      if (pollRef.current) clearInterval(pollRef.current);
      setActiveSession(null); setRecords([]);
      fetchPastSessions();
      setNav("history");
    } catch (e) { console.error(e); }
  };

  const handleLogout = () => { clearAuth(); router.push("/login"); };

  const todayStr = toStr(new Date());
  const isThisWeek = toStr(weekMonday) === toStr(getMondayOf(new Date()));
  const now = new Date();

  const todaysSessions = pastSessions.filter(s =>
    new Date(s.start_time).toDateString() === now.toDateString()
  );
  const completedToday = todaysSessions.filter(s => !s.active).length;
  const totalAttendance = pastSessions.reduce((sum, s) => sum + s.attendance_count, 0);
  const avgAttendance = pastSessions.length > 0
    ? Math.round(totalAttendance / pastSessions.length) : 0;

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex text-[#171717]" style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', system-ui, sans-serif" }}>
      <Sidebar
        nav={nav} setNav={setNav}
        profName={profName}
        hasActiveSession={!!activeSession}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-w-0">
        <Header breadcrumb={NAV_LABEL[nav]} />

        <div className="px-8 py-6 max-w-[1200px]">
          {nav === "overview" && (
            <OverviewTab
              now={now} classrooms={classrooms}
              selectedRoom={selectedRoom} setSelectedRoom={setSelectedRoom}
              subject={subject} setSubject={setSubject}
              sessionLoading={sessionLoading}
              activeSession={activeSession}
              recordsCount={records.length}
              startSession={startSession} stopSession={stopSession}
              pastSessions={pastSessions} todaysSessions={todaysSessions}
              completedToday={completedToday} avgAttendance={avgAttendance}
              setNav={setNav} setActiveSession={setActiveSession}
            />
          )}

          {nav === "live" && (
            <LiveTab
              activeSession={activeSession} records={records}
              attendanceLoading={attendanceLoading}
              searchQuery={searchQuery} setSearchQuery={setSearchQuery}
              fetchAttendance={fetchAttendance}
              stopSession={stopSession} setNav={setNav}
            />
          )}

          {nav === "timetable" && (
            <TimetableTab
              ttYear={ttYear} setTtYear={setTtYear}
              weekMonday={weekMonday} weekDates={weekDates}
              prevWeek={prevWeek} nextWeek={nextWeek}
              goToday={goToday} isThisWeek={isThisWeek}
              copyFrom={copyFrom} setCopyFrom={setCopyFrom}
              copyTo={copyTo} setCopyTo={setCopyTo}
              copyLoading={copyLoading} copyMsg={copyMsg}
              copyWeek={copyWeek}
              grid={grid} gridLoading={gridLoading}
              todayStr={todayStr}
              openModal={openModal} deleteCell={deleteCell}
            />
          )}

          {nav === "history" && (
            <HistoryTab
              pastSessions={pastSessions} historyLoading={historyLoading}
              fetchPastSessions={fetchPastSessions}
              setActiveSession={setActiveSession} setNav={setNav}
            />
          )}
        </div>
      </main>

      {modal && (
        <TimetableModal
          modal={modal}
          mSubject={mSubject} setMSubject={setMSubject}
          mRoomId={mRoomId} setMRoomId={setMRoomId}
          mSaving={mSaving} classrooms={classrooms}
          grid={grid}
          saveCell={saveCell}
          closeModal={() => setModal(null)}
        />
      )}
    </div>
  );
}
