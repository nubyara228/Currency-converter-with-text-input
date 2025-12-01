const express = require('express');
const currencyController = require('./controller');

const router = express.Router();

router.post('/convert', currencyController.convert);
router.get('/rates', currencyController.getRates);

module.exports = router;