
import { useEffect, useState } from 'react';

const API_URL = 'https://foodbridge-ai-api.onrender.com';

function ImpactStats() {
  const [stats, setStats] = useState({
    meals: 0,
    ngos: 0,
    donations: 0
  });

  const [animatedStats, setAnimatedStats] = useState({
    meals: 0,
    ngos: 0,
    donations: 0
  });

  useEffect(() => {
    let isMounted = true;

    async function updateStats() {
      try {
        // Fetch donations from Supabase through the backend
        const response = await fetch(`${API_URL}/donations`);

        if (!response.ok) {
          throw new Error('Could not fetch donations');
        }

        const donations = await response.json();

        // Calculate total meals
        const totalMeals = donations.reduce(
          (total, donation) =>
            total + Number(donation.quantity || 0),
          0
        );

        // NGO count temporarily comes from localStorage
        const ngos = JSON.parse(
          localStorage.getItem('foodbridge-ngos') || '[]'
        );

        if (isMounted) {
          setStats({
            meals: totalMeals,
            ngos: ngos.length,
            donations: donations.length
          });
        }
      } catch (error) {
        console.error('Impact stats error:', error);
      }
    }

    updateStats();

    window.addEventListener('storage', updateStats);
    window.addEventListener('foodbridge-update', updateStats);

    return () => {
      isMounted = false;
      window.removeEventListener('storage', updateStats);
      window.removeEventListener('foodbridge-update', updateStats);
    };
  }, []);

  useEffect(() => {
    const duration = 1500;
    const startTime = performance.now();

    let animationFrame;

    function animate(currentTime) {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setAnimatedStats({
        meals: Math.floor(stats.meals * easedProgress),
        ngos: Math.floor(stats.ngos * easedProgress),
        donations: Math.floor(stats.donations * easedProgress)
      });

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    }

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [stats]);

  function formatCount(value) {
    return value > 0
      ? `${value.toLocaleString('en-IN')}+`
      : '0';
  }

  return (
    <section className="impact-section" id="impact">
      <div className="impact-heading">
        <span>OUR COMMUNITY IMPACT</span>
        <h2>Small Actions. Big Impact.</h2>
        <p>
          Every donation brings us one step closer
          to a world with less food waste.
        </p>
      </div>

      <div className="impact-container">
        <div className="impact-card">
          <div className="impact-icon">🍱</div>
          <h3>{formatCount(animatedStats.meals)}</h3>
          <p>Meals Listed</p>
        </div>

        <div className="impact-card">
          <div className="impact-icon">🤝</div>
          <h3>{formatCount(animatedStats.ngos)}</h3>
          <p>Registered NGOs</p>
        </div>

        <div className="impact-card">
          <div className="impact-icon">💚</div>
          <h3>{formatCount(animatedStats.donations)}</h3>
          <p>Total Donations</p>
        </div>
      </div>
    </section>
  );
}

export default ImpactStats;
