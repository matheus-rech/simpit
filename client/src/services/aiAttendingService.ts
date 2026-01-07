export type MessageType = 'info' | 'warning' | 'danger' | 'success' | 'praise' | 'correction';

export interface CoachingMessage {
  id: string;
  type: MessageType;
  text: string;
  timestamp: number;
}

export interface CoachingContext {
  depth: number;
  scopeAngle: number;
  vitals: {
    heartRate: number;
    systolicBP: number;
    diastolicBP: number;
    bloodLoss: number;
    spO2: number;
  };
  currentObjective: string;
  collisionType: string | null;
  collisionSeverity: string | null;
  levelId: number;
  timeElapsed: number;
}

export interface AnatomyInfo {
  name: string;
  description: string;
  clinicalPearl: string;
  dangerLevel: 'low' | 'moderate' | 'high' | 'critical';
}

class AIAttendingService {
  private conversationHistory: CoachingMessage[];
  private lastRequestTime: number;
  private messageCount: number;
  private isRequesting: boolean;

  constructor() {
    this.conversationHistory = [];
    this.lastRequestTime = 0;
    this.messageCount = 0;
    this.isRequesting = false;
  }

  async getCoaching(context: CoachingContext): Promise<CoachingMessage | null> {
    const now = Date.now();
    
    if (now - this.lastRequestTime < 5000 || this.isRequesting) {
      return null;
    }

    this.isRequesting = true;
    this.lastRequestTime = now;

    try {
      const response = await fetch('/api/coaching', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(context)
      });

      if (!response.ok) {
        this.isRequesting = false;
        return null;
      }

      const data = await response.json();
      
      const message: CoachingMessage = {
        id: `msg-${this.messageCount++}`,
        type: data.type || 'info',
        text: data.message,
        timestamp: now
      };

      this.conversationHistory.push(message);
      this.isRequesting = false;
      return message;

    } catch (error) {
      console.error('Coaching API error:', error);
      this.isRequesting = false;
      return null;
    }
  }

  async getAnatomyInfo(structureId: string): Promise<AnatomyInfo | null> {
    try {
      const response = await fetch(`/api/anatomy/${structureId}`);
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('Anatomy API error:', error);
      return null;
    }
  }

  getConversationHistory(): CoachingMessage[] {
    return [...this.conversationHistory];
  }

  resetConversation(): void {
    this.conversationHistory = [];
    this.lastRequestTime = 0;
    this.isRequesting = false;
  }
}

export const aiAttendingService = new AIAttendingService();
