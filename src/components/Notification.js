import React, { useEffect } from 'react';
import '../styles/Notification.css';

const Notification = ({ message, type }) => {
  useEffect(() => {
    const notification = document.querySelector('.notification');
    if (notification) {
      notification.classList.add('show');
    }
  }, []);

  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️'
  };

  return (
    <div className={`notification notification-${type}`}>
      <span className="notification-icon">{icons[type]}</span>
      <span className="notification-message">{message}</span>
    </div>
  );
};

export default Notification;