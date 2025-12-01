import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/currency';

class CurrencyAPI {
  async convert(amount, fromCurrency, toCurrency) {
    try {
      const response = await axios.post(`${API_BASE_URL}/convert`, {
        amount,
        fromCurrency,
        toCurrency
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Ошибка конвертации');
    }
  }

  async getRates() {
    try {
      const response = await axios.get(`${API_BASE_URL}/rates`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Ошибка получения курсов');
    }
  }
}

export default new CurrencyAPI();