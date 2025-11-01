const mangoose = require('mangoose');
const userSchema = new mangoose.Schema({
    username: {
        type: String,
        unique: true
    },
    password: {
        type: String
    },
    email: {
        type: String,
        unique: true
    },
    mobile: {
        type:Number,
        unique: true
    },
    admin: {
        type:Boolean,
        default: false
    }
})