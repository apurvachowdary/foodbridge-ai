
import { useEffect, useState } from 'react';

const API_URL = 'https://foodbridge-ai-api.onrender.com';

function NGOMatching() {
  const [matches, setMatches] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);
  const [reviewedDonations, setReviewedDonations] = useState({});

  async function findMatches() {
    try {
      setError('');

      // Fetch donations and NGOs from Supabase through FastAPI
      const [donationsResponse, ngosResponse] = await Promise.all([
        fetch(`${API_URL}/donations`),
        fetch(`${API_URL}/ngos`)
      ]);

      if (!donationsResponse.ok || !ngosResponse.ok) {
        throw new Error('Could not fetch donations or NGOs.');
      }

      const donations = await donationsResponse.json();
      const ngos = await ngosResponse.json();

      const pendingDonations = donations.filter(
        donation => donation.status === 'Pending'
      );

      const results = pendingDonations.map(donation => {
        const quantity = Number(donation.quantity);

        const suitableNGOs = ngos
          .map(ngo => {
            const sameLocation =
              String(ngo.location || '').trim().toLowerCase() ===
              String(donation.location || '').trim().toLowerCase();

            const capacity = Number(ngo.capacity);
            const enoughCapacity = capacity >= quantity;

            const locationScore = sameLocation ? 50 : 0;

            const capacityScore =
              capacity > 0
                ? Math.round((quantity / capacity) * 50)
                : 0;

            const matchScore = Math.min(
              100,
              locationScore + capacityScore
            );

            return {
              ...ngo,
              sameLocation,
              enoughCapacity,
              matchScore
            };
          })
          .filter(ngo => ngo.enoughCapacity)
          .sort((a, b) => b.matchScore - a.matchScore);

        return {
          ...donation,
          suitableNGOs
        };
      });

      setMatches(results);
    } catch (err) {
      console.error('NGO matching error:', err);

      setError(
        'Unable to load donations or NGOs. Please check your backend connection.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    findMatches();

    window.addEventListener('foodbridge-update', findMatches);
    window.addEventListener('storage', findMatches);

    return () => {
      window.removeEventListener('foodbridge-update', findMatches);
      window.removeEventListener('storage', findMatches);
    };
  }, []);

  function handleReviewChange(donationId, checked) {
    setReviewedDonations(previous => ({
      ...previous,
      [donationId]: checked
    }));
  }

  async function handleAcceptDonation(donationId, ngoName) {
    if (!reviewedDonations[donationId]) {
      setNotice('Please review the donation details first.');
      return;
    }

    setAcceptingId(donationId);
    setNotice('');
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/donations/${donationId}/accept`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ngoName: ngoName,
            humanReviewAcknowledged: true
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || 'Donation acceptance failed.'
        );
      }

      setNotice(
        `${ngoName} accepted ${result.donation.foodName} successfully!`
      );

      setReviewedDonations(previous => ({
        ...previous,
        [donationId]: false
      }));

      await findMatches();

      window.dispatchEvent(
        new Event('foodbridge-update')
      );

    } catch (err) {
      setError(err.message || 'Could not accept donation.');
    } finally {
      setAcceptingId(null);
    }
  }

  function getSafetyReview(donation) {
    return [
      {
        label: 'Food name',
        complete: Boolean(
          String(donation.foodName || '').trim()
        )
      },
      {
        label: 'Food category',
        complete: Boolean(
          String(donation.foodType || '').trim()
        )
      },
      {
        label: 'Meal quantity',
        complete: Number(donation.quantity) > 0
      },
      {
        label: 'Pickup location',
        complete: Boolean(
          String(donation.location || '').trim()
        )
      },
      {
        label: 'Preparation time',
        complete:
          Boolean(donation.preparationTime) &&
          !Number.isNaN(
            Date.parse(donation.preparationTime)
          )
      }
    ];
  }

  return (
    <section className="matching-section" id="matching">

      <div className="matching-heading">
        <span>SMART NGO MATCHING</span>
        <h2>🤖 AI NGO Matching Engine</h2>
        <p>
          Finding suitable NGO partners for surplus food donations.
        </p>
      </div>

      {notice && (
        <div className="acceptance-notice">
          ✓ {notice}
        </div>
      )}

      {error && (
        <div className="safety-warning">
          ⚠ {error}
        </div>
      )}

      {loading ? (
        <div className="matching-empty">
          <h3>Loading donations...</h3>
          <p>Connecting to FoodBridge AI database.</p>
        </div>
      ) : matches.length === 0 ? (
        <div className="matching-empty">
          <h3>🍱 No Pending Donations</h3>
          <p>
            Submit a food donation to discover suitable NGO partners.
          </p>
        </div>
      ) : (
        <div className="matching-list">

          {matches.map(donation => {
            const safetyChecks = getSafetyReview(donation);

            const completedChecks = safetyChecks.filter(
              check => check.complete
            ).length;

            const missingChecks = safetyChecks.filter(
              check => !check.complete
            );

            return (
              <div className="matching-card" key={donation.id}>

                <div className="matching-donation">
                  <h3>🍱 {donation.foodName}</h3>

                  <p>
                    <strong>Donor:</strong> {donation.donorName}
                  </p>

                  <p>
                    <strong>Quantity:</strong> {donation.quantity} meals
                  </p>

                  <p>
                    <strong>Location:</strong> {donation.location}
                  </p>
                </div>

                <div className="matching-results">

                  <div className="safety-review">
                    <h4>🛡️ Food Safety Review Agent</h4>

                    <p className="safety-progress">
                      Information checks: {completedChecks}/5 completed
                    </p>

                    {safetyChecks.map(check => (
                      <div
                        className="safety-check"
                        key={check.label}
                      >
                        <span>
                          {check.complete ? '✓' : '⚠'}
                        </span>

                        <span>{check.label}</span>

                        <strong>
                          {check.complete ? 'Provided' : 'Missing'}
                        </strong>
                      </div>
                    ))}

                    {missingChecks.length > 0 && (
                      <p className="safety-warning">
                        ⚠ Missing information:{' '}
                        {missingChecks.map(
                          check => check.label
                        ).join(', ')}
                      </p>
                    )}

                    <div className="safety-human-review">
                      <strong>Human review required</strong>
                      <p>
                        These checks only verify submitted information.
                        They do not determine whether food is safe to eat.
                        A responsible human must verify food handling,
                        storage, freshness and collection conditions.
                      </p>
                    </div>
                  </div>

                  <h4>🤝 Suitable NGO Partners</h4>

                  {donation.suitableNGOs.length === 0 ? (
                    <p className="no-match">
                      No suitable NGO found. Try registering an NGO
                      with sufficient capacity.
                    </p>
                  ) : (
                    donation.suitableNGOs.map(ngo => (
                      <div
                        className="matched-ngo"
                        key={ngo.id}
                      >

                        <h4>{ngo.ngoName}</h4>

                        <p>Contact: {ngo.contactPerson}</p>
                        <p>Location: {ngo.location}</p>

                        <p>
                          Collection Capacity: {ngo.capacity} meals
                        </p>

                        <div className="match-score">
                          <strong>
                            Match Score: {ngo.matchScore}%
                          </strong>

                          <div className="match-score-track">
                            <div
                              className="match-score-fill"
                              style={{
                                width: `${ngo.matchScore}%`
                              }}
                            ></div>
                          </div>
                        </div>

                        <span className="match-status">
                          {ngo.sameLocation
                            ? '✓ Same Location'
                            : '✓ Capacity Available'}
                        </span>

                        <label className="human-review-checkbox">
                          <input
                            type="checkbox"
                            checked={
                              Boolean(reviewedDonations[donation.id])
                            }
                            onChange={event =>
                              handleReviewChange(
                                donation.id,
                                event.target.checked
                              )
                            }
                          />

                          I have reviewed the donation details and
                          will confirm food safety with the responsible person.
                        </label>

                        <button
                          type="button"
                          className="accept-donation-btn"
                          disabled={
                            !reviewedDonations[donation.id] ||
                            acceptingId === donation.id
                          }
                          onClick={() =>
                            handleAcceptDonation(
                              donation.id,
                              ngo.ngoName
                            )
                          }
                        >
                          {acceptingId === donation.id
                            ? 'Accepting...'
                            : '✓ Accept Donation'}
                        </button>

                      </div>
                    ))
                  )}

                </div>
              </div>
            );
          })}

        </div>
      )}

      <p className="matching-note">
        Food safety cannot be certified by this prototype.
        Human verification is required before collection.
      </p>

    </section>
  );
}

export default NGOMatching;
