import express from "express";
import mongoose from "mongoose";
import { v2 as cloudinary } from 'cloudinary'
import multer from "multer";
import path from "path";
import { config } from "dotenv";


config({path:".env"})

cloudinary.config({
    cloud_name: 'dfozavoti',
    api_key: '531545126916428',
    api_secret: process.env.CLOUD
});



mongoose.connect(process.env.MONGO_URl, {
    dbName: "image_uploder"
}).then(() => console.log("mongoodb is connected...")).catch((err) => console.log(err))


const app = express();
app.use(express.urlencoded({extended:true}))


app.get('/', (req, res) => {
    res.render("login.ejs", { url: null })
})

app.get('/register', (req, res) => {
    res.render("register.ejs", { url: null })

})


const storage = multer.diskStorage({
    // destination: "./public/uploads",
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + path.extname(file.originalname);
        cb(null, file.fieldname + "-" + uniqueSuffix)
    },
});

const upload = multer({ storage: storage })

const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    filename: String,
    public_id: String,
    imgUrl: String
});

const User = mongoose.model("user", userSchema)



app.post('/register', upload.single('file'), async (req, res) => {

    const file = req.file.path;

    const {name, email, password} = req.body;

    const cloudinaryRes = await cloudinary.uploader.upload(file, {
        folder: "nodejs_2"
    })

    const db = await User.create({
        name,
        email,
        password,
        filename: file.originalname,
        public_id: cloudinaryRes.public_id,
        imgUrl: cloudinaryRes.secure_url,

    });

    res.redirect('/')

   // res.render("register.ejs", { url: cloudinaryRes.secure_url })

    //res.json({message:"upload", cloudinaryRes})
})


app.post('/login', async(req,res)=>{
    const {email, password} = req.body;

    let user = await User.findOne({email});
    if(!user) res.render("login.ejs");
    else if(user.password != password){
        res.render('login.ejs');
    }else(
        res.render('profile.ejs',{user})
    )
})
const port = process.env.PORT ;
app.listen(port, () => console.log(`port is no ${port}`))