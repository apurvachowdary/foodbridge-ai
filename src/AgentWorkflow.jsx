
import { useState } from 'react';

function AgentWorkflow() {
  const [activeAgent, setActiveAgent] = useState(0);

  const agents = [
    {
      icon: '🍱',
      name: 'Food Analysis Agent',
      description:
        'Analyzes food name, category, quantity and donation details.',
      output: 'Donation information analyzed'
    },
    {
      icon: '🛡️',
      name: 'Food Safety Review Agent',
      description:
        'Checks submitted information and flags missing details for human review.',
      output: 'Information review completed'
    },
    {
      icon: '🤝',
      name: 'NGO Matching Agent',
      description:
        'Finds suitable NGO partners using location and meal capacity.',
      output: 'Suitable NGO partners identified'
    },
    {
      icon: '🚚',
      name: 'Coordination Agent',
      description:
        'Tracks NGO acceptance and coordinates the donation collection workflow.',
      output: 'Donation coordination ready'
    }
  ];

  function runWorkflow() {
    setActiveAgent(previous =>
      previous >= agents.length - 1 ? 0 : previous + 1
    );
  }

  return (
    <section className="agent-workflow" id="agents">
      <div className="agent-heading">
        <span>INTELLIGENT AUTOMATION</span>
        <h2>🤖 FoodBridge AI Multi-Agent System</h2>
        <p>
          Four specialized agents working together to coordinate
          surplus food donations.
        </p>
      </div>

      <div className="agent-list">
        {agents.map((agent, index) => (
          <div
            className={`agent-card ${
              activeAgent === index ? 'agent-active' : ''
            }`}
            key={agent.name}
          >
            <div className="agent-icon">{agent.icon}</div>

            <div className="agent-info">
              <span className="agent-number">
                AGENT 0{index + 1}
              </span>

              <h3>{agent.name}</h3>
              <p>{agent.description}</p>

              <span className="agent-output">
                {agent.output}
              </span>
            </div>

            <div className="agent-indicator">
              {activeAgent === index ? 'ACTIVE' : 'READY'}
            </div>
          </div>
        ))}
      </div>

      <div className="agent-demo">
        <h3>⚡ Workflow Demonstration</h3>

        <p>
          Current stage: <strong>{agents[activeAgent].name}</strong>
        </p>

        <p>{agents[activeAgent].description}</p>

        <button onClick={runWorkflow}>
          Run Next Agent →
        </button>

        <p className="agent-demo-note">
          Demo simulation: this panel illustrates the planned
          workflow. It does not execute four independent AI models.
        </p>
      </div>
    </section>
  );
}

export default AgentWorkflow;
