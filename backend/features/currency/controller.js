const currencyService = require('./service');

class CurrencyController {
  async convert(req, res) {
    try {
      const { amount, fromCurrency = 'RUB', toCurrency = 'USD' } = req.body;

      if (!amount) {
        return res.status(400).json({ 
          error: 'Сумма для конвертации обязательна' 
        });
      }

      if (typeof amount !== 'string') {
        return res.status(400).json({ 
          error: 'Сумма должна быть строкой' 
        });
      }

      const result = await currencyService.convertCurrency(
        amount, 
        fromCurrency.toUpperCase(), 
        toCurrency.toUpperCase()
      );

      res.json(result);
    } catch (error) {
      console.error('Ошибка конвертации:', error.message);
      
      if (error.message.includes('Неизвестное числовое слово') || 
          error.message.includes('Некорректная числовая сумма')) {
        return res.status(400).json({ error: error.message });
      }
      
      if (error.message.includes('Нет подключения к интернету')) {
        return res.status(503).json({ error: error.message });
      }

      res.status(500).json({ error: error.message });
    }
  }

  async getRates(req, res) {
    try {
      const rates = await currencyService.getExchangeRates();
      res.json(rates);
    } catch (error) {
      console.error('Ошибка получения курсов:', error.message);
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new CurrencyController();