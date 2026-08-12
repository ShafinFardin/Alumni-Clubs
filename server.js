const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
const PORT = 5000;

// JSON data receive করার জন্য
app.use(cors());
app.use(express.json());
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "alumniclub"
});

db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err.message);
    } else {
        console.log("MySQL Database Connected!");
    }
});


// ===============================
// TEST ROUTE
// ===============================

app.get("/", (req, res) => {
    res.send("AlumniClub Backend is Running!");
});


// ===============================
// LOGIN API
// ===============================

// LOGIN API - MySQL
app.post("/api/login", (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required."
        });
    }

    const sql = `
        SELECT id, name, email, university
        FROM users
        WHERE email = ? AND password = ?
    `;

    db.query(sql, [email, password], (err, results) => {

        if (err) {
            console.log("Login Database Error:", err.message);

            return res.status(500).json({
                success: false,
                message: "Database error."
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = results[0];

        res.json({
            success: true,
            message: "Login successful!",
            user: user
        });
    });
});

// ===============================
// REGISTRATION API
// ===============================

app.post("/api/register", (req, res) => {

    const { name, email, password, university } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields are required."
        });
    }

    const sql = `
        INSERT INTO users (name, email, university, password)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, email, university, password],
        (err, result) => {

            if (err) {

                console.log("Database Error:", err.message);

                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(400).json({
                        success: false,
                        message: "Email already registered."
                    });
                }

                return res.status(500).json({
                    success: false,
                    message: "Registration failed."
                });
            }

            res.json({
                success: true,
                message: "Registration successful!"
            });

        }
    );

});


// ===============================
// START SERVER
// ===============================

app.listen(PORT, () => {

    console.log(
        `Server running at http://localhost:${PORT}`
    );

});