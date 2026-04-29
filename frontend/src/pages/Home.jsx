import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaCalendarCheck, FaHandSparkles, FaStar, FaClock, FaShieldAlt } from 'react-icons/fa';

const Home = () => {
  const [popularServices, setPopularServices] = useState([]);
  const [testimonials, setTestimonials] = useState([
    { id: 1, name: 'Nguyễn Thị Hương', comment: 'Dịch vụ tuyệt vời, nhân viên thân thiện!', rating: 5 },
    { id: 2, name: 'Trần Văn Nam', comment: 'Nail đẹp, giá cả hợp lý', rating: 5 },
    { id: 3, name: 'Lê Thị Mai', comment: 'Sẽ quay lại lần sau', rating: 4 }
  ]);

  useEffect(() => {
    fetchPopularServices();
  }, []);

  const fetchPopularServices = async () => {
    try {
      const response = await axios.get('http://localhost:2000/api/services/popular');
      setPopularServices(response.data.data);
    } catch (error) {
      console.error('Error fetching popular services:', error);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-pink-500 to-purple-600 text-white">
        <div className="absolute inset-0 bg-black opacity-50"></div>
        <div className="relative container mx-auto px-6 py-24 text-center">
          <h1 className="text-5xl font-bold mb-4">Chăm Sóc Nails Chuyên Nghiệp</h1>
          <p className="text-xl mb-8">Đặt lịch ngay để trải nghiệm dịch vụ tốt nhất</p>
          <Link 
            to="/booking" 
            className="bg-white text-pink-600 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition"
          >
            Đặt Lịch Ngay
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="text-center">
            <FaCalendarCheck className="text-4xl text-pink-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Đặt Lịch Dễ Dàng</h3>
            <p className="text-gray-600">Đặt lịch online nhanh chóng</p>
          </div>
          <div className="text-center">
            <FaHandSparkles className="text-4xl text-pink-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Dịch Vụ Đa Dạng</h3>
            <p className="text-gray-600">Nhiều gói dịch vụ cho bạn chọn</p>
          </div>
          <div className="text-center">
            <FaClock className="text-4xl text-pink-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Linh Hoạt Thời Gian</h3>
            <p className="text-gray-600">Chọn khung giờ phù hợp</p>
          </div>
          <div className="text-center">
            <FaShieldAlt className="text-4xl text-pink-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">An Toàn & Vệ Sinh</h3>
            <p className="text-gray-600">Đảm bảo vệ sinh tuyệt đối</p>
          </div>
        </div>
      </div>

      {/* Popular Services */}
      <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Dịch Vụ Phổ Biến</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {popularServices.map(service => (
              <div key={service._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <img 
                  src={`/assets/${service.image}`} 
                  alt={service.name}
                  className="w-full h-48 object-cover"
                  onError={(e) => e.target.src = 'https://via.placeholder.com/400x300?text=Nail+Service'}
                />
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{service.name}</h3>
                  <p className="text-gray-600 mb-4">{service.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-pink-600">
                      {service.price.toLocaleString()}đ
                    </span>
                    <Link 
                      to={`/booking?service=${service._id}`}
                      className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600"
                    >
                      Đặt Ngay
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="container mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Khách Hàng Nói Gì Về Chúng Tôi</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map(testimonial => (
            <div key={testimonial.id} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <FaStar key={i} className="text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-600 mb-4">"{testimonial.comment}"</p>
              <p className="font-semibold">- {testimonial.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;