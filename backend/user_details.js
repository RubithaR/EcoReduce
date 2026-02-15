const mongoose = require("mongoose");

const UserDetailsSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    credit: { type: Number, default: 0 },
    debits: [
        {
            itemName: String,
            date: { type: Date, default: Date.now },
            count: Number
        }
    ],
    recycledItems: [
        {
            itemName: String,
            date: { type: Date, default: Date.now },
            count: Number
        }
    ]
}, {
    collection: "UserInfo"
});
// export
mongoose.model("UserInfo", UserDetailsSchema);
