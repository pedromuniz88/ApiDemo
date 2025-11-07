'use strict';

// ############################################# //
// ##### Server Setup for Comments Management API #####
// ############################################# //

// Importing packages
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Initialize Express app
const app = express();
// Define the port for the server to listen on
const port = process.env.PORT || 3000; // Default port set to 3000

// Middleware setup
// Enable CORS (Cross-Origin Resource Sharing) for all routes
app.use(cors());
// Enable Express to parse JSON formatted request bodies
app.use(express.json());

// MongoDB connection string.
// This string is generated from the inputs provided in the UI.
mongoose.connect('mongodb+srv://pedro:1234@cluster0.lygaqei.mongodb.net//sample_mflix', {
    useNewUrlParser: true, // Use the new URL parser instead of the deprecated one
    useUnifiedTopology: true // Use the new server discovery and monitoring engine
})
    .then(() => {
        console.log('Connected to MongoDB');
        // Start the Express server only after successfully connecting to MongoDB
        app.listen(port, () => {
            console.log('Comments API Server is running on port ' + port);
        });
    })
    .catch((error) => {
        // Log any errors that occur during the MongoDB connection
        console.error('Error connecting to MongoDB:', error);
    });


// ############################################# //
// ##### Comments Model Setup #####
// ############################################# //

// Define Mongoose Schema Class
const Schema = mongoose.Schema;

// Create a Schema object for the Comments model
// This schema defines the structure of comments documents in the MongoDB collection.
const commentsSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    movie_id: { type: Number, required: true },
    text: { type: String, required: true },
    date: { type: Date, required: true }
});

// Create a Mongoose model from the commentsSchema.
// This model provides an interface to interact with the 'commentss' collection in MongoDB.
// Mongoose automatically pluralizes "Comments" to "commentss" for the collection name.
const Comments = mongoose.model("Comments", commentsSchema);


// ############################################# //
// ##### Comments API Routes Setup #####
// ############################################# //

// Create an Express Router instance to handle comments-related routes.
const router = express.Router();

// Mount the router middleware at the '/api/commentss' path.
// All routes defined on this router will be prefixed with '/api/commentss'.
app.use('/api/commentss', router);

// Route to get all commentss from the database.
// Handles GET requests to '/api/commentss/'.
router.route("/")
    .get(async (req, res) => { // Added async
        try {
            const commentss = await Comments.find(); // Added await
            res.json(commentss);
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to get a specific comments by its ID.
// Handles GET requests to '/api/commentss/:id'.
router.route("/:id")
    .get(async (req, res) => { // Added async
        try {
            const comments = await Comments.findById(req.params.id); // Added await
            res.json(comments);
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to add a new comments to the database.
// Handles POST requests to '/api/commentss/add'.
router.route("/add")
    .post(async (req, res) => { // Added async
        // Extract attributes from the request body.
        const name = req.body.name;
        const email = req.body.email;
        const movie_id = req.body.movie_id;
        const text = req.body.text;
        const date = req.body.date;

        // Create a new Comments object using the extracted data.
        const newComments = new Comments({
            name,
            email,
            movie_id,
            text,
            date
        });

        try {
            await newComments.save(); // Added await
            res.json("Comments added!");
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to update an existing comments by its ID.
// Handles PUT requests to '/api/commentss/update/:id'.
router.route("/update/:id")
    .put(async (req, res) => { // Added async
        try {
            const comments = await Comments.findById(req.params.id); // Added await
            if (!comments) {
                return res.status(404).json("Error: Comments not found");
            }

            // Update the comments's attributes with data from the request body.
            comments.name = req.body.name;
            comments.email = req.body.email;
            comments.movie_id = req.body.movie_id;
            comments.text = req.body.text;
            comments.date = req.body.date;

            await comments.save(); // Added await
            res.json("Comments updated!");
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to delete a comments by its ID.
// Handles DELETE requests to '/api/commentss/delete/:id'.
router.route("/delete/:id")
    .delete(async (req, res) => { // Added async
        try {
            const deletedComments = await Comments.findByIdAndDelete(req.params.id); // Added await
            if (!deletedComments) {
                return res.status(404).json("Error: Comments not found");
            }
            res.json("Comments deleted.");
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });