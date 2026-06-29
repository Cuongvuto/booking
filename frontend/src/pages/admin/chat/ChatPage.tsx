import { useEffect, useRef, useState } from 'react';
import { getAllRooms, getRoomMessages, closeRoom, type ChatRoom, type ChatMessage } from '../../../api/chatApi';
import { io, Socket } from 'socket.io-client';
import { MessageSquare, Send, CheckCircle2, User, HelpCircle } from 'lucide-react';
import { toast } from 'react-toastify';

export default function ChatPage() {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 1. Fetch all rooms on load
  const loadRooms = async () => {
    setIsLoadingRooms(true);
    try {
      const allRooms = await getAllRooms();
      setRooms(allRooms);
    } catch (err) {
      toast.error('Không thể tải danh sách phòng hỗ trợ');
    } finally {
      setIsLoadingRooms(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  // 2. Connect general admin tracker for real-time room list updates
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    const trackerSocket = io('http://localhost:3000', {
      auth: { token },
    });

    trackerSocket.on('connect', () => {
      console.log('Admin general room tracker socket connected');
    });

    trackerSocket.on('room_updated', () => {
      // Re-query rooms list to update last modified or status in real time
      loadRooms();
    });

    return () => {
      trackerSocket.disconnect();
    };
  }, []);

  // 3. Connect to specific room socket when selected
  useEffect(() => {
    if (!selectedRoom) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const token = localStorage.getItem('access_token');
    if (!token) return;

    setIsLoadingMessages(true);
    // Fetch logs first
    getRoomMessages(selectedRoom.id)
      .then((logs) => {
        setMessages(logs);
      })
      .catch(() => {
        toast.error('Không thể tải lịch sử tin nhắn');
      })
      .finally(() => {
        setIsLoadingMessages(false);
      });

    // Establish specific connection
    const socket = io('http://localhost:3000', {
      auth: { token },
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_room', { roomId: selectedRoom.id });
    });

    socket.on('new_message', (message: ChatMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [selectedRoom]);

  // Reply message
  const handleReplyMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedRoom || !socketRef.current) return;

    socketRef.current.emit('send_message', {
      roomId: selectedRoom.id,
      content: inputText,
    });
    setInputText('');
  };

  // Close / Resolve ticket
  const handleResolveChat = async () => {
    if (!selectedRoom) return;

    try {
      await closeRoom(selectedRoom.id);
      toast.success('Cuộc hội thoại đã được giải quyết!');
      
      // Update local state
      setRooms((prev) =>
        prev.map((r) => (r.id === selectedRoom.id ? { ...r, status: 'closed' as const } : r))
      );
      setSelectedRoom((prev) => (prev ? { ...prev, status: 'closed' as const } : null));
    } catch (err) {
      toast.error('Giải quyết cuộc hội thoại thất bại');
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex bg-[#1a1d2e]/40 border border-white/10 rounded-2xl overflow-hidden">
      {/* Left Column: Support Sessions List */}
      <div className="w-80 border-r border-white/10 bg-[#1a1d2e]/30 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-white/10">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-violet-400" />
            Hộp Thư Hỗ Trợ
          </h2>
          <p className="text-[10px] text-gray-500 mt-1">Danh sách các cuộc trò chuyện của khách hàng</p>
        </div>

        {/* Sessions scroll container */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
          {isLoadingRooms && rooms.length === 0 ? (
            <div className="flex items-center justify-center py-10">
              <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="text-center py-10 text-gray-500 text-xs">
              <HelpCircle className="w-6 h-6 mx-auto mb-2 text-gray-600" />
              Chưa có cuộc hội thoại nào.
            </div>
          ) : (
            rooms.map((r) => {
              const isSelected = selectedRoom?.id === r.id;
              const isClosed = r.status === 'closed';

              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRoom(r)}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between border ${
                    isSelected
                      ? 'bg-violet-600/20 border-violet-500/30 text-white'
                      : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold truncate">{r.client?.email ?? 'Khách ẩn danh'}</p>
                    <p className="text-[9px] text-gray-500 mt-1">
                      Mở ngày: {new Date(r.created_at).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                  {/* Status badge */}
                  <div>
                    {isClosed ? (
                      <span className="px-2 py-0.5 rounded text-[8px] bg-white/10 text-gray-400">
                        Đã đóng
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[8px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 animate-pulse">
                        Cần hỗ trợ
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Chat Room Detail logs */}
      <div className="flex-1 flex flex-col bg-black/10">
        {selectedRoom ? (
          <>
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/10 bg-[#1f2833]/25 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-violet-400" />
                  {selectedRoom.client?.email}
                </h3>
                <p className="text-[10px] text-gray-500 mt-1">
                  Trạng thái phòng: {selectedRoom.status === 'closed' ? 'Đã đóng' : 'Đang mở (Trực tuyến)'}
                </p>
              </div>

              {/* Close session button */}
              {selectedRoom.status === 'open' && (
                <button
                  onClick={handleResolveChat}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white text-xs font-bold transition-all border border-rose-500/20 active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Đóng cuộc trò chuyện
                </button>
              )}
            </div>

            {/* Messages body logs */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {isLoadingMessages ? (
                <div className="h-full flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 space-y-2">
                  <p className="text-xs">Chưa có tin nhắn trong cuộc hội thoại này.</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isClient = msg.sender.role === 'client';
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-3 ${!isClient ? 'flex-row-reverse' : ''}`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold uppercase flex-shrink-0 mt-0.5 ${
                        isClient ? 'bg-gray-700 text-gray-300' : 'bg-violet-600/30 text-violet-400 border border-violet-500/20'
                      }`}>
                        {isClient ? 'Kh' : 'Ad'}
                      </div>

                      {/* Bubble */}
                      <div className={`max-w-[60%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        isClient
                          ? 'bg-[#23273a] text-gray-300 rounded-tl-none border border-white/5'
                          : 'bg-violet-600 text-white rounded-tr-none shadow-md shadow-violet-600/10'
                      }`}>
                        <p>{msg.content}</p>
                        <span className="block text-[8px] text-gray-500 mt-1.5 text-right">
                          {new Date(msg.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Composer */}
            {selectedRoom.status === 'open' ? (
              <form onSubmit={handleReplyMessage} className="p-4 border-t border-white/10 bg-[#1a1d2e]/60 flex gap-3">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Nhập câu trả lời hỗ trợ..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-transparent transition-all"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-600/40 text-white rounded-xl font-bold text-xs transition-all shadow-md shadow-violet-600/10 active:scale-95 flex items-center justify-center gap-1.5"
                >
                  Gửi đi
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <div className="p-4 border-t border-white/10 bg-white/5 text-center text-xs text-gray-500">
                🔒 Cuộc hội thoại đã được đóng lại. Không thể gửi thêm tin nhắn.
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-500 space-y-3">
            <div className="p-4 rounded-full bg-white/5 text-gray-600">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-sm text-white">Chưa Chọn Phòng Hỗ Trợ</h3>
            <p className="text-xs max-w-sm">Chọn một khách hàng cần hỗ trợ từ danh mục bên trái để bắt đầu nhắn tin trực tuyến.</p>
          </div>
        )}
      </div>
    </div>
  );
}
