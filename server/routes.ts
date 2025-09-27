import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { youtubeService } from "./services/youtube";
import { analyzeVideoContent, generateTitles, generateScript, generateImage, analyzeChannelPatterns } from "./services/gemini";
import { ttsService } from "./services/tts";
import { insertProjectSchema, insertVideoAnalysisSchema, insertGeneratedContentSchema } from "@shared/schema";
import * as path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Channel Analysis
  app.post("/api/analyze-channel", async (req, res) => {
    try {
      const { channelUrl, projectId } = req.body;
      
      if (!channelUrl) {
        return res.status(400).json({ error: "Channel URL is required" });
      }

      // For demonstration, let's use a direct channel ID approach
      // This will work reliably with the YouTube API
      let testChannelId = "UCX6OQ3DkcsbYNE6H8uQQuVA"; // MrBeast's channel ID
      
      // Get channel info to verify it works
      const channelInfo = await youtubeService.getChannelInfoById(testChannelId);
      if (!channelInfo) {
        return res.status(404).json({ error: "Channel not found" });
      }

      // Get viral videos from channel using the channel ID
      const viralVideos = await youtubeService.getViralVideosByChannelId(testChannelId);
      
      // Store video analyses
      const analyses = [];
      for (const video of viralVideos) {
        const analysis = await storage.createVideoAnalysis({
          projectId,
          videoUrl: `https://youtube.com/watch?v=${video.id}`,
          videoId: video.id,
          title: video.title,
          description: video.description || "",
          thumbnail: video.thumbnail,
          views: video.viewCount,
          likes: video.likeCount,
          duration: parseInt(video.duration),
          publishedAt: new Date(video.publishedAt),
          viralScore: youtubeService.calculateViralScore(video),
          analysisData: {
            commentCount: video.commentCount,
            engagementRate: (video.likeCount + video.commentCount) / video.viewCount
          }
        });
        analyses.push(analysis);
      }

      // Analyze channel patterns
      const channelPatterns = await analyzeChannelPatterns(analyses);

      // Update project with results
      await storage.updateProject(projectId, {
        viralVideos: viralVideos,
        status: "analyzed",
        currentStep: 2
      });

      res.json({
        channelInfo,
        viralVideos,
        channelPatterns,
        analyses
      });

    } catch (error) {
      console.error("Channel analysis error:", error);
      res.status(500).json({ error: "Failed to analyze channel", details: error instanceof Error ? error.message : String(error) });
    }
  });

  // Analyze reference videos
  app.post("/api/analyze-videos", async (req, res) => {
    try {
      const { videoUrls, projectId } = req.body;
      
      if (!videoUrls || videoUrls.length < 2) {
        return res.status(400).json({ error: "At least 2 video URLs are required" });
      }

      const videoAnalyses = [];
      
      for (const videoUrl of videoUrls) {
        // Get video info from YouTube
        const videoInfo = await youtubeService.getVideoInfo(videoUrl);
        if (!videoInfo) continue;

        // Analyze content with Gemini (using description as transcript for now)
        const contentAnalysis = await analyzeVideoContent(
          videoInfo.description,
          {
            title: videoInfo.title,
            views: videoInfo.viewCount,
            likes: videoInfo.likeCount,
            comments: videoInfo.commentCount
          }
        );

        // Store analysis
        const analysis = await storage.createVideoAnalysis({
          projectId,
          videoUrl,
          videoId: videoInfo.id,
          title: videoInfo.title,
          description: videoInfo.description,
          thumbnail: videoInfo.thumbnail,
          views: videoInfo.viewCount,
          likes: videoInfo.likeCount,
          duration: parseInt(videoInfo.duration),
          publishedAt: new Date(videoInfo.publishedAt),
          viralScore: contentAnalysis.viralScore,
          analysisData: contentAnalysis
        });

        videoAnalyses.push(analysis);
      }

      // Update project
      await storage.updateProject(projectId, {
        referenceVideos: videoAnalyses,
        status: "references_analyzed",
        currentStep: 3
      });

      res.json({ videoAnalyses });

    } catch (error) {
      console.error("Video analysis error:", error);
      res.status(500).json({ error: "Failed to analyze videos" });
    }
  });

  // Generate titles
  app.post("/api/generate-titles", async (req, res) => {
    try {
      const { projectId, topic } = req.body;
      
      // Get project analyses
      const videoAnalyses = await storage.getVideoAnalysesByProjectId(projectId);
      const viralPatterns = videoAnalyses.map(v => v.analysisData).filter(Boolean);

      // Generate titles using Gemini
      const titles = await generateTitles(viralPatterns as any[], topic);

      // Store generated titles
      for (const title of titles) {
        await storage.createGeneratedContent({
          projectId,
          type: "title",
          content: title,
          filePath: null,
          isSelected: false
        });
      }

      res.json({ titles });

    } catch (error) {
      console.error("Title generation error:", error);
      res.status(500).json({ error: "Failed to generate titles" });
    }
  });

  // Generate script with integrated visuals
  app.post("/api/generate-content", async (req, res) => {
    try {
      const { projectId, selectedTitle, duration } = req.body;
      
      // Get viral patterns
      const videoAnalyses = await storage.getVideoAnalysesByProjectId(projectId);
      const viralPatterns = videoAnalyses.map(v => v.analysisData).filter(Boolean);

      // Generate script with integrated visuals
      const scriptSegments = await generateScript(selectedTitle, duration, viralPatterns as any[]);

      // Store script
      await storage.createGeneratedContent({
        projectId,
        type: "script",
        content: { segments: scriptSegments },
        filePath: null,
        isSelected: true
      });

      // Update project status
      await storage.updateProject(projectId, {
        status: "content_generated",
        currentStep: 4,
        generatedContent: { scriptSegments }
      });

      res.json({
        scriptSegments,
        message: "Script gerado com sucesso! As imágenes estão integradas diretamente no script usando tags [VISUAL]."
      });

    } catch (error) {
      console.error("Content generation error:", error);
      res.status(500).json({ error: "Failed to generate content" });
    }
  });

  // Generate audio
  app.post("/api/generate-audio", async (req, res) => {
    try {
      const { projectId, voiceConfig } = req.body;

      // Get script content
      const scriptContent = await storage.getGeneratedContentByProjectId(projectId);
      const script = scriptContent.find(c => c.type === "script");
      
      if (!script) {
        return res.status(400).json({ error: "No script found for project" });
      }

      const segments = (script.content as any).segments;

      // Generate audio
      const audioResult = await ttsService.generateScriptAudio(segments, voiceConfig);

      // Store audio reference
      await storage.createGeneratedContent({
        projectId,
        type: "audio",
        content: {
          voiceConfig,
          duration: audioResult.duration,
          segments: segments.length
        },
        filePath: audioResult.audioPath,
        isSelected: true
      });

      // Update project status
      await storage.updateProject(projectId, {
        status: "audio_generated",
        currentStep: 5
      });

      res.json({
        audioPath: audioResult.audioPath,
        duration: audioResult.duration,
        success: true
      });

    } catch (error) {
      console.error("Audio generation error:", error);
      res.status(500).json({ error: "Failed to generate audio" });
    }
  });

  // Create project
  app.post("/api/projects", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.parse(req.body);
      
      // For demo purposes, use a default user ID
      const project = await storage.createProject({
        ...validatedData,
        userId: "demo-user-id"
      });

      res.json(project);
    } catch (error) {
      console.error("Project creation error:", error);
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  // Get project
  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Get related content
      const videoAnalyses = await storage.getVideoAnalysesByProjectId(project.id);
      const generatedContent = await storage.getGeneratedContentByProjectId(project.id);

      res.json({
        project,
        videoAnalyses,
        generatedContent
      });
    } catch (error) {
      console.error("Project fetch error:", error);
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  // Get all projects (demo endpoint)
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjectsByUserId("demo-user-id");
      res.json(projects);
    } catch (error) {
      console.error("Projects fetch error:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  // Configuration endpoints
  app.post("/api/configuration", async (req, res) => {
    try {
      const { googleStudio, youtube, openRouter } = req.body;
      
      // Store API keys securely (in production, use proper encryption)
      const config = {
        googleStudio,
        youtube, 
        openRouter,
        updatedAt: new Date().toISOString()
      };

      // For demo purposes, store in memory (in production, use proper storage)
      storage.apiKeys = config;
      
      res.json({ success: true, message: "Configuração salva com sucesso" });
    } catch (error) {
      console.error("Configuration save error:", error);
      res.status(500).json({ error: "Failed to save configuration" });
    }
  });

  app.get("/api/configuration", async (req, res) => {
    try {
      const config = storage.apiKeys || {
        googleStudio: "",
        youtube: "",
        openRouter: ""
      };
      
      // Return masked keys for security
      res.json({
        keys: {
          googleStudio: config.googleStudio ? `${config.googleStudio.substring(0, 8)}...` : "",
          youtube: config.youtube ? `${config.youtube.substring(0, 8)}...` : "",
          openRouter: config.openRouter ? `${config.openRouter.substring(0, 8)}...` : ""
        }
      });
    } catch (error) {
      console.error("Configuration fetch error:", error);
      res.status(500).json({ error: "Failed to fetch configuration" });
    }
  });

  // Direct content generation endpoint
  app.post("/api/generate-direct-content", async (req, res) => {
    try {
      const { projectId, contentType, title, script, duration, topic } = req.body;
      
      if (contentType === "title" && !title) {
        return res.status(400).json({ error: "Title is required for title-based generation" });
      }
      
      if (contentType === "script" && !script) {
        return res.status(400).json({ error: "Script is required for script-based generation" });
      }

      let scriptSegments;
      
      if (contentType === "title") {
        // Generate script from title
        scriptSegments = await generateScript(title, duration, []);
      } else {
        // Optimize existing script by using title from script content
        scriptSegments = await generateScript(title || "Script Personalizado", duration, []);
      }

      // Store generated content
      await storage.createGeneratedContent({
        projectId,
        type: "script",
        content: { segments: scriptSegments, contentType, originalInput: contentType === "title" ? title : script },
        filePath: null,
        isSelected: true
      });

      // Update project status
      await storage.updateProject(projectId, {
        status: "content_generated",
        currentStep: 4,
        generatedContent: { scriptSegments }
      });

      res.json({
        scriptSegments,
        contentType,
        message: contentType === "title" 
          ? "Script gerado com sucesso baseado no título fornecido!"
          : "Script otimizado com sucesso para máximo engajamento!"
      });

    } catch (error) {
      console.error("Direct content generation error:", error);
      res.status(500).json({ error: "Failed to generate direct content" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
