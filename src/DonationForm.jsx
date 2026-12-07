
import { useState } from 'react';

function DonationForm() {
  const [formData, setFormData] = useState({
    donorName: '',
    foodName: '',
    quantity: '',
    foodType: 'Vegetarian',
    location: '',
    preparationTime: ''
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      // Send donation to Python FastAPI backend
      const response = await fetch(
        'https://foodbridge-ai-api.onrender.com/donations',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      );

      if (!response.ok) {
        throw new Error('Could not submit donation.');
      }

      const result = await response.json();
      const newDonation = result.donation;

      // Keep local dashboard compatible
      const donations = JSON.parse(
        localStorage.getItem('foodbridge-donations') || '[]'
      );

      donations.push(newDonation);

      localStorage.setItem(
        'foodbridge-donations',
        JSON.stringify(donations)
      );

      window.dispatchEvent(
        new Event('foodbridge-update')
      );

      setMessage(
        'Donation submitted successfully to FoodBridge AI!'
      );

      setFormData({
        donorName: '',
        foodName: '',
        quantity: '',
        foodType: 'Vegetarian',
        location: '',
        preparationTime: ''
      });

    } catch (error) {
      setMessage(
        'Submission failed. Please check whether the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="donation-form" id="donate">
      <h2>Donate Surplus Food</h2>
      <p>Share your extra food with people in need.</p>

      <form onSubmit={handleSubmit}>
        <label>Donor Name</label>
        <input
          type="text"
          name="donorName"
          placeholder="Restaurant or organizer name"
          value={formData.donorName}
          onChange={handleChange}
          required
        />

        <label>Food Name</label>
        <input
          type="text"
          name="foodName"
          placeholder="Example: Vegetable Rice"
          value={formData.foodName}
          onChange={handleChange}
          required
        />

        <label>Food Quantity (in meals)</label>
        <input
          type="number"
          name="quantity"
          placeholder="Enter number of meals"
          min="1"
          value={formData.quantity}
          onChange={handleChange}
          required
        />

        <label>Food Type</label>
        <select
          name="foodType"
          value={formData.foodType}
          onChange={handleChange}
        >
          <option>Vegetarian</option>
          <option>Non-Vegetarian</option>
          <option>Vegan</option>
        </select>

        <label>Pickup Location</label>
        <input
          type="text"
          name="location"
          placeholder="Enter location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <label>Preparation Time</label>
        <input
          type="datetime-local"
          name="preparationTime"
          value={formData.preparationTime}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Donation'}
        </button>
      </form>

      {message && (
        <p className="success-message">{message}</p>
      )}
    </div>
  );
}

export default DonationForm;
