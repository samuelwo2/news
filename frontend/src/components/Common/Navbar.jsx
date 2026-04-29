import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaBars, FaTimes, FaUser, FaCalendarCheck, FaCog, FaSignOutAlt } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Log để debug
  useEffect(() => {
    console.log('Navbar user state:', user);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
    setShowDropdown(false);
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2" onClick={() => setIsOpen(false)}>
            <span className="text-2xl font-bold text-pink-500">NailBooking</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8">
            <Link to="/" className="text-gray-700 hover:text-pink-500 transition">Trang chủ</Link>
            <Link to="/services" className="text-gray-700 hover:text-pink-500 transition">Dịch vụ</Link>
            <Link to="/consultant" className="text-gray-700 hover:text-pink-500 transition">Tư vấn</Link>
            {user && (
              <>
                <Link to="/booking" className="text-gray-700 hover:text-pink-500 transition">Đặt lịch</Link>
                <Link to="/my-bookings" className="text-gray-700 hover:text-pink-500 transition">Lịch của tôi</Link>
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center space-x-2 focus:outline-none"
                >
                  <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-white">
                    {user.fullname?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-gray-700">{user.fullname}</span>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 border">
                    <Link
                      to="/profile"
                      className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                      onClick={() => setShowDropdown(false)}
                    >
                      <FaUser className="mr-2" /> Thông tin
                    </Link>
                    <Link
                      to="/my-bookings"
                      className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                      onClick={() => setShowDropdown(false)}
                    >
                      <FaCalendarCheck className="mr-2" /> Lịch của tôi
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowDropdown(false)}
                      >
                        <FaCog className="mr-2" /> Quản trị
                      </Link>
                    )}
                    <hr className="my-1" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                    >
                      <FaSignOutAlt className="mr-2" /> Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-gray-700 hover:text-pink-500 transition">Đăng nhập</Link>
                <Link to="/register" className="bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600 transition">
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col space-y-3">
              <Link to="/" className="text-gray-700 hover:text-pink-500" onClick={() => setIsOpen(false)}>Trang chủ</Link>
              <Link to="/services" className="text-gray-700 hover:text-pink-500" onClick={() => setIsOpen(false)}>Dịch vụ</Link>
              <Link to="/consultant" className="text-gray-700 hover:text-pink-500" onClick={() => setIsOpen(false)}>Tư vấn</Link>
              {user && (
                <>
                  <Link to="/booking" className="text-gray-700 hover:text-pink-500" onClick={() => setIsOpen(false)}>Đặt lịch</Link>
                  <Link to="/my-bookings" className="text-gray-700 hover:text-pink-500" onClick={() => setIsOpen(false)}>Lịch của tôi</Link>
                  <Link to="/profile" className="text-gray-700 hover:text-pink-500" onClick={() => setIsOpen(false)}>Thông tin</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="text-gray-700 hover:text-pink-500" onClick={() => setIsOpen(false)}>Quản trị</Link>
                  )}
                  <button onClick={handleLogout} className="text-left text-red-600 hover:text-red-700">
                    Đăng xuất
                  </button>
                </>
              )}
              {!user && (
                <>
                  <Link to="/login" className="text-gray-700 hover:text-pink-500" onClick={() => setIsOpen(false)}>Đăng nhập</Link>
                  <Link to="/register" className="bg-pink-500 text-white px-4 py-2 rounded-lg text-center" onClick={() => setIsOpen(false)}>
                    Đăng ký
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;