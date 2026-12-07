
import './App.css';

import AIPeopleBackground from './AIPeopleBackground';
import DonationForm from './DonationForm';
import Dashboard from './Dashboard';
import NGOForm from './NGOForm';
import ImpactStats from './ImpactStats';
import NGOMatching from './NGOMatching';
import AgentWorkflow from './AgentWorkflow';

function App() {
  return (
    <div className="app">

      <AIPeopleBackground />

      <nav className="navbar">
        <h2>🥗 FoodBridge AI</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#impact">Our Impact</a>
          <a href="#donate">Donate</a>
          <a href="#ngo">Join as NGO</a>
          <a href="#agents">AI Agents</a>
          <a href="#matching">AI Matching</a>
          <a href="#dashboard">Dashboard</a>
        </div>
      </nav>

      <header className="hero" id="home">
        <div className="floating-food">
          <span className="food-one">🍎</span>
          <span className="food-two">🥗</span>
          <span className="food-three">🍞</span>
          <span className="food-four">🍚</span>
          <span className="food-five">🥕</span>
          <span className="food-six">🍱</span>
        </div>

        <div className="hero-content">
          <span className="hero-tag">
            AI POWERED FOOD DONATION PLATFORM
          </span>

          <h1>
            Don't Waste Food.
            <br />
            <span>Share Hope.</span>
          </h1>

          <p>
            Connecting restaurants, event organizers and NGOs
            to reduce food waste and help communities in need.
          </p>

          <div className="hero-buttons">
            <a href="#donate" className="primary-btn">
              Donate Food
            </a>

            <a href="#ngo" className="secondary-btn">
              Join as NGO
            </a>
          </div>
        </div>
      </header>

      <ImpactStats />

      <section className="about-section" id="about">
        <h2>About FoodBridge AI</h2>
        <p>
          FoodBridge AI is a smart food redistribution platform
          designed to connect surplus food donors with NGOs.
          Our goal is to reduce food waste and support communities
          through intelligent matching and coordination.
        </p>
      </section>

      <section className="how-section" id="how-it-works">
        <h2>How It Works</h2>

        <div className="steps-container">
          <div className="step-card">
            <h3>🍱 Step 1</h3>
            <p>Donors register their surplus food.</p>
          </div>

          <div className="step-card">
            <h3>🛡️ Step 2</h3>
            <p>Food information is reviewed.</p>
          </div>

          <div className="step-card">
            <h3>🤝 Step 3</h3>
            <p>Our matching engine finds suitable NGOs.</p>
          </div>

          <div className="step-card">
            <h3>🚚 Step 4</h3>
            <p>NGOs accept donations and coordinate collection.</p>
          </div>
        </div>
      </section>

      <DonationForm />
      <NGOForm />
      <AgentWorkflow />
      <NGOMatching />
      <Dashboard />

      <footer className="footer">
        <h3>🥗 FoodBridge AI</h3>
        <p>Turning Surplus Food Into Shared Hope.</p>
        <p>© 2026 FoodBridge AI. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default App;
