const mangoose = require('mangoose');
const borrowSchema = new mongoose.Schema({
    username: String,
    bookid: {
        type: mongoose.ObjectId,
        unique: true,
        ref: 'BOOK'
    },
    duedate: {
        type: Date,
        default: () => new Date(+new Date() + 15*24*60*60*1000),
        required: 'Must Have Due Date',
    }
},{timestamps:true})