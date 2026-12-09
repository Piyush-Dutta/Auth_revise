const { z, string, safeParse } = require("zod");
const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
    title: String,
    description: String,
    author: String,
    Price: Number,
});



export const Books = mongoose.model("Books", bookSchema);