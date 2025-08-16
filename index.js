require('dotenv').config();
const express = require('express');
const path = require('path');
const convertRoute = require('./src/routes/convertRoute');

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/output', express.static(path.join(__dirname, 'output')));
app.use('/api', convertRoute);

app.listen(PORT, () => {
    console.log(`Server started at http://localhost:${PORT}`);
});
