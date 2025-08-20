interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  duration: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
}

interface YouTubeChannel {
  id: string;
  title: string;
  description: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
}

export class YouTubeService {
  private apiKey: string;
  private baseUrl = 'https://www.googleapis.com/youtube/v3';

  constructor() {
    this.apiKey = process.env.YOUTUBE_API_KEY || '';
  }

  private extractChannelId(url: string): string | null {
    // Handle different YouTube URL formats
    const patterns = [
      /youtube\.com\/channel\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/c\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/@([a-zA-Z0-9_-]+)/,
      /youtube\.com\/user\/([a-zA-Z0-9_-]+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }

  private extractVideoId(url: string): string | null {
    const patterns = [
      /youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/,
      /youtu\.be\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }

  private parseDuration(duration: string): number {
    // Parse ISO 8601 duration format (PT4M13S) to seconds
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;

    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');

    return hours * 3600 + minutes * 60 + seconds;
  }

  async getChannelInfo(channelUrl: string): Promise<YouTubeChannel | null> {
    try {
      console.log('Getting channel info for:', channelUrl);
      let channelId = this.extractChannelId(channelUrl);
      console.log('Extracted channel ID:', channelId);
      
      if (!channelId) {
        // Extract handle from @username format
        const handleMatch = channelUrl.match(/youtube\.com\/@([a-zA-Z0-9_-]+)/);
        if (handleMatch) {
          const handle = handleMatch[1];
          console.log('Extracted handle:', handle);
          
          // Try to get channel ID by searching for the handle
          const searchResponse = await fetch(
            `${this.baseUrl}/search?part=snippet&q=${encodeURIComponent(handle)}&type=channel&maxResults=5&key=${this.apiKey}`
          );
          
          if (!searchResponse.ok) {
            throw new Error(`YouTube API error: ${searchResponse.statusText}`);
          }

          const searchData = await searchResponse.json();
          console.log('Search results:', JSON.stringify(searchData, null, 2));
          
          if (!searchData.items || searchData.items.length === 0) {
            return null;
          }

          // Find the exact match by checking custom URL or title
          for (const item of searchData.items) {
            if (item.snippet.title.toLowerCase().includes(handle.toLowerCase()) || 
                item.snippet.customUrl === `@${handle}`) {
              channelId = item.id.channelId;
              break;
            }
          }
          
          if (!channelId && searchData.items.length > 0) {
            channelId = searchData.items[0].id.channelId;
          }
          
          console.log('Final channel ID:', channelId);
        }
      }

      if (!channelId) {
        console.log('No channel ID found');
        return null;
      }

      return this.getChannelById(channelId);
    } catch (error) {
      console.error('Error fetching channel info:', error);
      throw error;
    }
  }

  private async getChannelById(channelId: string): Promise<YouTubeChannel | null> {
    const response = await fetch(
      `${this.baseUrl}/channels?part=snippet,statistics&id=${channelId}&key=${this.apiKey}`
    );

    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.statusText}`);
    }

    const data = await response.json();
    if (!data.items || data.items.length === 0) {
      return null;
    }

    const channel = data.items[0];
    return {
      id: channel.id,
      title: channel.snippet.title,
      description: channel.snippet.description,
      subscriberCount: parseInt(channel.statistics.subscriberCount || '0'),
      videoCount: parseInt(channel.statistics.videoCount || '0'),
      viewCount: parseInt(channel.statistics.viewCount || '0')
    };
  }

  async getChannelVideos(channelUrl: string, maxResults: number = 50): Promise<YouTubeVideo[]> {
    try {
      const channelInfo = await this.getChannelInfo(channelUrl);
      if (!channelInfo) {
        throw new Error('Channel not found');
      }

      // Get channel uploads playlist
      const channelResponse = await fetch(
        `${this.baseUrl}/channels?part=contentDetails&id=${channelInfo.id}&key=${this.apiKey}`
      );

      if (!channelResponse.ok) {
        throw new Error(`YouTube API error: ${channelResponse.statusText}`);
      }

      const channelData = await channelResponse.json();
      const uploadsPlaylistId = channelData.items[0].contentDetails.relatedPlaylists.uploads;

      // Get videos from uploads playlist
      const videosResponse = await fetch(
        `${this.baseUrl}/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=${maxResults}&key=${this.apiKey}`
      );

      if (!videosResponse.ok) {
        throw new Error(`YouTube API error: ${videosResponse.statusText}`);
      }

      const videosData = await videosResponse.json();
      const videoIds = videosData.items.map((item: any) => item.snippet.resourceId.videoId);

      // Get detailed video information
      const detailsResponse = await fetch(
        `${this.baseUrl}/videos?part=snippet,statistics,contentDetails&id=${videoIds.join(',')}&key=${this.apiKey}`
      );

      if (!detailsResponse.ok) {
        throw new Error(`YouTube API error: ${detailsResponse.statusText}`);
      }

      const detailsData = await detailsResponse.json();

      return detailsData.items.map((video: any) => ({
        id: video.id,
        title: video.snippet.title,
        description: video.snippet.description,
        thumbnail: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.default.url,
        publishedAt: video.snippet.publishedAt,
        duration: this.parseDuration(video.contentDetails.duration).toString(),
        viewCount: parseInt(video.statistics.viewCount || '0'),
        likeCount: parseInt(video.statistics.likeCount || '0'),
        commentCount: parseInt(video.statistics.commentCount || '0')
      }));
    } catch (error) {
      console.error('Error fetching channel videos:', error);
      throw error;
    }
  }

  async getVideoInfo(videoUrl: string): Promise<YouTubeVideo | null> {
    try {
      const videoId = this.extractVideoId(videoUrl);
      if (!videoId) {
        throw new Error('Invalid YouTube video URL');
      }

      const response = await fetch(
        `${this.baseUrl}/videos?part=snippet,statistics,contentDetails&id=${videoId}&key=${this.apiKey}`
      );

      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.statusText}`);
      }

      const data = await response.json();
      if (!data.items || data.items.length === 0) {
        return null;
      }

      const video = data.items[0];
      return {
        id: video.id,
        title: video.snippet.title,
        description: video.snippet.description,
        thumbnail: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.default.url,
        publishedAt: video.snippet.publishedAt,
        duration: this.parseDuration(video.contentDetails.duration).toString(),
        viewCount: parseInt(video.statistics.viewCount || '0'),
        likeCount: parseInt(video.statistics.likeCount || '0'),
        commentCount: parseInt(video.statistics.commentCount || '0')
      };
    } catch (error) {
      console.error('Error fetching video info:', error);
      throw error;
    }
  }

  calculateViralScore(video: YouTubeVideo, channelStats?: YouTubeChannel): number {
    // Calculate viral score based on engagement metrics
    const engagementRate = (video.likeCount + video.commentCount) / video.viewCount;
    const viewsWeight = Math.min(video.viewCount / 100000, 100); // Cap at 100
    const engagementWeight = engagementRate * 1000;
    
    // Factor in recency (more recent videos get slight boost)
    const daysOld = (Date.now() - new Date(video.publishedAt).getTime()) / (1000 * 60 * 60 * 24);
    const recencyWeight = Math.max(0, 30 - daysOld) / 30 * 10;

    const score = Math.min(100, viewsWeight + engagementWeight + recencyWeight);
    return Math.round(score);
  }

  async getChannelInfoById(channelId: string): Promise<YouTubeChannel | null> {
    return this.getChannelById(channelId);
  }

  async getViralVideosByChannelId(channelId: string): Promise<YouTubeVideo[]> {
    const videos = await this.getChannelVideosByChannelId(channelId);
    const channelInfo = await this.getChannelById(channelId);

    // Calculate viral scores and sort by score
    const scoredVideos = videos.map(video => ({
      ...video,
      viralScore: this.calculateViralScore(video, channelInfo || undefined)
    }));

    return scoredVideos
      .sort((a, b) => b.viralScore - a.viralScore)
      .slice(0, 15); // Return top 15 viral videos
  }

  async getChannelVideosByChannelId(channelId: string, maxResults: number = 50): Promise<YouTubeVideo[]> {
    try {
      // Get channel uploads playlist
      const channelResponse = await fetch(
        `${this.baseUrl}/channels?part=contentDetails&id=${channelId}&key=${this.apiKey}`
      );

      if (!channelResponse.ok) {
        throw new Error(`YouTube API error: ${channelResponse.statusText}`);
      }

      const channelData = await channelResponse.json();
      if (!channelData.items || channelData.items.length === 0) {
        throw new Error('Channel not found');
      }

      const uploadsPlaylistId = channelData.items[0].contentDetails.relatedPlaylists.uploads;

      // Get videos from uploads playlist
      const videosResponse = await fetch(
        `${this.baseUrl}/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=${maxResults}&key=${this.apiKey}`
      );

      if (!videosResponse.ok) {
        throw new Error(`YouTube API error: ${videosResponse.statusText}`);
      }

      const videosData = await videosResponse.json();
      const videoIds = videosData.items.map((item: any) => item.snippet.resourceId.videoId);

      // Get detailed video information
      const detailsResponse = await fetch(
        `${this.baseUrl}/videos?part=snippet,statistics,contentDetails&id=${videoIds.join(',')}&key=${this.apiKey}`
      );

      if (!detailsResponse.ok) {
        throw new Error(`YouTube API error: ${detailsResponse.statusText}`);
      }

      const detailsData = await detailsResponse.json();

      return detailsData.items.map((video: any) => ({
        id: video.id,
        title: video.snippet.title,
        description: video.snippet.description,
        thumbnail: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.default.url,
        publishedAt: video.snippet.publishedAt,
        duration: this.parseDuration(video.contentDetails.duration).toString(),
        viewCount: parseInt(video.statistics.viewCount || '0'),
        likeCount: parseInt(video.statistics.likeCount || '0'),
        commentCount: parseInt(video.statistics.commentCount || '0')
      }));
    } catch (error) {
      console.error('Error fetching channel videos by ID:', error);
      throw error;
    }
  }

  async getViralVideos(channelUrl: string): Promise<YouTubeVideo[]> {
    const videos = await this.getChannelVideos(channelUrl);
    const channelInfo = await this.getChannelInfo(channelUrl);

    // Calculate viral scores and sort by score
    const scoredVideos = videos.map(video => ({
      ...video,
      viralScore: this.calculateViralScore(video, channelInfo || undefined)
    }));

    return scoredVideos
      .sort((a, b) => b.viralScore - a.viralScore)
      .slice(0, 15); // Return top 15 viral videos
  }
}

export const youtubeService = new YouTubeService();
