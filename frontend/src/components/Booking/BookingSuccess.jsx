import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaCheckCircle, 
  FaCalendarAlt, 
  FaHome, 
  FaPrint, 
  FaShare, 
  FaClock,
  FaPhone,
  FaMapMarkerAlt,
  FaEnvelope,
  FaWhatsapp,
  FaFacebook
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const BookingSuccess = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [countdown, setCountdown] = useState(10);
  const [bookingInfo, setBookingInfo] = useState(null);

  useEffect(() => {
    // Load booking info from localStorage
    const savedBooking = localStorage.getItem('lastBooking');
    if (savedBooking) {
      setBookingInfo(JSON.parse(savedBooking));
    }
useEffect(() => {
  const savedBooking = localStorage.getItem('lastBooking');
  if (savedBooking) {
    setBookingInfo(JSON.parse(savedBooking));
  }

  const timer = setInterval(() => {
    setCountdown((prev) => {
      if (prev <= 1) {
        clearInterval(timer);
        navigate('/my-bookings');
        return 0;
      }
      return prev - 1;
    });
  }, 1000);

  return () => clearInterval(timer);
}, [navigate]); // Thêm navigate vào dependency array

    // Auto redirect countdown
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/my-bookings');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Đặt lịch thành công - NailBooking',
      text: 'Tôi vừa đặt lịch tại NailBooking. Dịch vụ rất tốt!',
      url: window.location.href
    };
    
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Đã sao chép link chia sẻ');
      }
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const handleWhatsApp = () => {
    const message = `Xin chào, tôi vừa đặt lịch thành công tại NailBooking. Mã đặt lịch: ${bookingInfo?.bookingId || 'N/A'}`;
    window.open(`https://wa.me/84123456789?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Success Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Success Header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4">
              <FaCheckCircle className="text-green-500 text-4xl" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              Đặt Lịch Thành Công!
            </h1>
            <p className="text-green-100">
              Cảm ơn bạn đã tin tưởng sử dụng dịch vụ của chúng tôi
            </p>
          </div>

          {/* Booking Info */}
          <div className="p-6">
            <div className="bg-green-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-green-800">Thông tin đặt lịch</h2>
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                  Mã: #{bookingInfo?.bookingId || 'BOOKING001'}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-3 text-gray-700">
                  <FaCalendarAlt className="text-green-600" />
                  <span>Ngày: <strong>{new Date().toLocaleDateString('vi-VN')}</strong></span>
                </div>
                <div className="flex items-center gap-3 text-gray-700">
                  <FaClock className="text-green-600" />
                  <span>Giờ: <strong>{new Date().toLocaleTimeString('vi-VN')}</strong></span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <FaCheckCircle className="text-green-500 text-sm" />
                Những điều cần lưu ý:
              </h3>
              
              <ul className="space-y-2 text-gray-600 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">•</span>
                  <span>Vui lòng đến đúng giờ hẹn để được phục vụ tốt nhất</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">•</span>
                  <span>Hủy lịch trước 2 tiếng nếu có thay đổi</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">•</span>
                  <span>Mang theo mã đặt lịch khi đến salon</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">•</span>
                  <span>Chúng tôi sẽ gọi xác nhận lịch hẹn trong 30 phút</span>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-3">Thông tin liên hệ:</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-3 text-gray-600">
                  <FaPhone className="text-pink-500" />
                  <span>Hotline: <strong>1900 1234</strong> (8h - 20h)</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <FaMapMarkerAlt className="text-pink-500" />
                  <span>Địa chỉ: <strong>123 Đường Nail, Quận 1, TP.HCM</strong></span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <FaEnvelope className="text-pink-500" />
                  <span>Email: <strong>support@nailbooking.com</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-6 border-t bg-gray-50">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <button
                onClick={handlePrint}
                className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition"
              >
                <FaPrint />
                <span>In vé</span>
              </button>
              <button
                onClick={handleShare}
                className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition"
              >
                <FaShare />
                <span>Chia sẻ</span>
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={handleWhatsApp}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
              >
                <FaWhatsapp />
                <span>WhatsApp</span>
              </button>
              <button
                onClick={handleFacebook}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <FaFacebook />
                <span>Facebook</span>
              </button>
            </div>

            <Link
              to="/my-bookings"
              className="block w-full bg-pink-500 text-white text-center py-3 rounded-lg hover:bg-pink-600 transition mb-3"
            >
              <FaCalendarAlt className="inline mr-2" />
              Xem lịch hẹn của tôi
            </Link>
            
            <Link
              to="/"
              className="block w-full bg-gray-200 text-gray-700 text-center py-3 rounded-lg hover:bg-gray-300 transition"
            >
              <FaHome className="inline mr-2" />
              Về trang chủ
            </Link>

            <p className="text-center text-xs text-gray-400 mt-4">
              Tự động chuyển đến danh sách lịch hẹn sau {countdown} giây
            </p>
          </div>
        </div>

        {/* Rating Section */}
        <div className="mt-6 bg-white rounded-lg p-6 text-center shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-2">Bạn hài lòng với trải nghiệm?</h3>
          <div className="flex justify-center gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => {
                  toast.success(`Cảm ơn bạn đã đánh giá ${star} sao!`);
                }}
                className="text-2xl text-gray-300 hover:text-yellow-400 transition"
              >
                ★
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400">
            Đánh giá của bạn giúp chúng tôi phục vụ tốt hơn
          </p>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .no-print {
            display: none;
          }
          .container {
            margin: 0;
            padding: 0;
          }
          .bg-gradient-to-r {
            background: #10b981;
          }
          button, a {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default BookingSuccess;