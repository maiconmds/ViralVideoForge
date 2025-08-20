import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  name: text("name").notNull(),
  channelUrl: text("channel_url"),
  status: text("status").notNull().default("draft"), // draft, analyzing, generating, completed
  currentStep: integer("current_step").default(1),
  config: jsonb("config"),
  viralVideos: jsonb("viral_videos"),
  referenceVideos: jsonb("reference_videos"),
  generatedContent: jsonb("generated_content"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const videoAnalysis = pgTable("video_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id),
  videoUrl: text("video_url").notNull(),
  videoId: text("video_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  views: integer("views"),
  likes: integer("likes"),
  duration: integer("duration"),
  publishedAt: timestamp("published_at"),
  viralScore: integer("viral_score"),
  analysisData: jsonb("analysis_data"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const generatedContent = pgTable("generated_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id),
  type: text("type").notNull(), // title, script, image, audio, video
  content: jsonb("content"),
  filePath: text("file_path"),
  isSelected: boolean("is_selected").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertProjectSchema = createInsertSchema(projects).pick({
  name: true,
  channelUrl: true,
  config: true,
});

export const insertVideoAnalysisSchema = createInsertSchema(videoAnalysis).pick({
  projectId: true,
  videoUrl: true,
  videoId: true,
  title: true,
  description: true,
  thumbnail: true,
  views: true,
  likes: true,
  duration: true,
  publishedAt: true,
  viralScore: true,
  analysisData: true,
});

export const insertGeneratedContentSchema = createInsertSchema(generatedContent).pick({
  projectId: true,
  type: true,
  content: true,
  filePath: true,
  isSelected: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertVideoAnalysis = z.infer<typeof insertVideoAnalysisSchema>;
export type VideoAnalysis = typeof videoAnalysis.$inferSelect;
export type InsertGeneratedContent = z.infer<typeof insertGeneratedContentSchema>;
export type GeneratedContent = typeof generatedContent.$inferSelect;
