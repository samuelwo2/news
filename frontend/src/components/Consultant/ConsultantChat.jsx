import React, { useState, useEffect, useRef } from 'react';
import { FaHeadset, FaPaperPlane, FaUserCircle, FaRobot, FaComments, FaSmile, FaPaperclip, FaTimes } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const ConsultantChat = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [consultants, setConsultants] = useState([]);
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { user } = useAuth();

  // Quick reply options
  const quickReplies = [
    { text: "Giá dịch vụ?", response: "Dịch vụ của chúng tôi từ 150.000đ - 500.000đ. Bạn muốn biết chi tiết dịch vụ nào ạ?" },
    { text: "Đặt lịch", response: "Bạn có thể đặt lịch qua website hoặc gọi hotline 1900xxxx. Bạn cần hỗ trợ đặt lịch không ạ?" },
    { text: "Giờ làm việc", response: "Chúng tôi làm việc từ 9h - 20h các ngày trong tuần, kể cả thứ 7 và chủ nhật ạ." },
    { text: "Ưu đãi", response: "Hiện tại chúng tôi có chương trình giảm 10% cho khách hàng đặt lịch online. Bạn quan tâm không ạ?" },
    { text: "Hủy lịch", response: "Bạn có thể hủy lịch trước 2 tiếng. Vui lòng cung cấp mã đặt lịch để tôi hỗ trợ ạ." },
    { text: "Vị trí salon", response: "Salon của chúng tôi tại 123 Đường ABC, Quận 1, TP.HCM. Bạn cần chỉ đường không ạ?" }
  ];

  useEffect(() => {
    if (user) {
      fetchConsultants();
      // Auto-select first consultant
      const interval = setInterval(() => {
        if (selectedConsultant) {
          fetchConversation();
        }
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    if (selectedConsultant) {
      fetchConversation();
    }
  }, [selectedConsultant]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConsultants = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:2000/api/consultant/online-consultants');
      setConsultants(response.data.data || []);
      
      // Auto select first consultant if available
      if (response.data.data && response.data.data.length > 0 && !selectedConsultant) {
        setSelectedConsultant(response.data.data[0]);
      }
    } catch (error) {
      console.error('Error fetching consultants:', error);
      // Mock data for demo
      const mockConsultants = [
        { _id: '1', fullname: 'Tư vấn viên A', email: 'consultant1@example.com', isOnline: true },
        { _id: '2', fullname: 'Tư vấn viên B', email: 'consultant2@example.com', isOnline: true }
      ];
      setConsultants(mockConsultants);
      if (!selectedConsultant && mockConsultants.length > 0) {
        setSelectedConsultant(mockConsultants[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchConversation = async () => {
    if (!selectedConsultant) return;
    
    try {
      const response = await axios.get(`http://localhost:2000/api/consultant/conversation/${selectedConsultant._id}`);
      setMessages(response.data.messages || []);
    } catch (error) {
      console.error('Error fetching conversation:', error);
      // Mock messages for demo
      if (messages.length === 0) {
        setMessages([
          {
            _id: '1',
            sender: { _id: selectedConsultant._id, fullname: selectedConsultant.fullname },
            message: 'Xin chào! Tôi có thể giúp gì cho bạn?',
            createdAt: new Date().toISOString()
          }
        ]);
      }
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;
    if (!selectedConsultant) {
      toast.error('Vui lòng chọn tư vấn viên');
      return;
    }

    const messageText = inputMessage.trim();
    setInputMessage('');
    setSending(true);

    // Add optimistic message
    const tempMessage = {
      _id: Date.now().toString(),
      sender: { _id: user?._id, fullname: user?.fullname },
      message: messageText,
      createdAt: new Date().toISOString(),
      isTemp: true
    };
    setMessages(prev => [...prev, tempMessage]);

    try {
      const response = await axios.post('http://localhost:2000/api/consultant/message', {
        receiverId: selectedConsultant._id,
        message: messageText
      });
      
      // Replace temp message with real one
      setMessages(prev => prev.map(msg => 
        msg._id === tempMessage._id ? response.data.data : msg
      ));
      
      // Auto response for demo (if no real response)
      setTimeout(() => {
        autoResponse(messageText);
      }, 1000);
      
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Không thể gửi tin nhắn');
      // Remove temp message on error
      setMessages(prev => prev.filter(msg => msg._id !== tempMessage._id));
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const autoResponse = (userMessage) => {
    // Simple auto-response logic for demo
    let responseText = "Cảm ơn bạn đã liên hệ. Nhân viên tư vấn sẽ phản hồi bạn trong giây lát!";
    
    const lowerMessage = userMessage.toLowerCase();
    if (lowerMessage.includes('giá') || lowerMessage.includes('bao nhiêu')) {
      responseText = "Dịch vụ của chúng tôi có giá từ 150.000đ - 500.000đ. Bạn muốn tư vấn dịch vụ cụ thể nào không ạ?";
    } else if (lowerMessage.includes('đặt lịch')) {
      responseText = "Bạn có thể đặt lịch trực tiếp trên website hoặc để lại thông tin, tôi sẽ hỗ trợ đặt lịch giúp bạn!";
    } else if (lowerMessage.includes('cảm ơn')) {
      responseText = "Rất vui được giúp đỡ bạn! Chúc bạn có một ngày tốt lành!";
    } else if (lowerMessage.includes('xin chào') || lowerMessage.includes('hello')) {
      responseText = "Xin chào! Rất vui được hỗ trợ bạn. Bạn cần tư vấn về dịch vụ nào ạ?";
    }

    const autoMsg = {
      _id: Date.now().toString(),
      sender: { _id: selectedConsultant?._id, fullname: selectedConsultant?.fullname || 'Tư vấn viên' },
      message: responseText,
      createdAt: new Date().toISOString(),
      isAuto: true
    };
    setMessages(prev => [...prev, autoMsg]);
  };

  const sendQuickReply = (replyText) => {
    setInputMessage(replyText);
    setShowQuickReplies(false);
    // Auto send after a short delay
    setTimeout(() => {
      const fakeEvent = { preventDefault: () => {} };
      sendMessage(fakeEvent);
    }, 100);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} giờ trước`;
    return date.toLocaleDateString('vi-VN');
  };

  if (!user) {
    return (
      <div className="container mx-auto px-6 py-16 text-center">
        <FaComments className="text-6xl text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Vui lòng đăng nhập</h2>
        <p className="text-gray-600 mb-6">Bạn cần đăng nhập để sử dụng tính năng tư vấn trực tuyến</p>
        <a href="/login" className="bg-pink-500 text-white px-6 py-2 rounded-lg hover:bg-pink-600">
          Đăng nhập ngay
        </a>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white p-5">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-full">
              <FaHeadset size={24} />
            </div>
            <div>
              <h1 className="text-xl font-semibold">Tư vấn trực tuyến</h1>
              <p className="text-sm opacity-90">Chat với chúng tôi để được hỗ trợ miễn phí 24/7</p>
            </div>
          </div>
        </div>

        <div className="flex h-[600px]">
          {/* Sidebar - Consultants List */}
          <div className="w-80 border-r bg-gray-50 flex flex-col">
            <div className="p-4 border-b bg-white">
              <h3 className="font-semibold flex items-center gap-2">
                <FaUserCircle className="text-pink-500" />
                Tư vấn viên trực tuyến
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {consultants.filter(c => c.isOnline).length} người đang hoạt động
              </p>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="text-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto"></div>
                </div>
              ) : consultants.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <FaUserCircle className="text-4xl mx-auto mb-2 text-gray-300" />
                  <p>Hiện không có tư vấn viên</p>
                  <p className="text-xs">Vui lòng quay lại sau</p>
                </div>
              ) : (
                consultants.map(consultant => (
                  <button
                    key={consultant._id}
                    onClick={() => setSelectedConsultant(consultant)}
                    className={`w-full p-4 text-left hover:bg-gray-100 transition-all duration-200 ${
                      selectedConsultant?._id === consultant._id 
                        ? 'bg-pink-50 border-l-4 border-pink-500' 
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <FaUserCircle className="text-pink-500 text-4xl" />
                        {consultant.isOnline && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{consultant.fullname}</p>
                        <p className="text-xs text-green-500 flex items-center gap-1 mt-1">
                          <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
                          Đang hoạt động
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col bg-white">
            {selectedConsultant ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <FaUserCircle className="text-pink-500 text-4xl" />
                      {selectedConsultant.isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{selectedConsultant.fullname}</h3>
                      <p className="text-xs text-green-500">● Đang hoạt động</p>
                    </div>
                  </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                  {messages.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="bg-white inline-block p-6 rounded-full mb-4 shadow-md">
                        <FaComments className="text-6xl text-pink-300" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-700 mb-2">Bắt đầu trò chuyện</h3>
                      <p className="text-gray-500 text-sm">
                        Hãy gửi tin nhắn để được tư vấn viên hỗ trợ
                      </p>
                    </div>
                  ) : (
                    messages.map((msg, idx) => {
                      const isUser = msg.sender?._id === user?._id;
                      return (
                        <div
                          key={msg._id || idx}
                          className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
                        >
                          <div className={`max-w-[70%] flex ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-2`}>
                            {!isUser && (
                              <div className="flex-shrink-0">
                                <FaUserCircle className="text-pink-500 text-8" />
                              </div>
                            )}
                            <div>
                              <div
                                className={`p-3 rounded-2xl ${
                                  isUser
                                    ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white'
                                    : 'bg-white text-gray-800 shadow-sm border'
                                }`}
                              >
                                <p className="text-sm break-words">{msg.message}</p>
                              </div>
                              <p className={`text-xs text-gray-400 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
                                {formatTime(msg.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  {sending && (
                    <div className="flex justify-end">
                      <div className="bg-gray-300 text-gray-600 p-3 rounded-2xl">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                          <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                          <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Replies */}
                {showQuickReplies && (
                  <div className="border-t bg-gray-50 p-3">
                    <div className="flex flex-wrap gap-2">
                      {quickReplies.map((reply, idx) => (
                        <button
                          key={idx}
                          onClick={() => sendQuickReply(reply.response)}
                          className="text-sm bg-white border border-pink-300 text-pink-600 px-3 py-1 rounded-full hover:bg-pink-50 transition"
                        >
                          {reply.text}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Input Area */}
                <form onSubmit={sendMessage} className="p-4 border-t bg-white">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowQuickReplies(!showQuickReplies)}
                      className="text-gray-500 hover:text-pink-500 transition px-2"
                      title="Câu hỏi nhanh"
                    >
                      <FaSmile size={20} />
                    </button>
                    <button
                      type="button"
                      className="text-gray-500 hover:text-pink-500 transition px-2"
                      title="Đính kèm file"
                    >
                      <FaPaperclip size={18} />
                    </button>
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Nhập tin nhắn..."
                      className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                    <button
                      type="submit"
                      disabled={sending || !inputMessage.trim()}
                      className="bg-pink-500 text-white px-5 py-2 rounded-lg hover:bg-pink-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FaPaperPlane />
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 text-center mt-2">
                    Nhấn Enter để gửi | Phản hồi trong vòng 5 phút
                  </p>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                <FaUserCircle className="text-6xl mb-4 opacity-50" />
                <p className="text-lg">Chưa chọn tư vấn viên</p>
                <p className="text-sm">Vui lòng chọn tư vấn viên từ danh sách bên trái</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ConsultantChat;