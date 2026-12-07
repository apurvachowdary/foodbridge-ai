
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage('');
    setIsSubmitting(true);

    try {
      const response = await fetch(
        'https://foodbridge-ai-api.onrender.com/ngos',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...formData,
            capacity: Number(formData.capacity)
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || 'NGO registration failed.'
        );
      }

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

    } catch (error) {
      setMessage(
        error.message || 'Unable to register NGO. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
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

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Registering...' : 'Register NGO'}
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
