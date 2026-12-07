
import { useEffect, useState } from 'react';

function Dashboard() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  async function loadDonations() {
    const response = await fetch(
      'https://foodbridge-ai-api.onrender.com/donations'
    );

    if (!response.ok) {
      throw new Error('Unable to load donations.');
    }

    const data = await response.json();
    setDonations(data);
    setError('');
  }

  useEffect(() => {
    let isMounted = true;

    async function initialLoad() {
      try {
        const response = await fetch(
          'https://foodbridge-ai-api.onrender.com/donations'
        );

        if (!response.ok) {
          throw new Error('Unable to load donations.');
        }

        const data = await response.json();

        if (isMounted) {
          setDonations(data);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(
            'Could not connect to the backend. Please check whether it is running.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    function handleUpdate() {
      initialLoad();
    }

    initialLoad();
    window.addEventListener('foodbridge-update', handleUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener(
        'foodbridge-update',
        handleUpdate
      );
    };
  }, []);

  async function updateStatus(donationId, newStatus) {
    setUpdatingId(donationId);
    setActionMessage('');

    try {
      const response = await fetch(
        `https://foodbridge-ai-api.onrender.com/donations/${donationId}/tracking`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || 'Could not update donation status.'
        );
      }

      await loadDonations();

      setActionMessage(
        `Donation successfully updated to ${newStatus}!`
      );

      window.dispatchEvent(
        new Event('foodbridge-update')
      );

    } catch (err) {
      setActionMessage(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const pendingCount = donations.filter(
    donation => donation.status === 'Pending'
  ).length;

  const acceptedCount = donations.filter(
    donation => donation.status === 'Accepted'
  ).length;

  const collectedCount = donations.filter(
    donation => donation.status === 'Collected'
  ).length;

  const completedCount = donations.filter(
    donation => donation.status === 'Completed'
  ).length;

  const totalMeals = donations.reduce(
    (total, donation) =>
      total + Number(donation.quantity || 0),
    0
  );

  function getStatusClass(status) {
    switch (status) {
      case 'Accepted':
        return 'status-accepted';
      case 'Collected':
        return 'status-collected';
      case 'Completed':
        return 'status-completed';
      default:
        return 'status-pending';
    }
  }

  return (
    <section className="dashboard" id="dashboard">
      <h2>📊 Donation Dashboard</h2>
      <p>Track food donations and NGO acceptance in one place.</p>

      {loading ? (
        <p>Loading donations from FoodBridge AI...</p>
      ) : error ? (
        <p className="empty-message">{error}</p>
      ) : (
        <>
          <div className="dashboard-stats">
            <div className="dashboard-count">
              <h3>{donations.length}</h3>
              <p>Total Donations</p>
            </div>

            <div className="dashboard-count">
              <h3>{pendingCount}</h3>
              <p>Pending Donations</p>
            </div>

            <div className="dashboard-count">
              <h3>{acceptedCount}</h3>
              <p>Accepted Donations</p>
            </div>

            <div className="dashboard-count">
              <h3>{collectedCount}</h3>
              <p>Collected Donations</p>
            </div>

            <div className="dashboard-count">
              <h3>{completedCount}</h3>
              <p>Completed Donations</p>
            </div>

            <div className="dashboard-count">
              <h3>{totalMeals}</h3>
              <p>Total Meals Listed</p>
            </div>
          </div>

          {actionMessage && (
            <p className="success-message">
              {actionMessage}
            </p>
          )}

          {donations.length === 0 ? (
            <p className="empty-message">
              No donations yet. Submit your first food donation!
            </p>
          ) : (
            <div className="donation-list">
              {donations.map(donation => (
                <div
                  className="donation-card"
                  key={donation.id}
                >
                  <h3>🍱 {donation.foodName}</h3>

                  <p>
                    <strong>Donor:</strong> {donation.donorName}
                  </p>

                  <p>
                    <strong>Quantity:</strong> {donation.quantity} meals
                  </p>

                  <p>
                    <strong>Food Type:</strong> {donation.foodType}
                  </p>

                  <p>
                    <strong>Location:</strong> {donation.location}
                  </p>

                  <p>
                    <strong>Preparation Time:</strong>{' '}
                    {donation.preparationTime
                      ? new Date(
                          donation.preparationTime
                        ).toLocaleString()
                      : 'Not provided'}
                  </p>

                  {donation.acceptedBy && (
                    <p className="accepted-ngo">
                      <strong>Accepted By:</strong>{' '}
                      {donation.acceptedBy}
                    </p>
                  )}

                  <p>
                    <strong>Current Status:</strong>
                  </p>

                  <span
                    className={getStatusClass(donation.status)}
                  >
                    {donation.status || 'Pending'}
                  </span>

                  <div className="tracking-actions">

                    {donation.status === 'Accepted' && (
                      <button
                        onClick={() =>
                          updateStatus(
                            donation.id,
                            'Collected'
                          )
                        }
                        disabled={updatingId === donation.id}
                      >
                        {updatingId === donation.id
                          ? 'Updating...'
                          : '📦 Mark as Collected'}
                      </button>
                    )}

                    {donation.status === 'Collected' && (
                      <button
                        onClick={() =>
                          updateStatus(
                            donation.id,
                            'Completed'
                          )
                        }
                        disabled={updatingId === donation.id}
                      >
                        {updatingId === donation.id
                          ? 'Updating...'
                          : '✅ Mark as Completed'}
                      </button>
                    )}

                    {donation.status === 'Pending' && (
                      <p>
                        Waiting for NGO acceptance.
                      </p>
                    )}

                    {donation.status === 'Completed' && (
                      <p>
                        🎉 Donation successfully completed!
                      </p>
                    )}

                  </div>

                  <div className="tracking-timeline">
                    <p>
                      {donation.status === 'Pending' ? '🟢' : '✓'}
                      {' '}Pending
                    </p>
                    <p>
                      {['Accepted', 'Collected', 'Completed'].includes(
                        donation.status
                      ) ? '🟢' : '⚪'} Accepted
                    </p>
                    <p>
                      {['Collected', 'Completed'].includes(
                        donation.status
                      ) ? '🟢' : '⚪'} Collected
                    </p>
                    <p>
                      {donation.status === 'Completed'
                        ? '🟢'
                        : '⚪'} Completed
                    </p>
                  </div>

                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Dashboard;
