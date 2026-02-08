import React from 'react';

const Button = ({ children, onClick, variant = 'primary', disabled = false, type = 'button', className = '' }) => {
    const getBackgroundColor = () => {
        switch (variant) {
            case 'secondary': return 'var(--color-secondary)';
            case 'accent': return 'var(--color-accent)';
            case 'danger': return 'var(--color-error)';
            default: return 'var(--color-primary)';
        }
    };

    return (
        <button
            className={`kawaii-btn ${className} ${disabled ? 'disabled' : ''}`}
            onClick={onClick}
            disabled={disabled}
            type={type}
        >
            {children}
            <style>{`
        .kawaii-btn {
          background-color: ${getBackgroundColor()};
          color: var(--color-white);
          border: none;
          padding: 12px 24px;
          border-radius: var(--radius-lg);
          font-size: 1.1rem;
          font-weight: bold;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 0 rgba(0,0,0,0.1);
          text-shadow: 1px 1px 0 rgba(0,0,0,0.1);
        }
        
        .kawaii-btn:hover:not(.disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 0 rgba(0,0,0,0.1);
        }
        
        .kawaii-btn:active:not(.disabled) {
          transform: translateY(2px);
          box-shadow: 0 2px 0 rgba(0,0,0,0.1);
        }

        .kawaii-btn.disabled {
          opacity: 0.6;
          cursor: not-allowed;
          filter: grayscale(0.5);
        }
      `}</style>
        </button>
    );
};

export default Button;
