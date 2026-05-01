import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FaSearch, FaFilter, FaClock, FaMoneyBill } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Services = () => {
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: 'all',
    minPrice: '',
    maxPrice: '',
    search: ''
  });

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    filterServices();
  }, [filters, services]);

  const fetchServices = async () => {
    try {
      const response = await axios.get('http://localhost:2000/api/services');
      console.log('Full response:', response.data);
      
      // ✅ Xử lý nhiều dạng response khác nhau
      let servicesData = [];
      
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        // Dạng { success: true, data: [...] }
        servicesData = response.data.data;
      } else if (Array.isArray(response.data)) {
        // Dạng trực tiếp [...]
        servicesData = response.data;
      } else if (response.data && response.data.services && Array.isArray(response.data.services)) {
        // Dạng { services: [...] }
        servicesData = response.data.services;
      } else {
        console.warn('Unexpected response structure:', response.data);
        servicesData = [];
      }
      
      setServices(servicesData);
      setFilteredServices(servicesData);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(servicesData.map(s => s.category).filter(Boolean))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Không thể tải danh sách dịch vụ');
      setServices([]);
      setFilteredServices([]);
    } finally {
      setLoading(false);
    }
  };

  const filterServices = () => {
    if (!services.length) {
      setFilteredServices([]);
      return;
    }
    
    let filtered = [...services];

    if (filters.category !== 'all') {
      filtered = filtered.filter(s => s.category === filters.category);
    }

    if (filters.minPrice) {
      filtered = filtered.filter(s => s.price >= Number(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(s => s.price <= Number(filters.maxPrice));
    }

    if (filters.search) {
      filtered = filtered.filter(s => 
        (s.name || '').toLowerCase().includes(filters.search.toLowerCase()) ||
        (s.description || '').toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    setFilteredServices(filtered);
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const clearFilters = () => {
    setFilters({
      category: 'all',
      minPrice: '',
      maxPrice: '',
      search: ''
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-8">Dịch Vụ Của Chúng Tôi</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <FaFilter className="text-pink-500" />
          <h2 className="text-lg font-semibold">Bộ Lọc</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Danh mục</label>
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="w-full p-2 border rounded-lg"
            >
              <option value="all">Tất cả</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'nail' ? 'Nail' : cat === 'spa' ? 'Spa' : cat === 'care' ? 'Chăm sóc' : 'Cao cấp'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Giá từ</label>
            <input
              type="number"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleFilterChange}
              placeholder="0đ"
              className="w-full p-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Giá đến</label>
            <input
              type="number"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              placeholder="1,000,000đ"
              className="w-full p-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Tìm kiếm</label>
            <div className="relative">
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Tên dịch vụ..."
                className="w-full p-2 border rounded-lg pl-8"
              />
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
            </div>
          </div>
        </div>

        {(filters.category !== 'all' || filters.minPrice || filters.maxPrice || filters.search) && (
          <button
            onClick={clearFilters}
            className="mt-4 text-pink-500 hover:text-pink-600 text-sm"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Không tìm thấy dịch vụ phù hợp</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map(service => (
            <div key={service._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
              <img 
                src={service.image ? `/assets/${service.image}` : 'https://via.placeholder.com/400x300?text=Nail+Service'}
                alt={service.name || 'Dịch vụ'}
                className="w-full h-48 object-cover"
                onError={(e) => e.target.src = 'https://via.placeholder.com/400x300?text=Nail+Service'}
              />
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">{service.name || 'Dịch vụ'}</h3>
                <p className="text-gray-600 mb-4 line-clamp-2">{service.description || 'Chưa có mô tả'}</p>
                
                <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <FaClock />
                    <span>{service.duration || 30} phút</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FaMoneyBill className="text-green-600" />
                    <span className="font-semibold text-green-600">
                      {(service.price || 0).toLocaleString()}đ
                    </span>
                  </div>
                </div>

                <Link
                  to={`/booking?service=${service._id}`}
                  className="block w-full text-center bg-pink-500 text-white py-2 rounded-lg hover:bg-pink-600 transition"
                >
                  Đặt Lịch Ngay
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Services;