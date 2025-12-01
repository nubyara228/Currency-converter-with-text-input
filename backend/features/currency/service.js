const axios = require('axios');

class CurrencyService {
  constructor() {
    this.baseUrl = 'https://www.cbr-xml-daily.ru/daily_json.js';
    this.numberWords = {
  'ноль': 0, 'нуль': 0,
  'один': 1, 'одна': 1, 'одну': 1,
  'два': 2, 'две': 2, 'двух': 2,
  'три': 3, 'четыре': 4, 'пять': 5,
  'шесть': 6, 'семь': 7, 'восемь': 8, 'девять': 9,

  'десять': 10, 'одиннадцать': 11, 'двенадцать': 12,
  'тринадцать': 13, 'четырнадцать': 14, 'пятнадцать': 15,
  'шестнадцать': 16, 'семнадцать': 17, 'восемнадцать': 18,
  'девятнадцать': 19,

  'двадцать': 20, 'тридцать': 30, 'сорок': 40,
  'пятьдесят': 50, 'шестьдесят': 60,
  'семьдесят': 70, 'восемьдесят': 80, 'девяносто': 90,

  'сто': 100, 'двести': 200, 'триста': 300, 'четыреста': 400,
  'пятьсот': 500, 'шестьсот': 600, 'семьсот': 700,
  'восемьсот': 800, 'девятьсот': 900,
};

// слова-множители
this.scaleWords = {
  'тысяча': 1000, 'тысячи': 1000, 'тысяч': 1000,
  'миллион': 1_000_000, 'миллиона': 1_000_000, 'миллионов': 1_000_000,
  'миллиард': 1_000_000_000, 'миллиарда': 1_000_000_000, 'миллиардов': 1_000_000_000,
  'триллион': 1_000_000_000_000, 'триллиона': 1_000_000_000_000, 'триллионов': 1_000_000_000_000
};

  }



  

textToNumber(text) {
  if (!text || typeof text !== 'string') {
    return { success: false, error: { index: 0, word: '', message: 'Пустая строка' } };
  }

  const rawWords = text.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) {
    return { success: false, error: { index: 0, word: '', message: 'Пустая строка' } };
  }

  const tokens = rawWords.map((w, idx) => {
    const cleaned = w.toLowerCase().replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''); // убираем границы пунктуации
    return { raw: w, clean: cleaned, index: idx };
  }).filter(t => t.clean.length > 0);


  const isDigits = (s) => /^[\d]+([.,]\d+)?$/.test(s);
  const toNumber = (s) => parseFloat(s.replace(',', '.'));


  const classify = (t) => {
    if (this.connectors && this.connectors.has(t.clean)) return { type: 'connector' };
    if (isDigits(t.clean)) return { type: 'digit', value: toNumber(t.clean) };
    if (this.numberWords.hasOwnProperty(t.clean)) {
      const v = this.numberWords[t.clean];
      if (v >= 100) return { type: 'hundred', value: v };
      if (v >= 20) return { type: 'ten', value: v };
      if (v >= 10) return { type: 'teen', value: v };
      return { type: 'unit', value: v };
    }
    if (this.scaleWords && this.scaleWords.hasOwnProperty(t.clean)) {
      return { type: 'scale', value: this.scaleWords[t.clean] };
    }
    return { type: 'unknown' };
  };

  const allowed = {
    null:     ['hundred', 'ten', 'teen', 'unit', 'digit', 'scale'],
    hundred:  ['ten', 'teen', 'unit', 'scale', 'digit'],
    ten:      ['unit', 'scale', 'digit'],
    unit:     ['scale'],
    teen:     ['scale'],
    digit:    ['scale'],
    scale:    ['hundred','ten','teen','unit','digit','scale']
  };

  let total = 0;
  let group = 0;          
  let lastCat = null;     // 'hundred'|'ten'|'unit'|'teen'|'digit'|'scale'|null
  let lastTokenIndex = -1;

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const cls = classify(t);

    if (cls.type === 'connector') {
      continue;
    }

    if (cls.type === 'unknown') {
      return {
        success: false,
        error: { index: t.index, word: t.raw, message: `Неизвестное числовое слово: "${t.raw}"` }
      };
    }

  
    let cat = cls.type;
    if (cls.type === 'digit') {
      if (cls.value >= 1000) {
        if (group !== 0) {
       
          total += group;
          group = 0;
          lastCat = 'scale'; 
        }
        total += cls.value;
        lastTokenIndex = t.index;
        continue;
      } else {
        const v = cls.value;
        if (v >= 100) cat = 'hundred';
        else if (v >= 20) cat = 'ten';
        else if (v >= 10) cat = 'teen';
        else cat = 'unit';
      }
    }

    if (!allowed.hasOwnProperty(lastCat)) {
      return {
        success: false,
        error: { index: t.index, word: t.raw, message: `Внутренняя ошибка парсера (недопустимый lastCat)` }
      };
    }
    if (!allowed[lastCat].includes(cat)) {
      let message;
      if (lastCat === 'unit' && (cat === 'ten' || cat === 'teen' || cat === 'unit')) {
        message = `Ошибка рядом с "${t.raw}": после единицы ("${tokens[i-1]?.raw ?? ''}") не может идти "${t.raw}"`;
      } else if (lastCat === 'ten' && cat === 'hundred') {
        message = `Ошибка рядом с "${t.raw}": сначала идут десятки, затем сотни — это некорректно`;
      } else if (cat === 'unknown') {
        message = `Неизвестное числовое слово: "${t.raw}"`;
      } else {
        message = `Ошибка рядом с "${t.raw}": некорректная последовательность числовых слов`;
      }
      return { success: false, error: { index: t.index, word: t.raw, message } };
    }


    if (cat === 'hundred') {
      if (lastCat === 'hundred') {
        return { success: false, error: { index: t.index, word: t.raw, message: `Две сотни подряд недопустимы рядом с "${t.raw}"` } };
      }
      group += cls.value;
    } else if (cat === 'ten' || cat === 'teen' || cat === 'unit') {
      if (lastCat === 'teen') {
        return { success: false, error: { index: t.index, word: t.raw, message: `После числа от 10 до 19 ("${tokens[i-1]?.raw ?? ''}") нельзя добавлять "${t.raw}"` } };
      }
      
      if (lastCat === 'unit' && cat === 'unit') {
        return { success: false, error: { index: t.index, word: t.raw, message: `Две единицы подряд недопустимы рядом с "${t.raw}"` } };
      }
      group += cls.value;
    } else if (cat === 'scale') {
    
      const scaleVal = cls.value;
      if (group === 0) group = 1;
      total += group * scaleVal;
      group = 0;
      lastCat = 'scale';
      lastTokenIndex = t.index;
      continue;
    }

    lastCat = cat;
    lastTokenIndex = t.index;
  } 

  total += group;

  if (!Number.isFinite(total) || total < 0) {
    return { success: false, error: { index: lastTokenIndex, word: tokens[lastTokenIndex]?.raw ?? '', message: 'Некорректный итоговый результат' } };
  }

  if (total > 1_000_000_000_000 * 999) { 
    return { success: false, error: { index: tokens.length - 1, word: tokens[tokens.length - 1].raw, message: 'Число слишком большое' } };
  }

  return { success: true, value: total };
}




  // Получение курсов валют
  async getExchangeRates() {
    try {
      const response = await axios.get(this.baseUrl);
      
      if (!response.data || !response.data.Valute) {
        throw new Error('Неверный формат данных от сервера курсов валют');
      }

      return {
        date: response.data.Date,
        rates: {
          USD: response.data.Valute.USD.Value / response.data.Valute.USD.Nominal,
          EUR: response.data.Valute.EUR.Value / response.data.Valute.EUR.Nominal,
          CNY: response.data.Valute.CNY.Value / response.data.Valute.CNY.Nominal
        }
      };
    } catch (error) {
      if (error.code === 'ENOTFOUND') {
        throw new Error('Нет подключения к интернету');
      }
      throw new Error(`Ошибка получения курсов валют: ${error.message}`);
    }
  }




async convertCurrency(amountText, fromCurrency, toCurrency) {
  try {
    const validCurrencies = ['RUB', 'USD', 'EUR', 'CNY'];
    if (!validCurrencies.includes(fromCurrency) || !validCurrencies.includes(toCurrency)) {
      throw new Error('Неподдерживаемая валюта');
    }

    if (fromCurrency === toCurrency) {
      throw new Error('Исходная и целевая валюта совпадают');
    }

    let amount;

    if (/^\d+([.,]\d+)?$/.test(amountText)) {
      amount = parseFloat(amountText.replace(',', '.'));
      if (!amount || amount <= 0) {
        throw new Error('Некорректная числовая сумма');
      }

    } else {
      const parsed = this.textToNumber(amountText);

      if (!parsed.success) {
        const err = parsed.error;

        throw new Error(
          `Ошибка в слове №${err.index + 1} ("${err.word}"): ${err.message}`
        );
      }

      amount = parsed.value;

      if (amount <= 0) {
        throw new Error('Сумма должна быть положительным числом');
      }
    }

    const ratesData = await this.getExchangeRates();

    let amountInRub = fromCurrency === 'RUB'
      ? amount
      : amount * ratesData.rates[fromCurrency];

    let result = toCurrency === 'RUB'
      ? amountInRub
      : amountInRub / ratesData.rates[toCurrency];

    if (!isFinite(result)) {
      throw new Error('Ошибка вычисления: недопустимое значение');
    }

    return {
      originalAmount: amount,
      originalCurrency: fromCurrency,
      convertedAmount: parseFloat(result.toFixed(2)),
      targetCurrency: toCurrency,
      exchangeRate:
        fromCurrency === 'RUB'
          ? (1 / ratesData.rates[toCurrency])
          : ratesData.rates[fromCurrency],
      date: ratesData.date
    };

  } catch (error) {
    throw error;
  }
}



}

module.exports = new CurrencyService();