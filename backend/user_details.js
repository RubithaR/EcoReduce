const mongoose = require("mongoose");

const UserDetailsSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    phoneNumber: { type: String, unique: true },
    password: String,

    credit: { type: Number, default: 0 },
    debits: [
        {
            itemName: String,
            date: { type: Date, default: Date.now },
            count: Number,
            status: { type: String, default: 'pending' } // pending, recycled
        }
    ],
    recycledItems: [
        {
            itemName: String,
            date: { type: Date, default: Date.now },
            count: Number
        }
    ],
    trips: [
        {
            rvmName: String,
            distance: Number,
            bottles: Number,
            credits: Number,
            date: { type: Date, default: Date.now }
        }
    ]
}, {
    collection: "UserInfo"
});
// export
mongoose.model("UserInfo", UserDetailsSchema);
