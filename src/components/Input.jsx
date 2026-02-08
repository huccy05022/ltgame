import React from 'react';

const Input = ({ label, value, onChange, placeholder, type = 'text', required = false }) => {
    return (
        <div className="input-wrapper">
            {label && <label className="input-label">{label}</label>}
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                className="kawaii-input"
            />
            <style>{`
        .input-wrapper {
          display: flex;
          flex-direction: column;
          margin-bottom: 1rem;
          width: 100%;
        }
        
        .input-label {
          margin-bottom: 0.5rem;
          color: var(--color-text);
          font-weight: bold;
          font-size: 0.95rem;
        }
        
        .kawaii-input {
          padding: 12px 16px;
          border: 2px solid var(--color-secondary);
          border-radius: var(--radius-md);
          font-size: 1rem;
          color: var(--color-text);
          background-color: var(--color-white);
          outline: none;
          transition: border-color 0.3s, box-shadow 0.3s;
          font-family: var(--font-main);
        }
        
        .kawaii-input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(255, 183, 178, 0.3);
        }
        
        .kawaii-input::placeholder {
          color: #ccc;
        }
      `}</style>
        </div>
    );
};

export default Input;
