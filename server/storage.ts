import { type User, type InsertUser, type Project, type InsertProject, type VideoAnalysis, type InsertVideoAnalysis, type GeneratedContent, type InsertGeneratedContent } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Project operations
  getProject(id: string): Promise<Project | undefined>;
  getProjectsByUserId(userId: string): Promise<Project[]>;
  createProject(project: InsertProject & { userId: string }): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined>;

  // Video Analysis operations
  getVideoAnalysesByProjectId(projectId: string): Promise<VideoAnalysis[]>;
  createVideoAnalysis(analysis: InsertVideoAnalysis): Promise<VideoAnalysis>;
  updateVideoAnalysis(id: string, updates: Partial<VideoAnalysis>): Promise<VideoAnalysis | undefined>;

  // Generated Content operations
  getGeneratedContentByProjectId(projectId: string): Promise<GeneratedContent[]>;
  createGeneratedContent(content: InsertGeneratedContent): Promise<GeneratedContent>;
  updateGeneratedContent(id: string, updates: Partial<GeneratedContent>): Promise<GeneratedContent | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private projects: Map<string, Project>;
  private videoAnalyses: Map<string, VideoAnalysis>;
  private generatedContents: Map<string, GeneratedContent>;
  public apiKeys: any;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.videoAnalyses = new Map();
    this.generatedContents = new Map();
    this.apiKeys = {
      googleStudio: "",
      youtube: "",
      openRouter: ""
    };
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async getProjectsByUserId(userId: string): Promise<Project[]> {
    return Array.from(this.projects.values()).filter(
      (project) => project.userId === userId,
    );
  }

  async createProject(projectData: InsertProject & { userId: string }): Promise<Project> {
    const id = randomUUID();
    const project: Project = {
      ...projectData,
      id,
      status: "draft",
      currentStep: 1,
      viralVideos: null,
      referenceVideos: null,
      generatedContent: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      channelUrl: projectData.channelUrl || null,
      config: projectData.config || null,
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;

    const updatedProject = { ...project, ...updates, updatedAt: new Date() };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }

  async getVideoAnalysesByProjectId(projectId: string): Promise<VideoAnalysis[]> {
    return Array.from(this.videoAnalyses.values()).filter(
      (analysis) => analysis.projectId === projectId,
    );
  }

  async createVideoAnalysis(analysisData: InsertVideoAnalysis): Promise<VideoAnalysis> {
    const id = randomUUID();
    const analysis: VideoAnalysis = {
      ...analysisData,
      id,
      createdAt: new Date(),
      duration: analysisData.duration || null,
      projectId: analysisData.projectId || null,
      description: analysisData.description || null,
      thumbnail: analysisData.thumbnail || null,
    };
    this.videoAnalyses.set(id, analysis);
    return analysis;
  }

  async updateVideoAnalysis(id: string, updates: Partial<VideoAnalysis>): Promise<VideoAnalysis | undefined> {
    const analysis = this.videoAnalyses.get(id);
    if (!analysis) return undefined;

    const updatedAnalysis = { ...analysis, ...updates };
    this.videoAnalyses.set(id, updatedAnalysis);
    return updatedAnalysis;
  }

  async getGeneratedContentByProjectId(projectId: string): Promise<GeneratedContent[]> {
    return Array.from(this.generatedContents.values()).filter(
      (content) => content.projectId === projectId,
    );
  }

  async createGeneratedContent(contentData: InsertGeneratedContent): Promise<GeneratedContent> {
    const id = randomUUID();
    const content: GeneratedContent = {
      ...contentData,
      id,
      createdAt: new Date(),
      content: contentData.content || null,
      projectId: contentData.projectId || null,
      filePath: contentData.filePath || null,
      isSelected: contentData.isSelected || null,
    };
    this.generatedContents.set(id, content);
    return content;
  }

  async updateGeneratedContent(id: string, updates: Partial<GeneratedContent>): Promise<GeneratedContent | undefined> {
    const content = this.generatedContents.get(id);
    if (!content) return undefined;

    const updatedContent = { ...content, ...updates };
    this.generatedContents.set(id, updatedContent);
    return updatedContent;
  }
}

export const storage = new MemStorage();
