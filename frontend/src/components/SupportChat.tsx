import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { getActiveRoom, getRoomMessages, closeRoom, type ChatMessage, type ChatRoom } from '../api/chatApi';
import { io, Socket } from 'socket.io-client';
import { MessageSquare, X, Send, User, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SupportChat() {
  const { user, isAuthenticated } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [room, setRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoadingRoom, setIsLoadingRoom] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Load chat room and messages when chat is opened
  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;

    setIsLoadingRoom(true);
    getActiveRoom()
      .then((activeRoom) => {
        setRoom(activeRoom);
        // Fetch message logs
        return getRoomMessages(activeRoom.id);
      })
      .then((logs) => {
        setMessages(logs);
      })
      .catch((err) => {
        console.error('Failed to load chat history:', err);
      })
      .finally(() => {
        setIsLoadingRoom(false);
      });
  }, [isOpen, isAuthenticated]);

  // Handle Socket.IO connection
  useEffect(() => {
    if (!room || !isOpen || !isAuthenticated) {
      // Clean up socket when closed
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const token = localStorage.getItem('access_token');
    if (!token) return;

    // Connect to WebSocket namespaces
    const socket = io('http://localhost:3000', {
      auth: { token },
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected successfully, joining room:', room.id);
      socket.emit('join_room', { roomId: room.id });
    });

    socket.on('new_message', (message: ChatMessage) => {
      setMessages((prev) => {
        // Prevent duplicate local renders
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
    });

    socket.on('room_closed', () => {
      console.log('Room closed event received from socket');
      setRoom((prev) => prev ? { ...prev, status: 'closed' } : null);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [room, isOpen, isAuthenticated]);

  const handleEndChat = async () => {
    if (!room) return;
    if (window.confirm('Bạn có chắc chắn muốn kết thúc cuộc trò chuyện hỗ trợ này?')) {
      try {
        await closeRoom(room.id);
        setRoom((prev) => prev ? { ...prev, status: 'closed' } : null);
      } catch (err) {
        console.error('Failed to end chat:', err);
      }
    }
  };

  const handleReopenChat = async () => {
    setIsLoadingRoom(true);
    try {
      const activeRoom = await getActiveRoom();
      setRoom(activeRoom);
      const logs = await getRoomMessages(activeRoom.id);
      setMessages(logs);
    } catch (err) {
      console.error('Failed to reopen chat:', err);
    } finally {
      setIsLoadingRoom(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !room || !socketRef.current) return;

    // Emit message to server
    socketRef.current.emit('send_message', {
      roomId: room.id,
      content: inputText,
    });
    setInputText('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* 1. Chat Widget Window Panel */}
      {isOpen && (
        <div className="w-[340px] h-[450px] bg-[#1a1d2e] border border-white/10 rounded-2xl shadow-2xl flex flex-col mb-4 overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-[#1f2833] border-b border-white/5 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-violet-600/30 flex items-center justify-center text-violet-400 font-bold text-xs uppercase">
                  CB
                </div>
                {room && room.status === 'open' && (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#1f2833] absolute -bottom-0.5 -right-0.5 animate-pulse" />
                )}
              </div>
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">CineBook Support</h4>
                <p className="text-[10px] text-emerald-400 mt-0.5">
                  {room && room.status === 'closed' ? 'Đã đóng' : 'Nhân viên trực tuyến'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {room && room.status === 'open' && (
                <button
                  onClick={handleEndChat}
                  className="px-2 py-1 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white text-[10px] font-bold rounded-lg border border-rose-500/20 transition-all active:scale-95"
                  title="Kết thúc cuộc trò chuyện"
                >
                  Kết thúc
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/10">
            {!isAuthenticated ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-3">
                <div className="p-3 rounded-full bg-white/5 text-gray-500">
                  <User className="w-6 h-6" />
                </div>
                <p className="text-xs text-gray-400">Vui lòng đăng nhập để bắt đầu cuộc trò chuyện hỗ trợ.</p>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-violet-600/10 active:scale-95"
                >
                  Đăng Nhập Ngay
                </Link>
              </div>
            ) : isLoadingRoom ? (
              <div className="h-full flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 p-4 space-y-2">
                <MessageSquare className="w-8 h-8 text-gray-600" />
                <p className="text-xs">Xin chào! Bạn cần hỗ trợ gì? Nhập tin nhắn bên dưới để liên hệ với chúng tôi.</p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender.id === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${isMe ? 'flex-row-reverse' : ''}`}
                  >
                    {/* User initial avatar */}
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold uppercase flex-shrink-0 mt-0.5 ${
                      isMe ? 'bg-violet-600/30 text-violet-400' : 'bg-gray-700 text-gray-300'
                    }`}>
                      {isMe ? 'Tôi' : 'Sp'}
                    </div>

                    {/* Content Speech Bubble */}
                    <div className={`max-w-[70%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      isMe
                        ? 'bg-violet-600 text-white rounded-tr-none'
                        : 'bg-[#23273a] text-gray-300 rounded-tl-none border border-white/5'
                    }`}>
                      <p>{msg.content}</p>
                      <span className="block text-[8px] text-gray-500 mt-1 text-right">
                        {new Date(msg.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input Area */}
          {isAuthenticated && (
            room && room.status === 'open' ? (
              <form onSubmit={handleSendMessage} className="p-3 border-t border-white/5 bg-[#1a1d2e] flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Nhập câu hỏi của bạn..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent transition-all"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-600/40 text-white rounded-xl transition-all shadow-md shadow-violet-600/10 active:scale-95 flex items-center justify-center"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : room && room.status === 'closed' ? (
              <div className="p-3.5 border-t border-white/5 bg-[#1a1d2e] text-center text-xs text-gray-500 w-full">
                🔒 Trò chuyện đã kết thúc. Nhấp <button onClick={handleReopenChat} className="text-violet-400 hover:underline font-bold focus:outline-none cursor-pointer">vào đây</button> để bắt đầu phiên mới.
              </div>
            ) : null
          )}
        </div>
      )}

      {/* 2. Floating Circular Bubble Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center shadow-lg shadow-violet-600/35 hover:shadow-violet-600/50 transition-all duration-300 hover:rotate-6 active:scale-95"
        title="Trò chuyện hỗ trợ"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <MessageCircle className="w-5.5 h-5.5 fill-white/10" />
        )}
      </button>
    </div>
  );
}
