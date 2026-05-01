import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const BookingForm = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedService, setSelectedService] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    if (selectedDate && selectedService) {
      fetchAvailableSlots();
    }
  }, [selectedDate, selectedService]);

  const fetchServices = async () => {
    try {
      const response = await axios.get('http://localhost:2000/api/services');
      console.log('Services response:', response.data);
      
      // Xử lý nhiều dạng response khác nhau
      let servicesData = [];
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        servicesData = response.data.data;
      } else if (Array.isArray(response.data)) {
        servicesData = response.data;
      } else if (response.data && response.data.services) {
        servicesData = response.data.services;
      }
      
      setServices(servicesData);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Không thể tải danh sách dịch vụ');
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      const response = await axios.get(`http://localhost:2000/api/bookings/available-slots`, {
        params: { date: formattedDate, serviceId: selectedService }
      });
      
      console.log('Slots response:', response.data);
      
      let slotsData = [];
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        slotsData = response.data.data;
      } else if (Array.isArray(response.data)) {
        slotsData = response.data;
      }
      
      setSlots(slotsData);
    } catch (error) {
      console.error('Error fetching slots:', error);
      toast.error('Không thể tải khung giờ trống');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Vui lòng đăng nhập để đặt lịch');
      navigate('/login');
      return;
    }
    
    if (!selectedService) {
      toast.error('Vui lòng chọn dịch vụ');
      return;
    }
    
    if (!selectedSlot) {
      toast.error('Vui lòng chọn khung giờ');
      return;
    }

    setLoading(true);
    
    try {
      // Format dữ liệu gửi lên server
      const bookingData = {
        serviceId: selectedService,
        slotId: selectedSlot,
        bookingDate: selectedDate.toISOString().split('T')[0],
        notes: notes || ''
      };
      
      console.log('Sending booking data:', bookingData);
      
      const response = await axios.post('http://localhost:2000/api/bookings', bookingData);
      
      console.log('Booking response:', response.data);
      
      // Xử lý response từ backend
      let bookingId;
      if (response.data && response.data.data && response.data.data._id) {
        bookingId = response.data.data._id;
      } else if (response.data && response.data._id) {
        bookingId = response.data._id;
      } else if (response.data && response.data.booking && response.data.booking._id) {
        bookingId = response.data.booking._id;
      }
      
      if (bookingId) {
        toast.success('Đặt lịch thành công!');
        // Chuyển đến trang thanh toán
        navigate(`/payment/${bookingId}`);
      } else {
        throw new Error('Không nhận được ID đặt lịch');
      }
      
    } catch (error) {
      console.error('Booking error:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Đặt lịch thất bại, vui lòng thử lại';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const selectedServiceData = services.find(s => s._id === selectedService);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Đặt Lịch Hẹn</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Chọn dịch vụ */}
        <div>
          <label className="block text-sm font-medium mb-2">Chọn Dịch Vụ</label>
          <select
            value={selectedService}
            onChange={(e) => {
              setSelectedService(e.target.value);
              setSelectedSlot(''); // Reset slot khi đổi dịch vụ
            }}
            className="w-full p-2 border rounded-lg"
            required
          >
            <option value="">Chọn dịch vụ</option>
            {services.map(service => (
              <option key={service._id} value={service._id}>
                {service.name} - {service.price?.toLocaleString()}đ ({service.duration || 30} phút)
              </option>
            ))}
          </select>
          {selectedServiceData && (
            <p className="mt-2 text-sm text-gray-600">{selectedServiceData.description}</p>
          )}
        </div>

        {/* Chọn ngày */}
        <div>
          <label className="block text-sm font-medium mb-2">Chọn Ngày</label>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            minDate={new Date()}
            className="w-full"
          />
        </div>

        {/* Chọn khung giờ */}
        {slots.length > 0 && (
          <div>
            <label className="block text-sm font-medium mb-2">Chọn Khung Giờ</label>
            <div className="grid grid-cols-3 gap-3">
              {slots.map(slot => (
                <button
                  key={slot._id}
                  type="button"
                  onClick={() => setSelectedSlot(slot._id)}
                  className={`p-3 border rounded-lg transition ${
                    selectedSlot === slot._id
                      ? 'bg-pink-500 text-white border-pink-500'
                      : !slot.isAvailable
                      ? 'bg-gray-100 cursor-not-allowed opacity-50 line-through'
                      : 'hover:bg-pink-100 hover:border-pink-300'
                  }`}
                  disabled={!slot.isAvailable}
                >
                  {slot.startTime} - {slot.endTime}
                </button>
              ))}
            </div>
          </div>
        )}

        {slots.length === 0 && selectedService && (
          <div className="text-center py-4 text-gray-500">
            Không có khung giờ trống cho ngày đã chọn
          </div>
        )}

        {/* Ghi chú */}
        <div>
          <label className="block text-sm font-medium mb-2">Ghi chú (Tùy chọn)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows="3"
            className="w-full p-2 border rounded-lg focus:ring-pink-500 focus:border-pink-500"
            placeholder="Yêu cầu đặc biệt?"
          />
        </div>

        {/* Nút submit */}
        <button
          type="submit"
          disabled={loading || !selectedService || !selectedSlot}
          className="w-full bg-pink-500 text-white py-3 rounded-lg hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Đang xử lý...' : 'Tiến hành thanh toán'}
        </button>
      </form>
    </div>
  );
};

export default BookingForm;