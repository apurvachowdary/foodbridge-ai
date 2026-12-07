
import { useState } from 'react';

function NGOForm() {
  const [formData, setFormData] = useState({
    ngoName: '',
    contactPerson: '',
    phone: '',
    location: '',
    capacity: ''
  });

  const [message, setMessage] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const ngos = JSON.parse(
      localStorage.getItem('foodbridge-ngos') || '[]'
    );

    const newNGO = {
      ...formData,
      id: Date.now()
    };

    ngos.push(newNGO);

    localStorage.setItem(
      'foodbridge-ngos',
      JSON.stringify(ngos)
    );

    // Update impact statistics immediately
    window.dispatchEvent(
      new Event('foodbridge-update')
    );

    setMessage('NGO registered successfully!');

    setFormData({
      ngoName: '',
      contactPerson: '',
      phone: '',
      location: '',
      capacity: ''
    });
  }

  return (
    <section className="ngo-section" id="ngo">
      <div className="ngo-form">
        <h2>Register as an NGO Partner</h2>

        <p>
          Join FoodBridge AI and help distribute surplus food
          to communities in need.
        </p>

        <form onSubmit={handleSubmit}>
          <label>NGO Name</label>
          <input
            type="text"
            name="ngoName"
            placeholder="Enter NGO name"
            value={formData.ngoName}
            onChange={handleChange}
            required
          />

          <label>Contact Person</label>
          <input
            type="text"
            name="contactPerson"
            placeholder="Enter contact person's name"
            value={formData.contactPerson}
            onChange={handleChange}
            required
          />

          <label>Contact Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter contact number"
            pattern="[0-9]{10}"
            title="Enter a 10-digit phone number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <label>NGO Location</label>
          <input
            type="text"
            name="location"
            placeholder="Enter city or area"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <label>Meal Collection Capacity</label>
          <input
            type="number"
            name="capacity"
            placeholder="Maximum meals you can collect"
            min="1"
            value={formData.capacity}
            onChange={handleChange}
            required
          />

          <button type="submit">
            Register NGO
          </button>
        </form>

        {message && (
          <p className="success-message">{message}</p>
        )}
      </div>
    </section>
  );
}

export default NGOForm;
