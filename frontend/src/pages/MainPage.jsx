import React from 'react';
import CurrencyConverter from '../components/CurrencyConverter.jsx';
import '../css/MainPage.css';
const MainPage = () => {
  return (
    <div className="main-page">
      <header className="page-header">
        <p className='text15'>Шишманова Мария РП-41</p>
        <p>Практическая работа №3 - Анализ и обеспечение обработки исключительных ситуаций</p>
        <h1>Конвертер валют с текстовым вводом</h1>
        <p>Вводите суммы цифрами или прописью на русском языке</p>
      </header>
      
      <main>
        <CurrencyConverter />
      </main>
      
      
    </div>
  );
};

export default MainPage;