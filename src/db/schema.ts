import { pgTable, serial, text, integer, boolean, timestamp, jsonb, date } from "drizzle-orm/pg-core";

export const districts = pgTable("districts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
});

export const facilities = pgTable("facilities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  districtId: integer("district_id").references(() => districts.id),
  type: text("type").notNull().default("District Hospital"),
  emergencyCare: boolean("emergency_care").default(false),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull(),
  district: text("district").default(""),
  phone: text("phone").default(""),
});

export const medicalOfficers = pgTable("medical_officers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  designation: text("designation").default("Medical Officer"),
  regNo: text("reg_no").notNull().unique(),
  facilityId: integer("facility_id").references(() => facilities.id),
  districtId: integer("district_id").references(() => districts.id),
  phone: text("phone").default(""),
  email: text("email").default(""),
  qualification: text("qualification").default("MBBS"),
  doj: date("doj").default("2022-01-15"),
  trained: boolean("trained").default(false),
  priority: integer("priority").default(50),
});

export const batches = pgTable("batches", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  venue: text("venue").notNull(),
  centre: text("centre").default(""),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  capacity: integer("capacity").default(30),
  trainer: text("trainer").default(""),
  status: text("status").default("Scheduled"),
});

export const nominations = pgTable("nominations", {
  id: serial("id").primaryKey(),
  moId: integer("mo_id").references(() => medicalOfficers.id),
  batchId: integer("batch_id").references(() => batches.id),
  districtId: integer("district_id").references(() => districts.id),
  status: text("status").default("Nominated"),
  priorityScore: integer("priority_score").default(50),
  reason: text("reason").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id").references(() => batches.id),
  moId: integer("mo_id").references(() => medicalOfficers.id),
  date: date("date").notNull(),
  present: boolean("present").default(true),
  method: text("method").default("Manual"),
});

export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id").references(() => batches.id),
  moId: integer("mo_id").references(() => medicalOfficers.id),
  type: text("type").notNull(),
  score: integer("score").default(0),
  total: integer("total").default(20),
  passed: boolean("passed").default(false),
  date: date("date").default("2026-01-10"),
});

export const certificates = pgTable("certificates", {
  id: serial("id").primaryKey(),
  certNo: text("cert_no").notNull().unique(),
  moId: integer("mo_id").references(() => medicalOfficers.id),
  batchId: integer("batch_id").references(() => batches.id),
  issueDate: date("issue_date").notNull(),
  expiryDate: date("expiry_date").notNull(),
  status: text("status").default("Valid"),
});

export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id").references(() => batches.id),
  moId: integer("mo_id").references(() => medicalOfficers.id),
  rating: integer("rating").default(5),
  category: text("category").default("Content"),
  comments: text("comments").default(""),
});

export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  audience: text("audience").default("All"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userName: text("user_name").notNull(),
  action: text("action").notNull(),
  details: text("details").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull(),
  description: text("description").default(""),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  options: jsonb("options").notNull(),
  answer: integer("answer").notNull(),
  topic: text("topic").default("Airway"),
});

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  passMark: integer("pass_mark").default(70),
  validityYears: integer("validity_years").default(3),
  minAttendance: integer("min_attendance").default(80),
});
