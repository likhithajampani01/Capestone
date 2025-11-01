const mangoose = require('mangoose');
const returnSchema = new mongoose.Schema({
    username: String,
    bookid: {
            type: mongoose.ObjectId,
            unique: true,
            ref: 'BOOK'
    },
    duedate: {
        type: Date,
        ref: 'Borrow Record'
    },
    fine: Number

},{timestamps: true})