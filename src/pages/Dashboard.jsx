import React, { useState } from 'react';
import './Dashboard.css';

function Dashboard({ user, currentPage, setCurrentPage, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="dashboard-grid">
            <div className="card welcome-card">
              <h2>Welcome back, {user.name}!</h2>
              <p>Here is your academic overview for the current semester.</p>
              <div className="quick-stats">
                <div className="stat-item">
                  <span className="stat-label">Semester</span>
                  <span className="stat-value">5th Semester</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Roll Number</span>
                  <span className="stat-value">2023-CS-104</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">CGPA</span>
                  <span className="stat-value">8.92</span>
                </div>
              </div>
            </div>

            <div className="card widget-card attendance-widget" onClick={() => setActiveTab('attendance')}>
              <div className="widget-header">
                <h3>Attendance</h3>
                <span className="view-more">Details &rarr;</span>
              </div>
              <div className="circular-progress">
                <svg viewBox="0 0 36 36" className="circular-chart">
                  <path className="circle-bg"
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path className="circle"
                    strokeDasharray="85, 100"
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <text x="18" y="20.35" className="percentage">85%</text>
                </svg>
              </div>
              <p className="widget-desc">Overall attendance is good. No shortage warnings.</p>
            </div>

            <div className="card widget-card marks-widget" onClick={() => setActiveTab('marks')}>
              <div className="widget-header">
                <h3>Mid-Term Marks</h3>
                <span className="view-more">Details &rarr;</span>
              </div>
              <div className="marks-summary">
                <div className="marks-row">
                  <span>Web Technology</span>
                  <span className="score">45/50</span>
                </div>
                <div className="marks-row">
                  <span>Software Engineering</span>
                  <span className="score">42/50</span>
                </div>
                <div className="marks-row">
                  <span>Computer Networks</span>
                  <span className="score">38/50</span>
                </div>
              </div>
              <p className="widget-desc">Highest marks achieved in Web Technology.</p>
            </div>

            <div className="card source-code-card">
              <h3>Source Code Integration</h3>
              <p>You can share the source code of any Chalkpad Pro page you want to clone.</p>
              <div className="source-info-box">
                <div className="box-title">How to share:</div>
                <ul>
                  <li>Paste the HTML / CSS / JS code here in our chat</li>
                  <li>Or save them directly inside the <code>chalkpad pro</code> folder</li>
                </ul>
              </div>
              <p className="status-note">Once you share them, they will be beautifully cloned and integrated as tabs in this dashboard!</p>
            </div>
          </div>
        );

      case 'attendance':
        return (
          <div className="inner-page">
            <h2>Attendance Record</h2>
            <p className="subtitle">Detailed breakdown of subject-wise attendance.</p>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Subject Code</th>
                    <th>Subject Name</th>
                    <th>Delivered</th>
                    <th>Attended</th>
                    <th>Percentage</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>CS-501</td>
                    <td>Web Technology</td>
                    <td>36</td>
                    <td>32</td>
                    <td><strong>88.8%</strong></td>
                    <td><span className="badge safe">Safe</span></td>
                  </tr>
                  <tr>
                    <td>CS-502</td>
                    <td>Computer Networks</td>
                    <td>40</td>
                    <td>34</td>
                    <td><strong>85.0%</strong></td>
                    <td><span className="badge safe">Safe</span></td>
                  </tr>
                  <tr>
                    <td>CS-503</td>
                    <td>Software Engineering</td>
                    <td>30</td>
                    <td>26</td>
                    <td><strong>86.6%</strong></td>
                    <td><span className="badge safe">Safe</span></td>
                  </tr>
                  <tr>
                    <td>CS-504</td>
                    <td>Formal Languages & Automata</td>
                    <td>35</td>
                    <td>27</td>
                    <td><strong>77.1%</strong></td>
                    <td><span className="badge warning">Warning</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'marks':
        return (
          <div className="inner-page">
            <h2>Internal Assessment Marks</h2>
            <p className="subtitle">Semester assessment scores and review.</p>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Mid-Term (50)</th>
                    <th>Assignments (10)</th>
                    <th>Quizzes (10)</th>
                    <th>Total Obtained</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Web Technology</td>
                    <td>45</td>
                    <td>9</td>
                    <td>8</td>
                    <td><strong>62/70</strong></td>
                  </tr>
                  <tr>
                    <td>Computer Networks</td>
                    <td>38</td>
                    <td>8</td>
                    <td>9</td>
                    <td><strong>55/70</strong></td>
                  </tr>
                  <tr>
                    <td>Software Engineering</td>
                    <td>42</td>
                    <td>9</td>
                    <td>8</td>
                    <td><strong>59/70</strong></td>
                  </tr>
                  <tr>
                    <td>Formal Languages & Automata</td>
                    <td>35</td>
                    <td>7</td>
                    <td>8</td>
                    <td><strong>50/70</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return <div>Page Not Found</div>;
    }
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo-badge sm">CP</div>
          <span>Chalkpad Pro</span>
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <span className="icon">📊</span> Overview
          </button>
          <button 
            className={`nav-link ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            <span className="icon">📅</span> Attendance
          </button>
          <button 
            className={`nav-link ${activeTab === 'marks' ? 'active' : ''}`}
            onClick={() => setActiveTab('marks')}
          >
            <span className="icon">📝</span> Marks
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">{user.name.charAt(0)}</div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{user.role}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            Logout &rarr;
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="main-header">
          <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          <div className="header-actions">
            <span className="academic-year">Academic Year: 2025-26</span>
          </div>
        </header>

        <section className="content-area">
          {renderContent()}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
