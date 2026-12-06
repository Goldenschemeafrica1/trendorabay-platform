import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme, selectTheme } from '../store/slices/uiSlice';
import './ThemeToggle.css';

const ThemeToggle = () => {
  const theme = useSelector(selectTheme);
  const dispatch = useDispatch();

  return (
    <button
      className="app-theme-toggle"
      onClick={() => dispatch(toggleTheme())}
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? '☀' : '☾'}
    </button>
  );
};

export default ThemeToggle;
