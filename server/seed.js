// Fills the database with sample data so the dashboard has something to show.
// Usage: npm run seed   (this clears existing expenses and budgets first)
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Expense = require("./models/Expense");
const Budget = require("./models/Budget");

const templates = [
    ["Swiggy order", "Food", 420, "UPI"],
    ["Groceries", "Food", 980, "Cash"],
    ["Cafe with friends", "Food", 650, "UPI"],
    ["Metro card recharge", "Transport", 500, "UPI"],
    ["Auto fare", "Transport", 140, "Cash"],
    ["Electricity bill", "Bills", 1240, "Net banking"],
    ["Mobile recharge", "Bills", 299, "UPI"],
    ["Headphones", "Shopping", 1899, "Card"],
    ["T-shirt", "Shopping", 799, "Card"],
    ["Movie tickets", "Fun", 600, "UPI"],
];

async function run() {
    await connectDB();
    await Expense.deleteMany({});
    await Budget.deleteMany({});

    const now = new Date();
    const docs = [];

    for (let offset = 0; offset < 6; offset += 1) {
        const year = now.getUTCFullYear();
        const month = now.getUTCMonth() - offset;
        templates.forEach(([description, category, amount, paymentMode], i) => {
            let day = ((i * 3 + offset * 2) % 27) + 1;
            if (offset === 0) day = Math.min(day, now.getUTCDate());
            docs.push({
                description,
                category,
                paymentMode,
                amount: Math.round(
                    amount * (1 + (((offset * 7 + i * 3) % 9) - 4) / 40),
                ),
                date: new Date(Date.UTC(year, month, day)),
            });
        });
    }

    await Expense.insertMany(docs);
    await Budget.insertMany([
        { category: "Food", limit: 3000 },
        { category: "Transport", limit: 1000 },
        { category: "Shopping", limit: 2000 },
        { category: "Bills", limit: 2500 },
        { category: "Fun", limit: 1500 },
    ]);

    console.log(`Seeded ${docs.length} expenses and 5 budgets`);
    await mongoose.disconnect();
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
