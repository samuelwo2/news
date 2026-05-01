import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCalendar, FaClock, FaMoneyBill, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchBookings();
  }, []);
  
  const fetchBookings = async () => {
    try {
      const response = await axios.get('http://localhost:2000/api/bookings/my-bookings');
      setBookings(response.data);
    } catch (error) {
      toast.error('Không thể tải danh sách đặt lịch');
    } finally {
      setLoading(false);
    }
  };

const cancelBooking = async (id) => {
  if (window.confirm('Bạn có chắc muốn hủy lịch hẹn này?')) {
    try {
      // SỬA port 5000 thành 2000
      await axios.put(`http://localhost:2000/api/bookings/${id}/cancel`);
      toast.success('Đã hủy lịch hẹn thành công');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Không thể hủy lịch hẹn');
    }
  }
};

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    const texts = {
      pending: 'Chờ xác nhận',
      confirmed: 'Đã xác nhận',
      completed: 'Hoàn thành',
      cancelled: 'Đã hủy'
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${badges[status]}`}>
        {texts[status]}
      </span>
    );
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-8">Lịch Hẹn Của Tôi</h1>

      {/* Filter Buttons */}
      <div className="flex gap-4 mb-6">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg capitalize ${
              filter === status
                ? 'bg-pink-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {status === 'all' ? 'Tất cả' : status}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Bạn chưa có lịch hẹn nào</p>
          <a href="/booking" className="text-pink-500 hover:underline mt-2 inline-block">
            Đặt lịch ngay
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map(booking => (
            <div key={booking._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">{booking.service?.name}</h3>
                  <div className="space-y-2 text-gray-600">
                    <div className="flex items-center gap-2">
                      <FaCalendar />
                      <span>{new Date(booking.bookingDate).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaClock />
                      <span>{booking.slot?.startTime} - {booking.slot?.endTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaMoneyBill className="text-green-600" />
                      <span className="font-semibold text-green-600">
                        {booking.totalPrice.toLocaleString()}đ
                      </span>
                    </div>
                    {booking.notes && (
                      <p className="text-sm italic">Ghi chú: {booking.notes}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  {getStatusBadge(booking.status)}
                  {(booking.status === 'pending' || booking.status === 'confirmed') && (
                    <button
                      onClick={() => cancelBooking(booking._id)}
                      className="ml-4 text-red-500 hover:text-red-700"
                    >
                      <FaTimes size={20} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;