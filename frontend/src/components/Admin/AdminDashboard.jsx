import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FaTachometerAlt, 
  FaServicestack, 
  FaCalendarCheck, 
  FaUsers, 
  FaMoneyBillWave,
  FaCog,
  FaSignOutAlt,
  FaPlus,
  FaEdit,
  FaTrash,
  FaToggleOn,
  FaToggleOff
} from 'react-icons/fa';

// Component chính - PHẢI là function component
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
    }
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: <FaTachometerAlt /> },
    { path: '/admin/services', label: 'Quản lý Dịch vụ', icon: <FaServicestack /> },
    { path: '/admin/bookings', label: 'Quản lý Đặt lịch', icon: <FaCalendarCheck /> },
    { path: '/admin/users', label: 'Quản lý Người dùng', icon: <FaUsers /> },
    { path: '/admin/revenue', label: 'Doanh thu', icon: <FaMoneyBillWave /> },
    { path: '/admin/settings', label: 'Cài đặt', icon: <FaCog /> },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white">
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold text-pink-400">Admin Panel</h1>
          <p className="text-sm text-gray-400 mt-1">Xin chào, {user?.fullname}</p>
        </div>
        <nav className="p-4">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition ${
                  isActive
                    ? 'bg-pink-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg w-full text-gray-300 hover:bg-gray-700 hover:text-white transition mt-4"
          >
            <FaSignOutAlt />
            <span>Đăng xuất</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <div className="p-6">
          <Routes>
            <Route path="/" element={<DashboardStats />} />
            <Route path="/services" element={<ServiceManagement />} />
            <Route path="/bookings" element={<BookingManagement />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/revenue" element={<RevenueManagement />} />
             <Route path="/settings" element={<AdminSettings />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

// DashboardStats Component
const DashboardStats = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalUsers: 0,
    totalRevenue: 0,
    recentBookings: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get('http://localhost:2000/api/admin/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      toast.error('Không thể tải thống kê');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  const statCards = [
    { title: 'Tổng đặt lịch', value: stats.totalBookings, color: 'bg-blue-500', icon: <FaCalendarCheck size={24} /> },
    { title: 'Tổng người dùng', value: stats.totalUsers, color: 'bg-green-500', icon: <FaUsers size={24} /> },
    { title: 'Doanh thu', value: `${stats.totalRevenue.toLocaleString()}đ`, color: 'bg-yellow-500', icon: <FaMoneyBillWave size={24} /> },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Tổng quan</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{card.title}</p>
                <p className="text-2xl font-bold mt-1">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-full text-white`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Đặt lịch gần đây</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khách hàng</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dịch vụ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {stats.recentBookings.map((booking) => (
                <tr key={booking._id}>
                  <td className="px-6 py-4">{booking.user?.fullname || 'N/A'}</td>
                  <td className="px-6 py-4">{booking.service?.name || 'N/A'}</td>
                  <td className="px-6 py-4">{new Date(booking.createdAt).toLocaleDateString('vi-VN')}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                      booking.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                      booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {booking.status === 'pending' ? 'Chờ xác nhận' :
                       booking.status === 'confirmed' ? 'Đã xác nhận' :
                       booking.status === 'completed' ? 'Hoàn thành' : 'Đã hủy'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Service Management Component
const ServiceManagement = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    duration: '',
    description: '',
    category: 'nail',
    image: ''
  });
  const categories = [
    { value: 'nail', label: 'Nail' },
    { value: 'spa', label: 'Spa' },
    { value: 'care', label: 'Chăm sóc' },
    { value: 'luxury', label: 'Cao cấp' }
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get('http://localhost:2000/api/services');
      let servicesData = [];
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        servicesData = response.data.data;
      } else if (Array.isArray(response.data)) {
        servicesData = response.data;
      }
      setServices(servicesData);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Không thể tải danh sách dịch vụ');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const serviceData = {
        ...formData,
        price: Number(formData.price),
        duration: Number(formData.duration)
      };

      if (editingService) {
        await axios.put(`http://localhost:2000/api/services/${editingService._id}`, serviceData);
        toast.success('Cập nhật dịch vụ thành công');
      } else {
        await axios.post('http://localhost:2000/api/services', serviceData);
        toast.success('Thêm dịch vụ thành công');
      }
      setShowModal(false);
      setEditingService(null);
      setFormData({ name: '', price: '', duration: '', description: '', category: 'nail', image: '' });
      fetchServices();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      price: service.price,
      duration: service.duration,
      description: service.description,
      category: service.category,
      image: service.image || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa dịch vụ này?')) {
      try {
        await axios.delete(`http://localhost:2000/api/services/${id}`);
        toast.success('Xóa dịch vụ thành công');
        fetchServices();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Không thể xóa dịch vụ');
      }
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await axios.patch(`http://localhost:2000/api/services/${id}/toggle`);
      toast.success(currentStatus ? 'Đã vô hiệu hóa dịch vụ' : 'Đã kích hoạt dịch vụ');
      fetchServices();
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Quản lý Dịch vụ</h1>
        <button
          onClick={() => {
            setEditingService(null);
            setFormData({ name: '', price: '', duration: '', description: '', category: 'nail', image: '' });
            setShowModal(true);
          }}
          className="bg-pink-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-pink-600"
        >
          <FaPlus /> Thêm dịch vụ
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên dịch vụ</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Danh mục</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Giá</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thời gian</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {services.map((service) => (
              <tr key={service._id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium">{service.name}</p>
                    <p className="text-sm text-gray-500">{service.description?.substring(0, 50)}...</p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 rounded-full text-xs bg-gray-100">
                    {categories.find(c => c.value === service.category)?.label || service.category}
                  </span>
                </td>
                <td className="px-6 py-4 font-semibold text-green-600">
                  {service.price.toLocaleString()}đ
                </td>
                <td className="px-6 py-4">{service.duration} phút</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${service.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {service.isActive ? 'Hoạt động' : 'Vô hiệu'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(service)} className="text-blue-500 hover:text-blue-700">
                      <FaEdit />
                    </button>
                    <button onClick={() => handleDelete(service._id)} className="text-red-500 hover:text-red-700">
                      <FaTrash />
                    </button>
                    <button onClick={() => toggleStatus(service._id, service.isActive)} className={service.isActive ? 'text-gray-500 hover:text-gray-700' : 'text-green-500 hover:text-green-700'}>
                      {service.isActive ? <FaToggleOff /> : <FaToggleOn />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{editingService ? 'Chỉnh sửa dịch vụ' : 'Thêm dịch vụ mới'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Tên dịch vụ *</label>
                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full p-2 border rounded-lg" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Danh mục</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} className="w-full p-2 border rounded-lg">
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Giá (VNĐ) *</label>
                      <input type="number" name="price" value={formData.price} onChange={handleInputChange} className="w-full p-2 border rounded-lg" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Thời gian (phút) *</label>
                      <input type="number" name="duration" value={formData.duration} onChange={handleInputChange} className="w-full p-2 border rounded-lg" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Mô tả *</label>
                    <textarea name="description" value={formData.description} onChange={handleInputChange} rows="3" className="w-full p-2 border rounded-lg" required />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button type="submit" className="flex-1 bg-pink-500 text-white py-2 rounded-lg hover:bg-pink-600">
                    {editingService ? 'Cập nhật' : 'Thêm mới'}
                  </button>
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400">
                    Hủy
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Booking Management Component
const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get('http://localhost:2000/api/admin/bookings');
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Không thể tải danh sách đặt lịch');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:2000/api/admin/bookings/${id}`, { status });
      toast.success('Cập nhật trạng thái thành công');
      fetchBookings();
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  const statusOptions = [
    { value: 'pending', label: 'Chờ xác nhận', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'confirmed', label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-800' },
    { value: 'completed', label: 'Hoàn thành', color: 'bg-green-100 text-green-800' },
    { value: 'cancelled', label: 'Đã hủy', color: 'bg-red-100 text-red-800' }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Quản lý Đặt lịch</h1>
      
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
          <button key={status} onClick={() => setFilter(status)} className={`px-4 py-2 rounded-lg capitalize ${filter === status ? 'bg-pink-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
            {status === 'all' ? 'Tất cả' : status === 'pending' ? 'Chờ xác nhận' : status === 'confirmed' ? 'Đã xác nhận' : status === 'completed' ? 'Hoàn thành' : 'Đã hủy'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khách hàng</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dịch vụ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày đặt</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Giá</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredBookings.map((booking) => (
                <tr key={booking._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-medium">{booking.user?.fullname}</p>
                    <p className="text-sm text-gray-500">{booking.user?.phone}</p>
                  </td>
                  <td className="px-6 py-4">{booking.service?.name}</td>
                  <td className="px-6 py-4">{new Date(booking.bookingDate).toLocaleDateString('vi-VN')}</td>
                  <td className="px-6 py-4 font-semibold text-green-600">{booking.totalPrice.toLocaleString()}đ</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${statusOptions.find(s => s.value === booking.status)?.color}`}>
                      {statusOptions.find(s => s.value === booking.status)?.label}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select value={booking.status} onChange={(e) => updateStatus(booking._id, e.target.value)} className="p-1 border rounded text-sm">
                      {statusOptions.map(status => (
                        <option key={status.value} value={status.value}>{status.label}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// User Management Component
const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:2000/api/users');
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa người dùng này?')) {
      try {
        await axios.delete(`http://localhost:2000/api/users/${id}`);
        toast.success('Xóa người dùng thành công');
        fetchUsers();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Không thể xóa người dùng');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Quản lý Người dùng</h1>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Họ tên</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số điện thoại</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vai trò</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày đăng ký</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium">{user.fullname}</td>
                <td className="px-6 py-4">{user.email}</td>
                <td className="px-6 py-4">{user.phone}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
                    {user.role === 'admin' ? 'Admin' : 'Khách hàng'}
                  </span>
                </td>
                <td className="px-6 py-4">{new Date(user.createdAt).toLocaleDateString('vi-VN')}</td>
                <td className="px-6 py-4">
                  {user.role !== 'admin' && (
                    <button onClick={() => deleteUser(user._id)} className="text-red-500 hover:text-red-700">
                      <FaTrash />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Revenue Management Component
const RevenueManagement = () => {
  const [revenueData, setRevenueData] = useState({
    totalRevenue: 0,
    monthlyRevenue: [],
    pendingPayments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRevenueData();
  }, []);

  const fetchRevenueData = async () => {
    try {
      const response = await axios.get('http://localhost:2000/api/admin/dashboard');
      setRevenueData({
        totalRevenue: response.data.totalRevenue || 0,
        monthlyRevenue: [],
        pendingPayments: 0
      });
    } catch (error) {
      console.error('Error fetching revenue:', error);
      toast.error('Không thể tải dữ liệu doanh thu');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Báo cáo Doanh thu</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-2">Tổng doanh thu</h2>
          <p className="text-3xl font-bold text-green-600">{revenueData.totalRevenue.toLocaleString()}đ</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-2">Doanh thu tháng này</h2>
          <p className="text-3xl font-bold text-blue-600">Đang cập nhật...</p>
        </div>
      </div>
    </div>
  );
};

// Admin Settings Component
const AdminSettings = () => {
  const [settings, setSettings] = useState({
    siteName: 'NailBooking',
    contactPhone: '1900 1234',
    contactEmail: 'info@nailbooking.com',
    address: '123 Đường Nail, Quận 1, TP.HCM'
  });

  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    toast.success('Cập nhật cài đặt thành công');
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Cài đặt hệ thống</h1>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tên website</label>
            <input type="text" name="siteName" value={settings.siteName} onChange={handleChange} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Số điện thoại liên hệ</label>
            <input type="text" name="contactPhone" value={settings.contactPhone} onChange={handleChange} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email liên hệ</label>
            <input type="email" name="contactEmail" value={settings.contactEmail} onChange={handleChange} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Địa chỉ</label>
            <input type="text" name="address" value={settings.address} onChange={handleChange} className="w-full p-2 border rounded-lg" />
          </div>
          <button type="submit" className="bg-pink-500 text-white px-6 py-2 rounded-lg hover:bg-pink-600">
            Lưu cài đặt
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminDashboard;