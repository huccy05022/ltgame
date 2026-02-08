import React from 'react';

const Layout = ({ children, title, hideHeader = false }) => {
  return (
    <div className="layout-container">
      {!hideHeader && (
        <header className="header animate-fade-in">
          <h1 className="title">{title || '爬格子大抽獎'}</h1>
        </header>
      )}
      <main className="main-content animate-fade-in" style={{ animationDelay: '0.2s' }}>
        {children}
      </main>
      <footer className="footer">
        <p>© 2026 毓秀堂貿易有限公司 All rights reserved.</p>
      </footer>

      <style>{`
        .layout-container {
          min-height: 100vh;
          background-color: var(--color-background);
          background-image: radial-gradient(var(--color-secondary) 1px, transparent 1px);
          background-size: 20px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        
        .header {
          padding: 2rem;
          text-align: center;
          width: 100%;
        }
        
        .title {
          font-family: var(--font-main);
          color: var(--color-text);
          font-size: 2.5rem;
          margin: 0;
        }

        .main-content {
          flex: 1;
          width: 100%;
          max-width: 800px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .footer {
          width: 100%;
          text-align: center;
          padding: 1rem;
          color: var(--color-text);
          opacity: 0.7;
          font-size: 0.8rem;
        }
      `}</style>
    </div>
  );
};

export default Layout;
