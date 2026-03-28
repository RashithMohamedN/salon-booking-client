import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../api/axios'
import { removeToken } from '../utils/auth'
import business from '../config/business'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('bookings')
  const navigate = useNavigate()

  const handleLogout = () => {
    removeToken()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <div className="bg-purple-600 text-white px-6 py-4 flex justify-between items-center shadow">
        <div>
          <h1 className="text-lg font-bold">{business.name}</h1>
          <p className="text-purple-200 text-xs">Admin Dashboard</p>
        </div>
        <button
          onClick={handleLogout}
          className="bg-purple-700 hover:bg-purple-800 text-white text-sm px-4 py-2 rounded-xl transition"
        >
          Logout
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex gap-1 max-w-6xl mx-auto">
          {[
            { key: 'bookings', label: 'Bookings' },
            { key: 'services', label: 'Services' },
            { key: 'slots',    label: 'Slots' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-4 text-sm font-medium border-b-2 transition
                ${activeTab === tab.key
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'bookings' && <BookingsTab />}
        {activeTab === 'services' && <ServicesTab />}
        {activeTab === 'slots'    && <SlotsTab />}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// TAB 1 — BOOKINGS
// ─────────────────────────────────────────
function BookingsTab() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('ALL')
  const [search, setSearch]     = useState('')

  useEffect(() => { fetchBookings() }, [])

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const res = await API.get('/bookings')
      setBookings(res.data)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/bookings/${id}/status`, { status })
      fetchBookings()
    } catch (err) {
      alert('Failed to update status')
    }
  }

  const formatTime = (time) => {
    if (!time) return ''
    const [h, m] = time.split(':')
    const hour = parseInt(h)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    return `${hour % 12 || 12}:${m} ${ampm}`
  }

  const statusColor = (status) => {
    if (status === 'CONFIRMED') return 'bg-green-100 text-green-700'
    if (status === 'PENDING')   return 'bg-yellow-100 text-yellow-700'
    if (status === 'CANCELLED') return 'bg-red-100 text-red-600'
    return 'bg-gray-100 text-gray-600'
  }

  const filtered = bookings.filter(b => {
    const matchFilter = filter === 'ALL' || b.status === filter
    const matchSearch = search === '' ||
      b.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      b.customerPhone?.includes(search)
    return matchFilter && matchSearch
  })

  const total     = bookings.length
  const confirmed = bookings.filter(b => b.status === 'CONFIRMED').length
  const pending   = bookings.filter(b => b.status === 'PENDING').length
  const cancelled = bookings.filter(b => b.status === 'CANCELLED').length

  return (
    <div>
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total',     value: total,     color: 'bg-purple-50 text-purple-700' },
          { label: 'Confirmed', value: confirmed, color: 'bg-green-50 text-green-700'   },
          { label: 'Pending',   value: pending,   color: 'bg-yellow-50 text-yellow-700' },
          { label: 'Cancelled', value: cancelled, color: 'bg-red-50 text-red-600'       },
        ].map((card, i) => (
          <div key={i} className={`${card.color} rounded-2xl p-4 text-center`}>
            <p className="text-3xl font-bold">{card.value}</p>
            <p className="text-sm mt-1 font-medium opacity-80">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Filter + Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        <div className="flex gap-2">
          {['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition
                ${filter === f
                  ? 'bg-purple-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-purple-400'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading bookings...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">No bookings found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['#','Customer','Service','Date & Time','Amount','Status','Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((b, i) => (
                  <tr key={b.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{b.customerName}</p>
                      <p className="text-gray-400 text-xs">{b.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-700">{b.service?.name}</p>
                      <p className="text-gray-400 text-xs">{b.service?.durationMinutes} mins</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-700">{b.slot?.slotDate}</p>
                      <p className="text-gray-400 text-xs">{formatTime(b.slot?.slotTime)}</p>
                    </td>
                    <td className="px-4 py-3 text-purple-600 font-semibold">
                      ₹{b.service?.price}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${statusColor(b.status)}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {b.status !== 'CONFIRMED' && (
                          <button
                            onClick={() => updateStatus(b.id, 'CONFIRMED')}
                            className="bg-green-100 hover:bg-green-200 text-green-700 text-xs px-2 py-1 rounded-lg transition"
                          >
                            Confirm
                          </button>
                        )}
                        {b.status !== 'CANCELLED' && (
                          <button
                            onClick={() => updateStatus(b.id, 'CANCELLED')}
                            className="bg-red-100 hover:bg-red-200 text-red-600 text-xs px-2 py-1 rounded-lg transition"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="text-center mt-4">
        <button onClick={fetchBookings} className="text-purple-600 text-sm hover:underline">
          ↻ Refresh
        </button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// TAB 2 — SERVICES
// ─────────────────────────────────────────
function ServicesTab() {
  const [services, setServices]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [showForm, setShowForm]   = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({
    name: '', description: '', price: '', durationMinutes: '', isActive: true
  })

  useEffect(() => { fetchServices() }, [])

  const fetchServices = async () => {
    setLoading(true)
    try {
      const res = await API.get('/services/all')
      setServices(res.data)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const resetForm = () => {
    setForm({ name: '', description: '', price: '', durationMinutes: '', isActive: true })
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (service) => {
    setForm({
      name: service.name,
      description: service.description || '',
      price: service.price,
      durationMinutes: service.durationMinutes,
      isActive: service.isActive
    })
    setEditingId(service.id)
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!form.name || !form.price || !form.durationMinutes) {
      alert('Please fill name, price and duration')
      return
    }
    try {
      if (editingId) {
        await API.put(`/services/${editingId}`, form)
      } else {
        await API.post('/services', form)
      }
      fetchServices()
      resetForm()
    } catch (err) {
      alert('Failed to save service')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this service?')) return
    try {
      await API.delete(`/services/${id}`)
      fetchServices()
    } catch (err) {
      alert('Failed to delete service')
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-lg font-semibold text-gray-700">Manage Services</h2>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          className="bg-purple-600 hover:bg-purple-700 text-white text-sm px-4 py-2 rounded-xl transition"
        >
          + Add Service
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-5 border border-purple-100">
          <h3 className="font-semibold text-gray-700 mb-4">
            {editingId ? 'Edit Service' : 'Add New Service'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Service Name *</label>
              <input
                type="text"
                placeholder="e.g. Haircut (Men)"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Price (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 150"
                value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Duration (minutes) *</label>
              <input
                type="number"
                placeholder="e.g. 30"
                value={form.durationMinutes}
                onChange={e => setForm({ ...form, durationMinutes: e.target.value })}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
              <input
                type="text"
                placeholder="Short description"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
            <div className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="isActive"
                checked={form.isActive}
                onChange={e => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 accent-purple-600"
              />
              <label htmlFor="isActive" className="text-sm text-gray-600">Active (visible to customers)</label>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button
              onClick={handleSubmit}
              className="bg-purple-600 hover:bg-purple-700 text-white text-sm px-5 py-2 rounded-xl transition"
            >
              {editingId ? 'Update Service' : 'Save Service'}
            </button>
            <button
              onClick={resetForm}
              className="border border-gray-200 text-gray-600 text-sm px-5 py-2 rounded-xl hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Services List */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading services...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['#', 'Name', 'Description', 'Price', 'Duration', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {services.map((s, i) => (
                  <tr key={s.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{s.name}</td>
                    <td className="px-4 py-3 text-gray-500">{s.description || '—'}</td>
                    <td className="px-4 py-3 text-purple-600 font-semibold">₹{s.price}</td>
                    <td className="px-4 py-3 text-gray-600">{s.durationMinutes} mins</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium
                        ${s.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'}`}>
                        {s.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleEdit(s)}
                          className="bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs px-2 py-1 rounded-lg transition"
                        >
                          Edit
                        </button>
                        {s.isActive && (
                          <button
                            onClick={() => handleDelete(s.id)}
                            className="bg-red-100 hover:bg-red-200 text-red-600 text-xs px-2 py-1 rounded-lg transition"
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// TAB 3 — SLOTS
// ─────────────────────────────────────────
function SlotsTab() {
  const [selectedDate, setSelectedDate] = useState('')
  const [slots, setSlots]               = useState([])
  const [loading, setLoading]           = useState(false)
  const [generating, setGenerating]     = useState(false)

  const fetchSlots = async (date) => {
    setLoading(true)
    try {
      const res = await API.get(`/slots?date=${date}`)
      setSlots(res.data)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value)
    if (e.target.value) fetchSlots(e.target.value)
  }

  const generateSlots = async () => {
    if (!selectedDate) { alert('Please select a date first'); return }
    setGenerating(true)
    try {
      await API.get(`/slots/generate?date=${selectedDate}`)
      fetchSlots(selectedDate)
      alert(`Slots generated for ${selectedDate}`)
    } catch (err) {
      alert('Failed to generate slots')
    }
    setGenerating(false)
  }

  const deleteSlot = async (id) => {
    if (!window.confirm('Deactivate this slot?')) return
    try {
      await API.delete(`/slots/${id}`)
      fetchSlots(selectedDate)
    } catch (err) {
      alert('Failed to deactivate slot')
    }
  }

  const formatTime = (time) => {
    if (!time) return ''
    const [h, m] = time.split(':')
    const hour = parseInt(h)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    return `${hour % 12 || 12}:${m} ${ampm}`
  }

  const getTomorrow = () => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    return d.toISOString().split('T')[0]
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5">
        <h2 className="text-lg font-semibold text-gray-700">Manage Time Slots</h2>
        <div className="flex gap-3 items-center">
          <input
            type="date"
            min={getTomorrow()}
            value={selectedDate}
            onChange={handleDateChange}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
          <button
            onClick={generateSlots}
            disabled={generating}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white text-sm px-4 py-2 rounded-xl transition"
          >
            {generating ? 'Generating...' : 'Generate Slots'}
          </button>
        </div>
      </div>

      {/* Info box */}
      <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-5 text-sm text-purple-700">
        Select a date and click <strong>Generate Slots</strong> to create time slots (9 AM – 5 PM, 1 hour each).
        You can deactivate individual slots if the salon is unavailable at that time.
      </div>

      {/* Slots Grid */}
      {!selectedDate ? (
        <div className="text-center py-16 text-gray-400">
          <p>Select a date to view or generate slots</p>
        </div>
      ) : loading ? (
        <div className="text-center py-16 text-gray-400">Loading slots...</div>
      ) : slots.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p>No slots for this date.</p>
          <p className="text-sm mt-1">Click "Generate Slots" to create them.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {slots.map(slot => (
            <div
              key={slot.id}
              className={`rounded-xl p-3 text-center border-2 relative
                ${slot.isActive
                  ? 'bg-white border-gray-200'
                  : 'bg-gray-50 border-gray-100 opacity-50'}`}
            >
              <p className="font-semibold text-gray-800 text-sm">
                {formatTime(slot.slotTime)}
              </p>
              <span className={`text-xs mt-1 block
                ${slot.isActive ? 'text-green-600' : 'text-gray-400'}`}>
                {slot.isActive ? 'Available' : 'Inactive'}
              </span>
              {slot.isActive && (
                <button
                  onClick={() => deleteSlot(slot.id)}
                  className="mt-2 text-xs text-red-400 hover:text-red-600 transition"
                >
                  Deactivate
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}