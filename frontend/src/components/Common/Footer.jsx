import React from 'react';
import { FaFacebook, FaInstagram, FaTwitter, FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white mt-16">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold mb-4">NailBooking</h3>
            <p className="text-gray-400 mb-4">
              Hệ thống đặt lịch nails chuyên nghiệp hàng đầu Việt Nam
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-pink-500 transition">
                <FaFacebook size={24} />
              </a>
              <a href="#" className="text-gray-400 hover:text-pink-500 transition">
                <FaInstagram size={24} />
              </a>
              <a href="#" className="text-gray-400 hover:text-pink-500 transition">
                <FaTwitter size={24} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Liên kết nhanh</h3>
            <ul className="space-y-2">
              <li><a href="/" className="text-gray-400 hover:text-white transition">Trang chủ</a></li>
              <li><a href="/services" className="text-gray-400 hover:text-white transition">Dịch vụ</a></li>
              <li><a href="/booking" className="text-gray-400 hover:text-white transition">Đặt lịch</a></li>
              <li><a href="/consultant" className="text-gray-400 hover:text-white transition">Tư vấn</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Thông tin liên hệ</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <FaMapMarkerAlt className="text-pink-500" />
                <span className="text-gray-400">123 Đường Nail, Quận 1, TP.HCM</span>
              </li>
              <li className="flex items-center gap-2">
                <FaPhone className="text-pink-500" />
                <span className="text-gray-400">(028) 1234 5678</span>
              </li>
              <li className="flex items-center gap-2">
                <FaEnvelope className="text-pink-500" />
                <span className="text-gray-400">info@nailbooking.com</span>
              </li>
            </ul>
          </div>

          {/* Working Hours */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Giờ làm việc</h3>
            <ul className="space-y-2 text-gray-400">
              <li>Thứ 2 - Thứ 6: 9:00 - 20:00</li>
              <li>Thứ 7: 9:00 - 18:00</li>
              <li>Chủ nhật: 10:00 - 17:00</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 NailBooking. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;