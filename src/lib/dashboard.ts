// src/lib/dashboard.ts
export const POLL_INTERVAL = 5000;
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const FULL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const SLOTS = ["08:00", "08:45", "09:45", "10:45", "11:45", "12:30", "14:00", "15:00", "16:00"];
export const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
export const SUBJECTS = [
  "Networks", "DBMS", "Operating Systems", "Maths",
  "Data Structures", "Algorithms", "Software Engineering",
  "Computer Architecture", "Machine Learning", "Web Technologies",
  "Microprocessors", "Digital Electronics", "IoT",
  "Cloud Computing", "Cyber Security",
];

export type Classroom = { id: string; room_name: string; year: string };
export type Session = { id: string; subject: string; room_name: string; active: boolean; start_time: string };
export type AttendanceRecord = { name: string; roll_number: string; department: string; status: string; marked_at: string };
export type CellEntry = { id?: string; subject: string; room_id: string; room_name: string };
export type GridData = Record<string, Record<string, CellEntry>>;
export type Nav = "overview" | "live" | "timetable" | "history";
export type PastSession = {
  id: string; subject: string; room_name: string; active: boolean;
  start_time: string; end_time?: string; attendance_count: number;
};

export function getMondayOf(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}
export function toStr(d: Date): string { return d.toISOString().split("T")[0]; }
export function getWeekDates(monday: Date): Date[] {
  return Array.from({ length: 6 }, (_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return d; });
}
export function fmtHeader(d: Date): string {
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
export const initials = (name: string) =>
  name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
