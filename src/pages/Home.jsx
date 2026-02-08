import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Input from '../components/Input';
import Button from '../components/Button';
import { useGame } from '../contexts/GameContext';

const Home = () => {
  const navigate = useNavigate();
  const { login, currentTheme } = useGame();
  const [formData, setFormData] = useState({
    customerId: '',
    orderNumber: '',
  });
  const [error, setError] = useState('');

  const handleInputChange = (field) => (e) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { customerId, orderNumber } = formData;

    if (!customerId.trim() || !orderNumber.trim()) {
      setError('請輸入完整的客戶編號與訂單號碼');
      return;
    }

    // Login using context
    const success = login(customerId, orderNumber);
    if (success) {
      navigate('/game');
    }
  };

  // --- Dynamic Styles based on Theme ---
  const isMinimalist = currentTheme.id === 'minimalist';
  const isKawaii = currentTheme.id === 'kawaii';
  const isCyber = currentTheme.id === 'cyberNeon';

  return (
    <Layout title="" hideHeader={true}>
      <div className={`home-container theme-${currentTheme.id}`}>

        {/* === Logo Section (Dynamic) === */}
        <div className="logo-section animate-pop">
          <div className="logo-wrapper">
            <h1 className="main-logo-text">爬格子大抽獎</h1>

            {/* Minimalist (Blue Festive) Decorations */}
            {isMinimalist && (
              <>
                <div className="decoration ribbon-left">🎗️</div>
                <div className="decoration gift-top">🎁</div>
                <div className="decoration ribbon-right">🎗️</div>
                <div className="decoration spark-1">✨</div>
                <div className="decoration spark-2">✨</div>
              </>
            )}

            {/* Kawaii Decorations (Animals & Dango) */}
            {isKawaii && (
              <>
                <div className="decoration bear-top-left">🐻</div>
                <div className="decoration cat-top-right">🐱</div>
                <div className="decoration dango-bottom">🍡</div>
                <div className="decoration flower-1">🌸</div>
                <div className="decoration flower-2">🌸</div>
              </>
            )}

            {/* Cyber Decorations */}
            {isCyber && (
              <>
                <div className="decoration cyber-glitch">⚡</div>
                <div className="decoration controller">🎮</div>
              </>
            )}
          </div>
        </div>

        <h2 className="login-subtitle">抽獎登入</h2>

        {/* === Login Card === */}
        <div className={`login-card animate-fade-in ${currentTheme.id}-card`}>
          <p className="welcome-text">請輸入您的抽獎資訊</p>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <Input
                label="客戶編號 (Customer ID)"
                placeholder="例如：C001"
                value={formData.customerId}
                onChange={handleInputChange('customerId')}
                required
              />
            </div>

            <div className="input-group">
              <Input
                label="訂單號碼 (Order Number)"
                placeholder="例如：12345"
                value={formData.orderNumber}
                onChange={handleInputChange('orderNumber')}
                required
              />
            </div>

            {error && <div className="error-message animate-bounce">{error}</div>}

            <div className="button-group">
              <Button type="submit" className="start-btn">
                開始抽獎 ➔
              </Button>
            </div>
          </form>
        </div>

        <style>{`
          /* --- Global Layout --- */
          .home-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            padding-top: 2rem;
          }
          .logo-section { position: relative; margin-bottom: 1.5rem; text-align: center; }
          .logo-wrapper { position: relative; display: inline-block; }
          .decoration { position: absolute; font-size: 2.5rem; z-index: 1; font-family: "Segoe UI Emoji", sans-serif; }
          .login-subtitle {
             font-size: 2rem; margin-bottom: 2rem; font-weight: 500; letter-spacing: 1px;
             color: ${isKawaii ? '#6B5B95' : (isCyber ? '#FFF' : '#445566')};
          }
          .welcome-text { text-align: center; color: #8899AA; margin-bottom: 2.5rem; font-size: 1.1rem; letter-spacing: 1px; }
          .login-form { display: flex; flex-direction: column; gap: 2rem; }
          .button-group { margin-top: 1rem; display: flex; justify-content: center; }
          .error-message { color: #D32F2F; background: #FFEBEE; padding: 0.8rem; border-radius: 8px; text-align: center; font-size: 0.9rem; }

          /* --- THEME SPECIFIC STYLES --- */

          /* 1. Minimalist (Blue Festive) */
          ${isMinimalist ? `
              body { background: linear-gradient(180deg, #E0F2FF 0%, #F0F8FF 40%, #FFFFFF 100%) !important; background-attachment: fixed !important; }
              .main-logo-text {
                font-size: 4rem; font-weight: 900; color: #1A4B8C; margin: 0;
                font-family: "Microsoft JhengHei", sans-serif; letter-spacing: 2px;
                text-shadow: 0px 0px 0px #CEA345, -1px -1px 0 #CEA345, 1px -1px 0 #CEA345, -1px 1px 0 #CEA345, 1px 1px 0 #CEA345, 3px 3px 5px rgba(0,0,0,0.2);
                position: relative; z-index: 2;
              }
              .gift-top { top: -30px; left: 50%; transform: translateX(-50%) rotate(5deg); font-size: 3rem; z-index: 3; }
              .ribbon-left { top: 0; left: -50px; transform: rotate(-15deg); font-size: 3rem; }
              .ribbon-right { top: 10px; right: -50px; transform: rotate(15deg); font-size: 3rem; }
              .spark-1 { top: -20px; left: -20px; font-size: 1.5rem; color: #FFD700; animation: blink 2s infinite; }
              .spark-2 { bottom: 0; right: -30px; font-size: 1.5rem; color: #FFD700; animation: blink 2s infinite 1s; }
              
              .login-card {
                background: #FFFFFF; padding: 3rem 3rem; border-radius: 20px;
                box-shadow: 0 15px 35px rgba(0, 70, 120, 0.08); width: 100%; max-width: 480px;
              }
              .start-btn {
                 width: 100%; border-radius: 50px; padding: 15px; font-size: 1.2rem; font-weight: bold;
                 background: #0088CC !important; border: none; color: white; cursor: pointer; transition: background 0.2s;
              }
              .start-btn:hover { background: #0077B3 !important; }
              
              /* Input Styling (Underline) */
              .input-group input {
                background: transparent; border: none; border-bottom: 1px solid #EEEEEE; border-radius: 0;
                padding: 10px 5px; font-size: 1.1rem; color: #333; width: 100%; outline: none;
              }
              .input-group input:focus { border-bottom-color: #0088CC; }
          ` : ''}

          /* 2. Kawaii (Pink Cute) */
          ${isKawaii ? `
              body { 
                  background-color: #FFEFF2 !important; 
                  background-image: radial-gradient(#FFB7B2 15%, transparent 16%), radial-gradient(#FFB7B2 15%, transparent 16%) !important;
                  background-size: 40px 40px !important;
                  background-position: 0 0, 20px 20px !important;
                  background-attachment: fixed !important;
              }
              .main-logo-text {
                font-size: 4rem; font-weight: 900; color: #6B3E2E; margin: 0; /* Brownish Text */
                font-family: "Microsoft JhengHei", "Rounded Mplus 1c", sans-serif; letter-spacing: 2px;
                text-shadow: 2px 2px 0px #FFF, 5px 5px 0px rgba(0,0,0,0.1);
                position: relative; z-index: 2;
              }
              
              .bear-top-left { top: -35px; left: -50px; font-size: 3.5rem; transform: rotate(-15deg); z-index: 3; }
              .cat-top-right { top: -20px; right: -60px; font-size: 3.5rem; transform: rotate(10deg); z-index: 3; }
              .dango-bottom { bottom: -15px; left: 45%; font-size: 2.5rem; z-index: 3; }
              .flower-1 { top: 0px; left: -80px; font-size: 2rem; animation: float 3s infinite; }
              .flower-2 { top: 10px; right: -80px; font-size: 2rem; animation: float 3s infinite 1.5s; }

              .login-card {
                background: #FFF; padding: 2.5rem; border-radius: 30px;
                border: 4px solid #FFB7B2; /* Pink Border */
                box-shadow: 8px 8px 0px rgba(255, 183, 178, 0.4);
                width: 100%; max-width: 450px;
              }
              
              .start-btn {
                 width: 100%; border-radius: 50px; padding: 15px; font-size: 1.2rem; font-weight: bold;
                 background: #F48FB1 !important; /* Pink Button */
                 border: none; color: white; cursor: pointer; 
                 box-shadow: 0 4px 6px rgba(244, 143, 177, 0.3);
                 transition: transform 0.2s;
              }
              .start-btn:hover { transform: scale(1.05); }

              /* Input Styling (Pill Shape) */
              .input-group input {
                background: #FFEBEE; /* Light Pink BG for ALL inputs */
                border: 2px solid transparent; border-radius: 50px !important;
                padding: 12px 20px !important; font-size: 1rem; color: #555; width: 100%; outline: none;
                margin-top: 5px; box-sizing: border-box; /* Fix for overflow */
              }
              
              .input-group input:focus { border-color: #FFB7B2; background: #FFF; }
          ` : ''}

          /* 3. Cyber Neon (Dark) */
          ${isCyber ? `
              body { background: #0D0221 !important; }
              .main-logo-text {
                 color: #D900FF; text-shadow: 0 0 10px #00FF99, 0 0 20px #00FF99;
                 font-family: 'Courier New', monospace; font-weight: 900; font-size: 3.5rem;
              }
              .login-card {
                 background: rgba(13, 2, 33, 0.9); border: 2px solid #00FF99;
                 box-shadow: 0 0 15px #D900FF; padding: 3rem; border-radius: 10px; width: 100%; max-width: 480px;
              }
              .start-btn {
                 background: transparent !important; border: 2px solid #00FF99; color: #00FF99;
                 width: 100%; padding: 15px; font-size: 1.2rem; cursor: pointer;
                 text-shadow: 0 0 5px #00FF99; box-shadow: 0 0 10px rgba(0,255,153,0.3);
              }
              .start-btn:hover { background: #00FF99 !important; color: #000; }
              .input-group input {
                 background: #222034; border: 1px solid #D900FF; color: #FFF; padding: 10px; width: 100%;
              }
              .welcome-text { color: #00FF99; }
          ` : ''}

           @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
           @keyframes float { 0% { transform: translateY(0); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0); } }
           @media (max-width: 600px) {
             .main-logo-text { font-size: 2.5rem; }
             .login-card { padding: 1.5rem; }
             .decoration { font-size: 1.8rem; }
           }
        `}</style>
      </div>
    </Layout>
  );
};
export default Home;
