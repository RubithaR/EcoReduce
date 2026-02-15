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
    const { name, email, password } = req.body;

    const oldUser = await User.findOne({ email })

    if (oldUser) {
        return res.send({ status: "error", data: "User already exists!!" })
    }

    const encryptedPassword = await bcrypt.hash(password, 10);

    try {
        await User.create({
            name: name,
            email: email,
            password: encryptedPassword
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
        res.send({ status: "ok", data: { name: user.name, debits: user.debits, credit: user.credit } })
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
        res.send({ status: "ok", data: { name: user.name, debits: user.debits, credit: user.credit, recycledItems: user.recycledItems } });
    } catch (error) {
        res.send({ status: "error", data: error });
    }
});


app.listen(5001, () => {
    console.log("server started on port 5001");

})