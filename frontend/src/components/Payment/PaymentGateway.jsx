import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FaCreditCard, FaMoneyBill, FaQrcode, FaCheckCircle,  } from 'react-icons/fa';

const PaymentGateway = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (bookingId) {
      fetchBookingDetails();
    } else {
      setError('Không tìm thấy mã đặt lịch');
      toast.error('Không tìm thấy mã đặt lịch');
    }
  }, [bookingId]);

  useEffect(() => {
    if (paymentStatus === 'pending') {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            checkPaymentStatus();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [paymentStatus]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      console.log('Fetching booking details for ID:', bookingId);
      const response = await axios.get(`http://localhost:2000/api/bookings/${bookingId}`);
      console.log('Booking details:', response.data);
      setBooking(response.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching booking:', error);
      const errorMsg = error.response?.data?.message || 'Không thể tải thông tin đặt lịch';
      setError(errorMsg);
      toast.error(errorMsg);
      // Chuyển về trang danh sách lịch hẹn sau 3 giây
      setTimeout(() => navigate('/my-bookings'), 3000);
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async () => {
    try {
      const response = await axios.get(`http://localhost:2000/api/payments/status/${bookingId}`);
      if (response.data.status === 'paid') {
        setPaymentStatus('success');
        toast.success('Thanh toán thành công!');
        setTimeout(() => navigate('/booking-success'), 2000);
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
    }
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:2000/api/payments/create', {
        bookingId,
        method: paymentMethod
      });

      console.log('Payment response:', response.data);

      if (paymentMethod === 'bank_transfer') {
        setPaymentStatus('pending');
        toast.success('Vui lòng chuyển khoản theo thông tin bên dưới');
        
        // Mock: Tự động xác nhận sau 60 giây (demo)
        setTimeout(() => {
          confirmPayment();
        }, 60000);
      } else if (paymentMethod === 'cash') {
        toast.success('Đặt lịch thành công! Bạn sẽ thanh toán khi đến salon');
        // Lưu thông tin booking vào localStorage để hiển thị trên trang success
        localStorage.setItem('lastBooking', JSON.stringify({
          bookingId: bookingId,
          serviceName: booking?.service?.name,
          bookingDate: booking?.bookingDate,
          totalPrice: booking?.totalPrice
        }));
        setTimeout(() => navigate('/booking-success'), 2000);
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error.response?.data?.message || 'Thanh toán thất bại');
    } finally {
      setLoading(false);
    }
  };

  const confirmPayment = async () => {
    try {
      await axios.post('http://localhost:2000/api/payments/confirm', {
        bookingId,
        transactionId: `TXN_${Date.now()}`
      });
      setPaymentStatus('success');
      toast.success('Thanh toán thành công!');
      localStorage.setItem('lastBooking', JSON.stringify({
        bookingId: bookingId,
        serviceName: booking?.service?.name,
        bookingDate: booking?.bookingDate,
        totalPrice: booking?.totalPrice
      }));
      setTimeout(() => navigate('/booking-success'), 2000);
    } catch (error) {
      console.error('Confirm payment error:', error);
    }
  };

  if (loading && !booking) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-6 py-8 text-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md mx-auto">
          <h2 className="text-xl font-bold text-red-600 mb-4">Lỗi</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => navigate('/my-bookings')}
            className="bg-pink-500 text-white px-6 py-2 rounded-lg hover:bg-pink-600"
          >
            Về trang lịch hẹn
          </button>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">Thanh Toán</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Booking Summary */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Thông Tin Đặt Lịch</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Mã đặt lịch:</span>
                <span className="font-semibold">#{bookingId?.slice(-6)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Dịch vụ:</span>
                <span className="font-semibold">{booking.service?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Ngày:</span>
                <span>{new Date(booking.bookingDate).toLocaleDateString('vi-VN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Giờ:</span>
                <span>{booking.slot?.startTime} - {booking.slot?.endTime}</span>
              </div>
              <div className="flex justify-between border-t pt-3 mt-3">
                <span className="text-lg font-bold">Tổng tiền:</span>
                <span className="text-2xl font-bold text-pink-600">
                  {booking.totalPrice?.toLocaleString()}đ
                </span>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Phương Thức Thanh Toán</h2>
            
            <div className="space-y-3 mb-6">
              <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="bank_transfer"
                  checked={paymentMethod === 'bank_transfer'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <div>
                  <span className="font-semibold">Chuyển khoản ngân hàng</span>
                  <p className="text-sm text-gray-500">Thanh toán qua chuyển khoản</p>
                </div>
              </label>

              <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={paymentMethod === 'cash'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <FaMoneyBill className="text-green-600 mr-3" size={24} />
                <div>
                  <span className="font-semibold">Tiền mặt</span>
                  <p className="text-sm text-gray-500">Thanh toán khi đến salon</p>
                </div>
              </label>
            </div>

            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full bg-pink-500 text-white py-3 rounded-lg hover:bg-pink-600 disabled:opacity-50 transition"
            >
              {loading ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
            </button>
          </div>
        </div>

        {/* Bank Transfer Info */}
        {paymentMethod === 'bank_transfer' && paymentStatus === 'pending' && (
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <FaQrcode className="text-yellow-600 text-2xl" />
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-800 mb-2">Thông tin chuyển khoản</h3>
                <div className="space-y-2 text-sm">
                  <p><strong>Ngân hàng:</strong> Vietcombank</p>
                  <p><strong>Số tài khoản:</strong> 123456789</p>
                  <p><strong>Chủ tài khoản:</strong> NAIL BOOKING COMPANY</p>
                  <p><strong>Nội dung chuyển khoản:</strong> BOOKING_{bookingId}</p>
                  <p><strong>Số tiền:</strong> {booking.totalPrice?.toLocaleString()}đ</p>
                </div>
                <div className="mt-4 p-3 bg-yellow-100 rounded">
                  <p className="text-sm text-yellow-800">
                    ⏱️ Vui lòng chuyển khoản trong vòng {countdown} giây để được xác nhận tự động
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Success Status */}
        {paymentStatus === 'success' && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6 text-center">
            <FaCheckCircle className="text-green-600 text-5xl mx-auto mb-3" />
            <h3 className="text-xl font-semibold text-green-800 mb-2">Thanh toán thành công!</h3>
            <p className="text-green-700">Đang chuyển hướng...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentGateway;