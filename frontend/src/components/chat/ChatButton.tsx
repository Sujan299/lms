import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import type { Leave } from '../../utils/types';

interface ChatButtonProps {
  leave: Leave;
  authorityId?: string;
  authorityName?: string;
  onChatClick: () => void;
  className?: string;
}

const ChatButton: React.FC<ChatButtonProps> = ({ 
  // leave, 
  // authorityId, 
  // authorityName,
  onChatClick,
  className = "" 
}) => {
  return (
    <button
      onClick={onChatClick}
      className={`flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition font-semibold ${className}`}
      title="Request chat with authority"
    >
      <ChatBubbleLeftRightIcon className="w-5 h-5" />
      <span>Chat</span>
    </button>
  );
};

export default ChatButton;

