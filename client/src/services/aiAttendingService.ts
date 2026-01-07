export type MessageType = 'info' | 'warning' | 'praise' | 'correction';

export interface CoachingMessage {
  id: string;
  type: MessageType;
  text: string;
  timestamp: number;
}

export interface CoachingContext {
  depth: number;
  collision: { type: string; severity: string } | null;
  timeElapsed: number;
  objectives: { id: string; completed: boolean }[];
  confidence: number;
  tremorLevel: number;
}

const COACHING_RESPONSES: Record<string, CoachingMessage[]> = {
  start: [
    { id: 'start-1', type: 'info', text: 'Good. Begin your approach slowly and methodically.', timestamp: 0 },
    { id: 'start-2', type: 'info', text: 'Remember: visualization before advancement.', timestamp: 0 },
  ],
  progress: [
    { id: 'prog-1', type: 'praise', text: 'Good progress. Keep your movements controlled.', timestamp: 0 },
    { id: 'prog-2', type: 'info', text: 'Maintain your current trajectory.', timestamp: 0 },
    { id: 'prog-3', type: 'praise', text: 'Excellent scope control. Continue.', timestamp: 0 },
  ],
  depth_warning: [
    { id: 'depth-1', type: 'warning', text: 'Watch your depth. You\'re approaching critical structures.', timestamp: 0 },
    { id: 'depth-2', type: 'correction', text: 'Slow down. Verify your position before advancing.', timestamp: 0 },
  ],
  tremor: [
    { id: 'trem-1', type: 'correction', text: 'I\'m seeing some tremor. Take a breath and steady your hand.', timestamp: 0 },
    { id: 'trem-2', type: 'warning', text: 'Your movements are unstable. Pause and reposition.', timestamp: 0 },
  ],
  minor_collision: [
    { id: 'minor-1', type: 'correction', text: 'Minor contact. Adjust your angle slightly.', timestamp: 0 },
    { id: 'minor-2', type: 'info', text: 'Watch the mucosa. Small adjustments only.', timestamp: 0 },
  ],
  moderate_collision: [
    { id: 'mod-1', type: 'warning', text: 'That\'s concerning. Pull back and reassess.', timestamp: 0 },
    { id: 'mod-2', type: 'correction', text: 'You\'ve touched a sensitive structure. Be more careful.', timestamp: 0 },
  ],
  severe_collision: [
    { id: 'sev-1', type: 'warning', text: 'STOP. You\'ve caused significant trauma. This is a serious error.', timestamp: 0 },
    { id: 'sev-2', type: 'warning', text: 'Critical injury. We need to manage this complication.', timestamp: 0 },
  ],
  fatal_collision: [
    { id: 'fatal-1', type: 'warning', text: 'CATASTROPHIC ERROR. Carotid artery injury. Emergency protocol initiated.', timestamp: 0 },
  ],
  objective_complete: [
    { id: 'obj-1', type: 'praise', text: 'Well done. Objective achieved. Proceed to the next step.', timestamp: 0 },
    { id: 'obj-2', type: 'praise', text: 'Excellent work on that objective.', timestamp: 0 },
  ],
  sphenoid_reached: [
    { id: 'sphen-1', type: 'praise', text: 'Good. You\'ve reached the sphenoid sinus. Now identify the ostium.', timestamp: 0 },
  ],
  ostium_identified: [
    { id: 'ost-1', type: 'praise', text: 'Excellent visualization of the sphenoid ostium. Textbook approach.', timestamp: 0 },
  ],
  time_warning: [
    { id: 'time-1', type: 'warning', text: 'Time is a factor. Maintain efficiency without sacrificing safety.', timestamp: 0 },
  ],
  near_carotid: [
    { id: 'car-1', type: 'warning', text: 'CAUTION: You are very close to the carotid artery. Extreme care required.', timestamp: 0 },
  ],
};

class AIAttendingService {
  private conversationHistory: CoachingMessage[];
  private lastMessageTime: number;
  private messageCount: number;

  constructor() {
    this.conversationHistory = [];
    this.lastMessageTime = 0;
    this.messageCount = 0;
  }

  getCoaching(context: CoachingContext): CoachingMessage | null {
    const now = Date.now();
    const timeSinceLastMessage = now - this.lastMessageTime;
    
    if (timeSinceLastMessage < 5000) {
      return null;
    }

    let category = 'progress';

    if (context.collision) {
      switch (context.collision.severity) {
        case 'fatal':
          category = 'fatal_collision';
          break;
        case 'severe':
          category = 'severe_collision';
          break;
        case 'moderate':
          category = 'moderate_collision';
          break;
        case 'minor':
          category = 'minor_collision';
          break;
      }
    } else if (context.confidence < 0.6 || context.tremorLevel > 1.5) {
      category = 'tremor';
    } else if (context.depth > 8) {
      category = 'depth_warning';
    } else if (context.timeElapsed > 90) {
      category = 'time_warning';
    } else if (this.conversationHistory.length === 0) {
      category = 'start';
    }

    const responses = COACHING_RESPONSES[category] || COACHING_RESPONSES.progress;
    const response = responses[Math.floor(Math.random() * responses.length)];

    const message: CoachingMessage = {
      ...response,
      id: `msg-${this.messageCount++}`,
      timestamp: now
    };

    this.conversationHistory.push(message);
    this.lastMessageTime = now;

    return message;
  }

  getObjectiveCoaching(objectiveId: string): CoachingMessage {
    let responses: CoachingMessage[];

    switch (objectiveId) {
      case 'reach_sphenoid':
        responses = COACHING_RESPONSES.sphenoid_reached;
        break;
      case 'identify_ostium':
        responses = COACHING_RESPONSES.ostium_identified;
        break;
      default:
        responses = COACHING_RESPONSES.objective_complete;
    }

    const response = responses[Math.floor(Math.random() * responses.length)];
    const message: CoachingMessage = {
      ...response,
      id: `msg-${this.messageCount++}`,
      timestamp: Date.now()
    };

    this.conversationHistory.push(message);
    return message;
  }

  getConversationHistory(): CoachingMessage[] {
    return [...this.conversationHistory];
  }

  resetConversation(): void {
    this.conversationHistory = [];
    this.lastMessageTime = 0;
  }
}

export const aiAttendingService = new AIAttendingService();
