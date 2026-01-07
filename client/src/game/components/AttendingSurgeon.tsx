import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CoachingMessage, MessageType } from '@/services/aiAttendingService';
import { Info, AlertTriangle, ThumbsUp, AlertCircle, User } from 'lucide-react';
import { useEffect, useRef } from 'react';

const MESSAGE_STYLES: Record<MessageType, { bg: string; border: string; icon: React.ReactNode }> = {
  info: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    icon: <Info size={16} className="text-blue-400" />
  },
  warning: {
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/30',
    icon: <AlertTriangle size={16} className="text-yellow-400" />
  },
  danger: {
    bg: 'bg-red-500/20',
    border: 'border-red-500/50',
    icon: <AlertTriangle size={16} className="text-red-400" />
  },
  success: {
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
    icon: <ThumbsUp size={16} className="text-green-400" />
  },
  praise: {
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
    icon: <ThumbsUp size={16} className="text-green-400" />
  },
  correction: {
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30',
    icon: <AlertCircle size={16} className="text-orange-400" />
  }
};

interface MessageBubbleProps {
  message: CoachingMessage;
}

function MessageBubble({ message }: MessageBubbleProps) {
  const style = MESSAGE_STYLES[message.type] || MESSAGE_STYLES.info;
  
  return (
    <div className={`p-3 rounded-lg border ${style.bg} ${style.border} animate-fade-in`}>
      <div className="flex items-start gap-2">
        {style.icon}
        <p className="text-sm text-slate-200 leading-relaxed">{message.text}</p>
      </div>
    </div>
  );
}

export function AttendingSurgeon() {
  const coachingMessages = useNeuroSim((state) => state.coachingMessages);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [coachingMessages]);

  return (
    <div className="glass-panel p-4 rounded-xl flex flex-col h-full max-h-80">
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-700">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
          <User size={20} className="text-white" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Dr. Sarah Chen</h3>
          <p className="text-xs text-slate-400">Attending Neurosurgeon</p>
        </div>
      </div>

      <ScrollArea className="flex-1 pr-2" ref={scrollRef}>
        <div className="space-y-3">
          {coachingMessages.length === 0 ? (
            <div className="text-center text-slate-500 text-sm py-4">
              Awaiting your first move...
            </div>
          ) : (
            coachingMessages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
