const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/accounts', (req, res) => {
    const sql = "SELECT * FROM accounts WHERE user_id = 1";
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

router.post('/accounts', (req, res) => {
    console.log("POST /accounts received:", req.body);
    const data = {
        user_id: 1,
        service_name: req.body.service_name,
        account_email: req.body.account_email,
        secret_key: req.body.secret_key,
        algorithm: req.body.algorithm || 'SHA1',
        digits: req.body.digits || 6,
        period: req.body.period || 30,
        image: req.body.image || 'images/icons/default.png'
    }
    const sql = 'INSERT INTO accounts (user_id, service_name, account_email, secret_key, algorithm, digits, period, image) VALUES (?,?,?,?,?,?,?,?)';
    const params = [data.user_id, data.service_name, data.account_email, data.secret_key, data.algorithm, data.digits, data.period, data.image];
    db.run(sql, params, function (err, result) {
        if (err) {
            console.error("DB INSERT ERROR:", err.message);
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": data,
            "id": this.lastID
        });
    });
})

router.put('/accounts/:id', (req, res) => {
    const data = {
        service_name: req.body.service_name,
        account_email: req.body.account_email,
        secret_key: req.body.secret_key,
        image: req.body.image
    }
    db.run(
        `UPDATE accounts set 
           service_name = COALESCE(?,service_name), 
           account_email = COALESCE(?,account_email), 
           secret_key = COALESCE(?,secret_key),
           image = COALESCE(?,image) 
           WHERE account_id = ?`,
        [data.service_name, data.account_email, data.secret_key, data.image, req.params.id],
        function (err, result) {
            if (err) {
                res.status(400).json({ "error": res.message });
                return;
            }
            res.json({
                message: "success",
                data: data,
                changes: this.changes
            })
        });
});

router.delete('/accounts/:id', (req, res) => {
    db.run(
        'DELETE FROM accounts WHERE account_id = ?',
        req.params.id,
        function (err, result) {
            if (err) {
                res.status(400).json({ "error": res.message });
                return;
            }
            res.json({ "message": "deleted", changes: this.changes })
        });
});

module.exports = router;
