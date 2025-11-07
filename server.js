'use strict';

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json())

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

mongoose.connect('mongodb+srv://user1:1234@cluster0.f9d6o.gcp.mongodb.net/Book', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => {
        console.log('Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Error connecting to MongoDB:', error);
    });

const Schema = mongoose.Schema;

const bookstoreSchema = new Schema({
    Title: { type: String, required: true },
    Author: { type: String, required: true },
    Pages: { type: Number, required: true }
});

const BookStore = mongoose.model("BookStore", bookstoreSchema);

const router = express.Router();

app.use('/api/bookstores', router);

router.route("/").get((req, res) => {
    console.log("Fetching all book stores...");
    BookStore.find()
        .then((bookstores) => res.json(bookstores))
        .catch((err) => res.status(400).json("Error: " + err));
});

router.route("/:id").get((req, res) => {
    BookStore.findById(req.params.id)
        .then((bookstore) => res.json(bookstore))
        .catch((err) => res.status(400).json("Error: " + err));
});

router.route("/add").post((req, res) => {
    const title = req.body.Title;
    const author = req.body.Author;
    const pages = Number(req.body.Pages);
    const newBookStore = new BookStore({
        Title: title,
        Author: author,
        Pages: pages
    });

    newBookStore.save()
        .then(() => res.json("Book store added!"))
        .catch((err) => res.status(400).json("Error: " + err));
});

router.route("/update/:id").post((req, res) => {
    BookStore.findById(req.params.id)
        .then((bookstore) => {
            bookstore.Title = req.body.Title;
            bookstore.Author = req.body.Author;
            bookstore.Pages = Number(req.body.Pages);
            bookstore.save()
                .then(() => res.json("Book store updated!"))
                .catch((err) => res.status(400).json("Error: " + err));
        })
        .catch((err) => res.status(400).json("Error: " + err));
});

router.route("/:id").delete((req, res) => {
    BookStore.findByIdAndDelete(req.params.id)
        .then(() => res.json("Book store deleted."))
        .catch((err) => res.status(400).json("Error: " + err));
}); 
