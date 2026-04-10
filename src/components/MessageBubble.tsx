import type { ChatMessage } from '../types';
import { RecommendationCard } from './RecommendationCard';

interface MessageBubbleProps {
  message: ChatMessage;
}

function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`max-w-[75%] rounded-xl px-3.5 py-2.5 text-[15px] leading-[1.45] break-words ${
        isUser
          ? 'self-end bg-accent text-white rounded-br-sm'
          : 'self-start bg-surface text-text-heading rounded-bl-sm'
      }`}
    >
      <div>{message.content}</div>
      {message.recommendations && message.recommendations.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {message.recommendations.map((rec) => (
            <RecommendationCard key={rec.productId} recommendation={rec} />
          ))}
        </div>
      )}
      <time
        className={`mt-1 block text-[11px] opacity-70 ${isUser ? 'text-right text-white/80' : ''}`}
        dateTime={message.timestamp.toISOString()}
      >
        {formatTimestamp(message.timestamp)}
      </time>
    </div>
  );
}
