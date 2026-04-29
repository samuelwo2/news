import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';

const BookingForm = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedService, setSelectedService] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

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
      setServices(response.data);
    } catch (error) {
      toast.error('Failed to load services');
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      const response = await axios.get(`http://localhost:2000/api/bookings/available-slots?date=${formattedDate}`);
      setSlots(response.data);
    } catch (error) {
      toast.error('Failed to load available slots');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to book');
      return;
    }

    setLoading(true);
    try {
      const bookingData = {
        serviceId: selectedService,
        slotId: selectedSlot,
        bookingDate: selectedDate.toISOString().split('T')[0],
        notes
      };

      const response = await axios.post('http://localhost:2000/api/bookings', bookingData);
      toast.success('Booking created successfully!');
      
      // Redirect to payment
      window.location.href = `/payment/${response.data._id}`;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const selectedServiceData = services.find(s => s._id === selectedService);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Book Your Appointment</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Service Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">Select Service</label>
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
          >
            <option value="">Choose a service</option>
            {services.map(service => (
              <option key={service._id} value={service._id}>
                {service.name} - ${service.price.toLocaleString()} ({service.duration} min)
              </option>
            ))}
          </select>
          {selectedServiceData && (
            <p className="mt-2 text-sm text-gray-600">{selectedServiceData.description}</p>
          )}
        </div>

        {/* Date Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">Select Date</label>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            minDate={new Date()}
            className="w-full"
          />
        </div>

        {/* Time Slot Selection */}
        {slots.length > 0 && (
          <div>
            <label className="block text-sm font-medium mb-2">Select Time Slot</label>
            <div className="grid grid-cols-3 gap-3">
              {slots.map(slot => (
                <button
                  key={slot._id}
                  type="button"
                  onClick={() => setSelectedSlot(slot._id)}
                  className={`p-3 border rounded-lg ${
                    selectedSlot === slot._id
                      ? 'bg-pink-500 text-white'
                      : !slot.isAvailable
                      ? 'bg-gray-100 cursor-not-allowed opacity-50'
                      : 'hover:bg-pink-100'
                  }`}
                  disabled={!slot.isAvailable}
                >
                  {slot.startTime} - {slot.endTime}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium mb-2">Special Notes (Optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows="3"
            className="w-full p-2 border rounded-lg"
            placeholder="Any special requests?"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !selectedService || !selectedSlot}
          className="w-full bg-pink-500 text-white py-3 rounded-lg hover:bg-pink-600 disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Proceed to Payment'}
        </button>
      </form>
    </div>
  );
};

export default BookingForm;