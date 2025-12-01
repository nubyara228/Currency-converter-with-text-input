import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiDollarSign, 
  FiArrowUp, 
  FiArrowDown, 
  FiRefreshCw, 
  FiCheckCircle,
  FiAlertCircle,
  FiCalendar,
  FiTrendingUp,
  FiInfo,
  FiX,
  FiLoader
} from 'react-icons/fi';

import { 
  FaRubleSign, 
  FaEuroSign,
  FaExchangeAlt
} from 'react-icons/fa';

import { FaYenSign } from 'react-icons/fa6';
import { GiMoneyStack } from 'react-icons/gi';

import currencyAPI from '../../api/currency';
import '../css/CurrencyConverter.css';


const CurrencyConverter = () => {
  const [amount, setAmount] = useState('');
  const [fromCurrency, setFromCurrency] = useState('RUB');
  const [toCurrency, setToCurrency] = useState('USD');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [rates, setRates] = useState(null);

  useEffect(() => {
    loadRates();
  }, []);

  const loadRates = async () => {
    try {
      const data = await currencyAPI.getRates();
      setRates(data || null);
    } catch (err) {
      console.error('Ошибка загрузки курсов:', err);
    }
  };

  const handleConvert = async (e) => {
    e.preventDefault();

    if (!amount.trim()) {
      setError('Пожалуйста, введите корректную сумму');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const conversion = await currencyAPI.convert(amount, fromCurrency, toCurrency);
      setResult(conversion || null);
    } catch (err) {
      setError(err?.message || 'Ошибка конвертации');
    } finally {
      setLoading(false);
    }
  };

  const handleSwapCurrencies = () => {
    const prev = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(prev);
    setResult(null);
    setError('');
  };

  const formatDate = useCallback((date) => {
    if (!date) return '—';
    return new Date(date).toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, []);

  const clearAll = () => {
    setAmount('');
    setResult(null);
    setError('');
  };

  const getCurrencyIcon = useCallback((currency) => {
    switch (currency) {
      case 'RUB': return <FaRubleSign className="currency-icon" />;
      case 'USD': return <FiDollarSign className="currency-icon" />;
      case 'EUR': return <FaEuroSign className="currency-icon" />;
      case 'CNY': return <FaYenSign className="currency-icon" />;
      default: return <FiDollarSign className="currency-icon" />;
    }
  }, []);

  return (
    <div className="currency-converter">

      <div className="converter-header">
       
        <h2>Конвертер валют</h2>
      </div>

      <form onSubmit={handleConvert} className="converter-form">

        <div className="input-group">
          <label>
            <FiDollarSign className="input-icon" />
            Сумма для конвертации:
          </label>

          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Например: сто пятьдесят или 150"
            disabled={loading}
          />

          <small>
            Можно вводить цифрами или словами на русском языке
          </small>
        </div>

        <div className="currency-row">

          <div className="input-group">
            <label>
             
              Из валюты:
            </label>

            <div className="select-with-icon">
              {getCurrencyIcon(fromCurrency)}
              <select 
                value={fromCurrency} 
                onChange={(e) => setFromCurrency(e.target.value)}
                disabled={loading}
              >
                <option value="RUB">Российский рубль (RUB)</option>
                <option value="USD">Доллар США (USD)</option>
                <option value="EUR">Евро (EUR)</option>
                <option value="CNY">Китайский юань (CNY)</option>
              </select>
            </div>
          </div>

          <button 
            type="button"
            className="swap-btn"
            onClick={handleSwapCurrencies}
            disabled={loading}
            title="Поменять валюты местами"
          >
            <FaExchangeAlt className="swap-icon" />
          </button>

          <div className="input-group">
            <label>
            
              В валюту:
            </label>

            <div className="select-with-icon">
              {getCurrencyIcon(toCurrency)}
              <select 
                value={toCurrency} 
                onChange={(e) => setToCurrency(e.target.value)}
                disabled={loading}
              >
                <option value="USD">Доллар США (USD)</option>
                <option value="EUR">Евро (EUR)</option>
                <option value="CNY">Китайский юань (CNY)</option>
                <option value="RUB">Российский рубль (RUB)</option>
              </select>
            </div>
          </div>

        </div>

        <div className="input-group">
          <button 
            type="submit"
            disabled={loading || !amount.trim()}
            className="convert-btn"
          >
            {loading ? (
              <>
                <FiLoader className="loading-icon" />
                Конвертация...
              </>
            ) : (
              <>
                <FiRefreshCw className="convert-icon" />
                Конвертировать
              </>
            )}
          </button>
        </div>

        {amount && (
          <button 
            type="button"
            onClick={clearAll}
            className="clear-btn"
          >
            <FiX className="clear-icon" />
            Очистить
          </button>
        )}

      </form>

      {error && (
        <div className="error-message">
          <FiAlertCircle className="error-icon" />
          <div className="error-content">
            <strong>Ошибка </strong>
            <span>{error}</span>
          </div>
        </div>
      )}

      {result && (
        <div className="result">

          <div className="result-header">
            <FiCheckCircle className="success-icon" />
            <h3>Результат конвертации</h3>
          </div>

          <div className="result-amount">
            <span className="original-amount">
              {result.originalAmount} {result.originalCurrency}
            </span>
            <span className="equals">=</span>

            <strong className="converted-amount">
              {result.convertedAmount} {result.targetCurrency}
            </strong>
          </div>

          <div className="rate-info">
            <FiTrendingUp className="rate-icon" />
            Курс: 1 {result.originalCurrency} =
            {' '}
            {Number(result.exchangeRate)?.toFixed(4) || '—'}
            {' '}
            {result.targetCurrency}
          </div>

          <div className="date-info">
            <FiCalendar className="date-icon" />
            Курс актуален на: {formatDate(result.date)}
          </div>

        </div>
      )}

      <div className="examples">
        <div className="examples-header">
          <FiInfo className="examples-icon" />
          <div className='text1'>Примеры текстового ввода:</div>
        </div>
        <ul>
          <li><strong>"сто двадцать пять"</strong> → 125</li>
          <li><strong>"две тысячи пятьсот"</strong> → 2500</li>
          <li><strong>"пять тысяч триста сорок семь"</strong> → 5347</li>
          <li><strong>"миллион пятьдесят тысяч семь"</strong> → 1050007</li>
        </ul>
      </div>

      {rates && (
        <div className="rates-info">

          <div className="rates-header">
            <FiTrendingUp className="rates-icon" />
            <div className='text1'>Текущие курсы ЦБ РФ</div>
          </div>

          <div className="rate-item">
            <FiDollarSign className="rate-currency-icon" />
            <span>USD:</span>
            <span className="rate-value">{Number(rates.rates?.USD)?.toFixed(4) || '—'} ₽</span>
          </div>

          <div className="rate-item">
            <FaEuroSign className="rate-currency-icon" />
            <span>EUR:</span>
            <span className="rate-value">{Number(rates.rates?.EUR)?.toFixed(4) || '—'} ₽</span>
          </div>

          <div className="rate-item">
            <FaYenSign className="rate-currency-icon" />
            <span>CNY:</span>
            <span className="rate-value">{Number(rates.rates?.CNY)?.toFixed(4) || '—'} ₽</span>
          </div>

          <div className="rates-footer">
           Обновлено: {formatDate(rates.date)}
          </div>

        </div>
      )}

    </div>
  );
};

export default CurrencyConverter;
