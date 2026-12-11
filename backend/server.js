import express from "express";
import { Server } from "socket.io";
import { createServer }  from "http";
import cors from "cors";
import { db } from "./prisma/db.ts";//if not .ts module not found

import b from "bcrypt";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

const feURL = "http://localhost:5173";
const secret = "123";

const app = express();
const server = createServer(app);//server(createServer(http))-exposed one + io(Server(ws))->socket
//pass currHttpServer,options
const io = new Server(server,{
    cors: {
        origin: feURL
    }
});

//on,emit + io,socket,nested such and how outer connection & inner disconnect
//control reaches here when
io.on("connection",(socket)=>{//controller & instead of req,res->socket
    console.log("user connected: ",socket.id);
    //socket endpoint
    socket.on("send-message",(msg)=>{
        console.log("received: " , msg);
        socket.emit("message-received", {
            text: msg
        });
    });

    socket.on("disconnect",()=>{
        console.log("user disconnected: ",socket.id);
    })
})

app.use(cors({
    origin: feURL,//matching res->origin which was this 
    credentials: true //allows cookies/session headers
}));//defn which runs
app.use(express.json());
app.use(cookieParser());

//write a func for auth and use in app.use 

function authMW(req,res,next){
    let payload;//const must be initialized
    try{
        const { token } = req.cookies;
        if(!token){
            return res.status(401).json({message: "UnAuthorized"});
        }
        payload = jwt.verify(token,secret);//yes(in req.decoded) or no
    }catch(e){
        //e.message->jwt malformed
        return res.status(401).json({message: "invalid token"});
    }
    req.decoded = payload;//change 
    next();
}
//signin/signup = as no me shld keep {userData: }->uniformity//no need to ask /me again
app.post("/signup",async (req,res)=>{//shld do ->keep + jwt
    try{
        const { name , email , password } = req.body;
        //hash pswd 
        const hashPassword = await b.hash(password,10);

        const userExist = await db.orm.public.User.create({//newly created
            name: name,
            email: email,
            password: hashPassword
        })
        const payload = { id: userExist.id, name: userExist.name, email: userExist.email };
        const token = jwt.sign(payload,secret,{ expiresIn: '24h' });;
        res.cookie("token",token,{ 
            maxAge: 24*60*60*1000,
            httpOnly: true,
            secure: true,       // Required by browsers when sameSite is "none"
            sameSite: "none"   // Allows the cookie to be sent in cross-origin fetch() 
        });
        res.json({userData: payload});
        return
    }catch(e){
        console.log(e.message);
    }
});
app.post("/signin",async (req,res)=>{//shld do ->check + jwt
    try{
        const { email , password } = req.body;
        const userExist = await db.orm.public.User.where({email:email}).first();//not [] and fast + only one
        if(userExist){
            const passwordMatch = await b.compare(password,userExist.password);
            if(passwordMatch){
                const payload = { id: userExist.id, name: userExist.name, email: userExist.email };
                const token = jwt.sign(payload,secret,{ expiresIn: '24h' });;
                res.cookie("token",token,{ 
                    maxAge: 24*60*60*1000,
                    httpOnly: true,
                    secure: true,       // Required by browsers when sameSite is "none"
                    sameSite: "none"   // Allows the cookie to be sent in cross-origin fetch()
                });
                res.json({userData: payload});
            }else{
                res.status(401).json("invalid password !");
            }
        }else{
            res.status(401).json("user not found! signup");
        }
    }catch(e){
        console.log(e.message);
    }
    return
});

//authenticated;
app.use(authMW);
app.get("/me",(req,res)=>{
    res.json({ userData: req.decoded});
})
app.post("/habbit",async (req,res)=>{
    try{
        const { name } = req.body;//need req {name: }
        console.log(name);
        const data = await db.orm.public.Habbit.create({
            name : name
        });
        res.json(data);
        return
    }catch(e){
        console.log(e.message);//not .getMessage()
    }
});
app.get("/habbits",async (req,res)=>{
    try{
        const data = await db.orm.public.Habbit.all();
        res.json(data);
        return
    }catch(e){
        console.log(e.message);
    }
});

app.post("/sharedhabbits",async (req,res)=>{
    try{
        const { url , userId , habbitId } = req.body;//if param typecast id to Number()
        const data = await db.orm.public.SharedHabbit.create({
            url: url,
            user_id: userId,
            habbit_id: habbitId//if not then m2: (h)=>h.connect({unq identifier})
        });
        res.json(data);
        return
    }catch(e){
        console.log(e.message);//not .getMessage()
    }
});
app.get("/sharedhabbits/:habbitId",async (req,res)=>{
    try{
        const { habbitId } = req.params;
        const data = await db.orm.public.SharedHabbit.where({
            habbit_id: habbitId
        }).all();
        console.log(data);
        res.json(data);
        return
    }catch(e){
        console.log(e.message);
    }
    
})
server.listen(8000, "0.0.0.0");//binding necessary if hosting -> function?      