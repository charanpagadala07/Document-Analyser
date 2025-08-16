const express = require('express');
const multer = require('multer');
const { handlePDFConversion } = require('../controllers/convertController');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/convert', upload.single('pdf'), handlePDFConversion);

module.exports = router;
