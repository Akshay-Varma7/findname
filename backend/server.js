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
        origin: feURL,
        credentials: true
    }
});

//Number() for data in socket // socket.data.user

//.include(relation) and .select(field)
io.use((socket,next)=>{//socket.request -> http req || socket.request.headers.cookie
    //socket and next used in callback as closures
    try{
        const parser = cookieParser();
        //callback after req has been parsed
        parser(socket.request,{},(err)=>{//takes req,res,next or parse(socket.request.headers.cookie) -> after install cookie import {parse}
            //if successfull calls as next() or if not next(error)-cokie parsing error
            if(err){
                return next(err);
            }
            const token = socket.request.cookies?.token;
            if(!token){
                return next(new Error("Authentication required"));
            }
            const payload = jwt.verify(token,secret);//if wrong token throws error
            socket.data.user = payload;
            next();
        });
    }catch(e){
        next(e.message);
    }
});
//why handlers inside this vs out (is this default to search for?)
io.on("connection",async (socket)=>{//controller & instead of req,res->socket
    //JOINING-2
    //1st personal room
    //socket.id-diff from userId or any roomId
    const userId = socket.data.user.id;
    socket.join(`user:${userId}`);
    console.log(`User ${userId} connected`);

    //2nd habbit room-all habbit this user belongs too
    const memberships = await db.orm.public.HabbitMember.where({
        user_id: userId
    }).select("habbit_id").all();
    for(const membership of memberships){
        socket.join(`habbit:${membership.habbit_id}`);
    }
    console.log(`User ${userId} joined ${memberships.length} habbit rooms`);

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
        const { name,friend_id } = req.body;//need req {name: }
        console.log(name);
        const data1 = await db.orm.public.Habbit.create({
            name : name,
            creater_id : req.decoded.id
        });
        const data2 = await db.orm.public.HabbitMember.createAll([
            { habbit_id : data1.id, user_id : req.decoded.id },
            { habbit_id : data1.id, user_id : friend_id }
        ]);
        res.json(data2);
        return
    }catch(e){
        console.log(e.message);//not .getMessage()
    }
});
app.get("/habbits",async (req,res)=>{//in which he is a member
    try{
        //as need which he hasnt created too.
        const memberships = await db.orm.public.HabbitMember.where({
            user_id: req.decoded.id
        }).include("habbit").all();//populating habbit data instead of habbit_id
        const data = memberships.map(membership => membership.habbit);
        res.json(data);
        return
    }catch(e){
        console.log(e.message);
    }
});

//anything inside sharedhabbits needs membership check before get/post 
app.post("/sharedhabbits",async (req,res)=>{
    try{
        const { url , habbitId } = req.body;//if param typecast id to Number()
        const userId = req.decoded.id;//dont trust sender on whose is this msg
        //here habbitId is from body
        const check = await db.orm.public.HabbitMember.where({
            habbit_id: habbitId,
            user_id: userId
        }).first();
        if(!check){
            res.status(401).json("you are not a member of this habbit!");
            return
        }
        //
        const data = await db.orm.public.SharedHabbit.create({
            url: url,
            user_id: userId,
            habbit_id: habbitId//if not then m2: (h)=>h.connect({unq identifier})
        });

        //broadcast-including him(otherwise send data and handle in frontend)
        io.to(`habbit:${habbitId}`).emit("message-received",data);//doesnt work here: socket.broadcast.to(`habbit${habbitId}`).emit("message-received",message)

        res.json({message: "Link added successfully"});
        return
    }catch(e){
        console.log(e.message);//not .getMessage()
    }
});
app.get("/sharedhabbits/:habbitId",async (req,res)=>{
    try{
        const { habbitId } = req.params;
        //here habbitId is from param
        const check = await db.orm.public.HabbitMember.where({
            habbit_id: habbitId,
            user_id: req.decoded.id
        }).first();
        if(!check){
            res.status(401).json("you are not a member of this habbit!");
            return
        }
        //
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
app.use((err,req,res,next)=>{//error mw for express
    res.status(500).json(err.message);
})
server.listen(8000, "0.0.0.0");//binding necessary if hosting -> function?      