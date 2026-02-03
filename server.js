const express = require('express');
const path = require('path');
const app = express();

const ejs = require('ejs');

const { JsonDB, Config } = require('node-json-db');
const { stat } = require('fs');
var db = new JsonDB(new Config("database/dbvoucher", true, false, '/'));

const PORT = 3000;
// Set the view engine to ejs
app.set('view engine', 'ejs');
// app.set('views', path.join(__dirname, 'views'));

// Serve static files from the 'public' directory
// app.use(express.static(path.join(__dirname, 'views')));
// app.set('views', path.join(process.cwd(), 'views'));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    const data = {
        voucher: '',
    };
    // Use path.join to construct the absolute path to your file
    // res.status(200).sendFile(path.join(__dirname, 'views', 'index.html'));
    res.render('index', data);
});

app.get('/grab-voucher', async (req, res) => {

    const vc = await db.getData("/halbar/voucher");
    let voucher = null;

    for(let i=0; i<Object.keys(vc).length; i++) {

        voucher = vc[i];
        
        if(voucher.status === 0) {
            // mark as used
            voucher.status = 1;
            await db.push(`/halbar/voucher/${i}`, voucher, true);
            voucher = voucher.code;
            break;
        }else{
            console.log('voucher used');
            voucher = 'no voucher available';
        }
    }

    const data = {
        voucher: voucher
    };
 
    console.log(data);
    
    res.render('index', data);
});

app.get('/save-voucher', async (req, res) => {
    await db.push("/namiji/voucher/0",{
        code: "JKDS",
        status: 0 // 0 = unused, 1 = used
    }, true);

    await db.push("/halbar/voucher/0",{
        code: "OPIU",
        status: 0 // 0 = unused, 1 = used
    }, true);
 
    await db.push("/halbar/voucher/1",{
        code: "XZXZ",
        status: 0 // 0 = unused, 1 = used
    }, true);
 
    res.send('ok');
});

app.get('/get-voucher', async (req, res) => {

    const vc = await db.getData("/halbar/voucher");

    for(let i=0; i<Object.keys(vc).length; i++) {
        console.log(vc[i]);
        let voucher = vc[i];
        if(voucher.status === 0) {
            // mark as used
            voucher.status = 1;
            await db.push(`/halbar/voucher/${i}`, voucher, true);
            res.send(voucher.code);
            return;
        }else{
            console.log('voucher used');
            res.send('no voucher available');
            return;
        }
    }
});

// module.exports = { app };
  
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});