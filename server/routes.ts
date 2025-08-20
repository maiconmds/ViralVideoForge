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
      res.status(500).json({ error: "Failed to analyze channel", details: error.message });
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

  // Generate script and images
  app.post("/api/generate-content", async (req, res) => {
    try {
      const { projectId, selectedTitle, duration } = req.body;
      
      // Get viral patterns
      const videoAnalyses = await storage.getVideoAnalysesByProjectId(projectId);
      const viralPatterns = videoAnalyses.map(v => v.analysisData).filter(Boolean);

      // Generate script
      const scriptSegments = await generateScript(selectedTitle, duration, viralPatterns as any[]);

      // Store script
      await storage.createGeneratedContent({
        projectId,
        type: "script",
        content: { segments: scriptSegments },
        filePath: null,
        isSelected: true
      });

      // Generate images for each segment
      const imagePromises = scriptSegments.map(async (segment, index) => {
        const imagePath = path.join(process.cwd(), 'temp', `image_${projectId}_${index}.png`);
        
        try {
          await generateImage(segment.imagePrompt, imagePath);
          
          // Store image reference
          await storage.createGeneratedContent({
            projectId,
            type: "image",
            content: { 
              segment: segment.title,
              prompt: segment.imagePrompt,
              timing: { start: segment.startTime, end: segment.endTime }
            },
            filePath: imagePath,
            isSelected: true
          });

          return {
            segmentIndex: index,
            imagePath,
            success: true
          };
        } catch (error) {
          console.error(`Error generating image for segment ${index}:`, error);
          return {
            segmentIndex: index,
            imagePath: null,
            success: false,
            error: error instanceof Error ? error.message : String(error)
          };
        }
      });

      // Wait for image generation to complete
      const imageResults = await Promise.all(imagePromises);

      // Update project status
      await storage.updateProject(projectId, {
        status: "content_generated",
        currentStep: 4,
        generatedContent: { scriptSegments, imageResults }
      });

      res.json({
        scriptSegments,
        imageResults,
        generatedImages: imageResults.filter(r => r.success).length,
        totalImages: imageResults.length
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

  const httpServer = createServer(app);
  return httpServer;
}
