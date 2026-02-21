const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require("cors");
app.use(express.json());
app.use(cors());
const bcrypt = require("bcryptjs");


const mongoUrl = "mongodb+srv://plastic_db_user:admin@cluster0.kcgcdgq.mongodb.net/?appName=Cluster0"

mongoose.connect(mongoUrl).then(() => {
    console.log("Database connected")
}).catch((e) => {
    console.log(e);
})

// connect with user_details.js
require("./user_details");
const User = mongoose.model("UserInfo");

// create get api
app.get("/", (req, res) => {  // call back function
    // request responsible for apllication will send
    // response responsible for node GS application will send / recive data for this application
    res.send({ status: "started" })
})

// register api - post
app.post('/register', async (req, res) => {
    const { name, email, password, phoneNumber } = req.body;

    // Check if user already exists
    const oldUser = await User.findOne({
        $or: [{ email }, { phoneNumber }]
    });

    if (oldUser) {
        let message = "User already exists!!";
        if (oldUser.email === email) message = "Email already registered!!";
        else if (oldUser.phoneNumber === phoneNumber) message = "Phone number already registered!!";
        return res.send({ status: "error", data: message })
    }

    const encryptedPassword = await bcrypt.hash(password, 10);

    try {
        await User.create({
            name: name,
            email: email,
            password: encryptedPassword,
            phoneNumber: phoneNumber
        });
        res.send({ status: "ok", data: "User Created" })

    } catch (error) {
        res.send({ status: "error", data: error })
    }

});

// login api - post
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return res.send({ status: "error", data: "User not found!. Haven't account? SignUp First" })
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (isPasswordCorrect) {
        res.send({
            status: "ok",
            data: {
                name: user.name,
                email: user.email,
                phoneNumber: user.phoneNumber,
                debits: user.debits,
                credit: user.credit
            }
        })
    } else {
        res.send({ status: "error", data: "Invalid password" })
    }
});

// add debit api
app.post("/add-debit", async (req, res) => {
    const { email, itemName, count } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.send({ status: "error", data: "User not found" });
        }

        user.debits.push({ itemName, count, date: new Date() });
        await user.save();

        res.send({ status: "ok", data: user.debits });
    } catch (error) {
        res.send({ status: "error", data: error });
    }
});

// add recycled api
app.post("/add-recycled", async (req, res) => {
    const { email, itemName, count } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.send({ status: "error", data: "User not found" });
        }
        user.recycledItems.push({ itemName, count });
        await user.save();
        res.send({ status: "ok", data: "Recycled item added" });
    } catch (error) {
        res.send({ status: "error", data: error });
    }
});

// get user data api
app.post("/userData", async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.send({ status: "error", data: "User not found" });
        }
        res.send({ status: "ok", data: { name: user.name, debits: user.debits, credit: user.credit, recycledItems: user.recycledItems, trips: user.trips } });
    } catch (error) {
        res.send({ status: "error", data: error });
    }
});

// add trip api (rewards)
app.post("/add-trip", async (req, res) => {
    const { email, rvmName, distance, bottles, credits } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.send({ status: "error", data: "User not found" });
        }

        user.credit = (user.credit || 0) + credits;
        user.trips.push({ rvmName, distance, bottles, credits, date: new Date() });

        await user.save();
        res.send({ status: "ok", data: "Trip saved and credits added!" });
    } catch (error) {
        res.send({ status: "error", data: error });
    }
});


// complete trip api (QR verification)
app.post("/complete-trip", async (req, res) => {
    const { email, rvmName, distance, bottles, credits } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.send({ status: "error", data: "User not found" });
        }

        // 1. Add Credits
        user.credit = (user.credit || 0) + credits;

        // 2. Add Trip History
        user.trips.push({ rvmName, distance, bottles, credits, date: new Date() });

        // 3. Clear Bottles (Pending Recycle)
        user.recycledItems = [];

        // 4. Update Debits (Mark pending as recycled based on count)
        if (user.debits && bottles > 0) {
            let remaining = bottles;
            // Iterate through debits (oldest first)
            for (let i = 0; i < user.debits.length; i++) {
                let item = user.debits[i];
                if (!item.status || item.status === 'pending') {
                    if (item.count <= remaining) {
                        item.status = 'recycled';
                        remaining -= item.count;
                    } else {
                        // Partially recycle this entry
                        // We split it: one recycled, one pending (remaining)
                        const countToRecycle = remaining;
                        const originalCount = item.count;

                        item.count = countToRecycle;
                        item.status = 'recycled';

                        // Add back the remaining part as a new pending item
                        user.debits.splice(i + 1, 0, {
                            itemName: item.itemName,
                            count: originalCount - countToRecycle,
                            date: item.date,
                            status: 'pending'
                        });

                        remaining = 0;
                        break;
                    }
                }
                if (remaining <= 0) break;
            }
        }

        await user.save();
        res.send({ status: "ok", data: "Trip completed! Rewards added." });
    } catch (error) {
        res.send({ status: "error", data: error });
    }
});

app.listen(5001, () => {
    console.log("server started on port 5001");

})