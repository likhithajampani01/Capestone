const mangoose = require('mangoose');
const bookSchema = new mongoose.Schema({
    name: {String,
    author: {
        type: String
    },
    genre: {
        type: String
    },
    available: {
        type: Boolean,
        default: true
    }},
}, {timestamps: true})