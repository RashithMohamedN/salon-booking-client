import { useState, useEffect } from 'react'
import API from '../api/axios'
import business from '../config/business'

export default function BookingPage() {
  const [services, setServices] = useState([])
  const [selectedService, setSelectedService] = useState(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [slots, setSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [form, setForm] = useState({ customerName: '', customerPhone: '' })
  const [step, setStep] = useState(1) // 1=service, 2=slot, 3=details, 4=confirm
  const [loading, setLoading] = useState(false)
  const [bookingDone, setBookingDone] = useState(false)
  const [bookingResult, setBookingResult] = useState(null)

  // Load services on page load
  useEffect(() => {
    API.get('/services')
      .then(res => setServices(res.data))
      .catch(err => console.error('Failed to load services', err))
  }, [])

  // Load slots when date is selected
  useEffect(() => {
    if (selectedDate) {
      API.get(`/slots/available?date=${selectedDate}`)
        .then(res => setSlots(res.data))
        .catch(err => console.error('Failed to load slots', err))
    }
  }, [selectedDate])

  // Get tomorrow's date as minimum selectable date
  const getMinDate = () => {
    const d = new Date()
    d.setDate(d.getDate() + business.minBookingDaysAhead)
    return d.toISOString().split('T')[0]
  }

  const getMaxDate = () => {
    const d = new Date()
    d.setDate(d.getDate() + business.maxBookingDaysAhead)
    return d.toISOString().split('T')[0]
  }

  // Format time from "09:00:00" to "9:00 AM"
  const formatTime = (time) => {
    const [h, m] = time.split(':')
    const hour = parseInt(h)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${m} ${ampm}`
  }

  const handleBooking = async () => {
    if (!form.customerName || !form.customerPhone) {
      alert('Please enter your name and phone number')
      return
    }
    setLoading(true)
    try {
      const res = await API.post('/bookings', {
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        serviceId: selectedService.id,
        slotId: selectedSlot.id,
      })
      setBookingResult(res.data)
      setBookingDone(true)
    } catch (err) {
      alert('Booking failed. Please try again.')
    }
    setLoading(false)
  }

  // WhatsApp confirmation message
  const sendWhatsApp = () => {
    const message = encodeURIComponent(
    business.whatsappMessage(
    form.customerName,
    form.customerPhone,
    selectedService.name,
    selectedDate,
    formatTime(selectedSlot.slotTime)
    )
  )
  window.open(`https://wa.me/${business.whatsapp}?text=${message}`, '_blank')
  }

  // ── BOOKING SUCCESS SCREEN ──
  if (bookingDone) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-500 mb-6">Your appointment has been booked successfully.</p>

          <div className="bg-gray-50 rounded-xl p-4 text-left mb-6 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Name</span>
              <span className="font-medium text-sm">{form.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Service</span>
              <span className="font-medium text-sm">{selectedService.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Date</span>
              <span className="font-medium text-sm">{selectedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Time</span>
              <span className="font-medium text-sm">{formatTime(selectedSlot.slotTime)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Amount</span>
              <span className="font-medium text-sm text-purple-600">₹{selectedService.price}</span>
            </div>
          </div>

          <button
            onClick={sendWhatsApp}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.118 1.528 5.856L0 24l6.338-1.498A11.946 11.946 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.79 9.79 0 01-5.002-1.368l-.36-.213-3.763.89.945-3.658-.234-.376A9.818 9.818 0 012.182 12c0-5.421 4.397-9.818 9.818-9.818 5.421 0 9.818 4.397 9.818 9.818 0 5.421-4.397 9.818-9.818 9.818z"/>
            </svg>
            Send WhatsApp Confirmation
          </button>

          <button
            onClick={() => { setBookingDone(false); setStep(1); setSelectedService(null); setSelectedSlot(null); setSelectedDate(''); setForm({ customerName: '', customerPhone: '' }) }}
            className="w-full mt-3 border border-gray-200 text-gray-600 font-medium py-3 rounded-xl hover:bg-gray-50 transition"
          >
            Book Another Appointment
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-purple-600 text-white py-6 px-4 text-center shadow">
        <h1 className="text-2xl font-bold">{business.name}</h1>
        <p className="text-purple-200 text-sm mt-1">{business.tagline}</p>
      </div>

      {/* Step Indicator */}
      <div className="flex justify-center gap-2 py-4 px-4">
        {['Service', 'Date & Slot', 'Your Details'].map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
              ${step > i + 1 ? 'bg-green-500 text-white' :
                step === i + 1 ? 'bg-purple-600 text-white' :
                'bg-gray-200 text-gray-500'}`}>
              {step > i + 1 ? '✓' : i + 1}
            </div>
            <span className={`text-xs hidden sm:block ${step === i + 1 ? 'text-purple-600 font-medium' : 'text-gray-400'}`}>
              {label}
            </span>
            {i < 2 && <div className="w-6 h-px bg-gray-300" />}
          </div>
        ))}
      </div>

      <div className="max-w-2xl mx-auto px-4 pb-10">

        {/* STEP 1 — SELECT SERVICE */}
        {step === 1 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Choose a Service</h2>
            <div className="grid gap-3">
              {services.map(service => (
                <div
                  key={service.id}
                  onClick={() => { setSelectedService(service); setStep(2) }}
                  className="bg-white rounded-xl p-4 shadow-sm border-2 cursor-pointer hover:border-purple-400 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800">{service.name}</h3>
                      <p className="text-gray-500 text-sm mt-1">{service.description}</p>
                      <span className="text-xs text-gray-400 mt-1 block">
                        Duration: {service.durationMinutes} mins
                      </span>
                    </div>
                    <div className="text-right ml-4">
                      <span className="text-purple-600 font-bold text-lg">₹{service.price}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2 — SELECT DATE & SLOT */}
        {step === 2 && (
          <div>
            <button onClick={() => setStep(1)} className="text-purple-600 text-sm mb-4 flex items-center gap-1 hover:underline">
              ← Back to services
            </button>

            <div className="bg-white rounded-xl p-4 shadow-sm mb-4 border border-purple-100">
              <p className="text-sm text-gray-500">Selected service</p>
              <p className="font-semibold text-gray-800">{selectedService?.name}</p>
              <p className="text-purple-600 font-bold">₹{selectedService?.price}</p>
            </div>

            <h2 className="text-lg font-semibold text-gray-700 mb-3">Pick a Date</h2>
            <input
              type="date"
              min={getMinDate()} max={getMaxDate()}
              value={selectedDate}
              onChange={e => { setSelectedDate(e.target.value); setSelectedSlot(null) }}
              className="w-full border border-gray-200 rounded-xl p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />

            {selectedDate && (
              <>
                <h2 className="text-lg font-semibold text-gray-700 mb-3">Available Time Slots</h2>
                {slots.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <p>No slots available for this date.</p>
                    <p className="text-sm mt-1">Please try another date.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {slots.map(slot => (
                      <button
                        key={slot.id}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-3 rounded-xl text-sm font-medium border-2 transition
                          ${selectedSlot?.id === slot.id
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-purple-400'}`}
                      >
                        {formatTime(slot.slotTime)}
                      </button>
                    ))}
                  </div>
                )}

                {selectedSlot && (
                  <button
                    onClick={() => setStep(3)}
                    className="w-full mt-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition"
                  >
                    Continue →
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* STEP 3 — CUSTOMER DETAILS */}
        {step === 3 && (
          <div>
            <button onClick={() => setStep(2)} className="text-purple-600 text-sm mb-4 flex items-center gap-1 hover:underline">
              ← Back to slots
            </button>

            <div className="bg-white rounded-xl p-4 shadow-sm mb-5 border border-purple-100 space-y-1">
              <p className="text-sm text-gray-500">Your appointment summary</p>
              <p className="font-semibold text-gray-800">{selectedService?.name}</p>
              <p className="text-sm text-gray-600">{selectedDate} at {selectedSlot && formatTime(selectedSlot.slotTime)}</p>
              <p className="text-purple-600 font-bold">₹{selectedService?.price}</p>
            </div>

            <h2 className="text-lg font-semibold text-gray-700 mb-4">Your Details</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={form.customerName}
                  onChange={e => setForm({ ...form, customerName: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="Enter your mobile number"
                  value={form.customerPhone}
                  onChange={e => setForm({ ...form, customerPhone: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
            </div>

            <button
              onClick={handleBooking}
              disabled={loading}
              className="w-full mt-6 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-semibold py-3 rounded-xl transition"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        )}

      </div>
    </div>
  )
}