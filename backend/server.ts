import express, { type Express} from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";
import clothesItem from "./models/clothesItem";


//constants
const server: Express = express();
const port: Number = 3000;
const {MONGO_URI} = process.env;

//middleware
server.use(express.urlencoded({extended: true}));
server.use(express.json());
server.use(cors());

//connect to db and start server
if(!MONGO_URI){
    throw new Error("Mongo URI is not found in .env file");
}


mongoose.connect(MONGO_URI).then(()=> server.listen(port, () => {
    console.log(`Connected to DB\nServer is listening on port ${port}`)
}),)
.catch((error)=> console.log(error));

//routes
server.get("/", (req, res)=>{
    res.send("Server is Live");
});

server.get("/data", async(req, res)=>{
    try{
const data = await clothesItem.find();
res.status(200).send(data);
    }catch(error){
        console.log(error);
        res.status(500).send(error);
    }
});

//POST Route to add a clothing item to the DB
server.post("/data", async(req, res) =>{
    const {
        id, 
        name, 
        image, 
        fit, 
        category, 
        size, 
        color, 
        description, 
        price, 
        quantity, 
        itemQuantity
    } = req.body;

const newArticle = new clothesItem({
    id, 
    name, 
    image,
    fit,
    category,
    size,
    color,
    description,
    price,
    quantity, 
    itemQuantity
});
try{
    await newArticle.save();
    res.status(201).send({message: `The new item with id ${id} has been added successfully.`,}); //sends back an object
} catch(error) {
    console.log(error);
    res.status(500).send(error);
}
})

//DELETE route to delete one clothes article by id
server.delete("/data/:id", async(req, res)=>{
    const id= Number(req.params.id); 
// because params will convert to id to string, we have to convert it to a number    
//to abide by the model schema
    try{
        await clothesItem.findOneAndDelete({id})
    res.status(201).send({message: `Item with id ${id} has been successfully deleted`});
    }
    catch(error){
        console.log(error)
        res.status(500).send(error);

    }
})

//PATCH route to edit one clothes article by id

server.patch("/data/:id", async (req, res)=>{
    const id = Number(req.params.id);
    const clothesArticle = req.body
    try{
        await clothesItem.findOneAndUpdate({id}, {...clothesArticle});
        res.status(201).send({message: `Item with id ${id} has been successfully edited`})
    }
    catch(error){
        console.log(error);
        res.status(500).send(error);
    }
})
