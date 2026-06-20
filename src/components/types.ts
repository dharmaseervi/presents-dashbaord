export type Classroom = {
  id: string;
  room_name: string;
  year: string;
};

export type Session = {
  id: string;
  subject: string;
  room_name: string;
  active: boolean;
  start_time: string;
};

export type PastSession = {
  id: string;
  subject: string;
  room_name: string;
  active: boolean;
  start_time: string;
  end_time?: string;
  attendance_count: number;
};
export type AttendanceRecord = {
  name: string;
  roll_number: string;
  department: string;
  status: "present" | "late" | "absent" | "excused";
  marked_at: string;
  marked_by?: "student" | "professor" | "ble" | "system";
};
export type EligibleStudent = {
  id: string;
  name: string;
  roll_number: string;
  department: string;
  marked: boolean;
  status: string;
  marked_by: string;
};
export type Nav =
  | "overview"
  | "live"
  | "timetable"
  | "history";