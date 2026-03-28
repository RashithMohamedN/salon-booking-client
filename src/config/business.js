const business = {
  name:        'Glamour Salon',
  tagline:     'Book your appointment online',
  phone:       '9876543210',
  whatsapp:    '919876543210',
  address:     'No. 12, Anna Nagar, Madurai - 625020',
  email:       'glamoursalon@gmail.com',

  colors: {
    primary:      '#9333ea',
    primaryDark:  '#7e22ce',
    primaryLight: '#f3e8ff',
  },

  showDefaultCredentials: false,

  minBookingDaysAhead: 1,
  maxBookingDaysAhead: 30,

  whatsappMessage: (name, phone, service, date, time) =>
    `Hi! I just booked an appointment.\n\n` +
    `Name: ${name}\n` +
    `Phone: ${phone}\n` +
    `Service: ${service}\n` +
    `Date: ${date}\n` +
    `Time: ${time}\n\n` +
    `Please confirm my booking. Thank you!`
}

export default business