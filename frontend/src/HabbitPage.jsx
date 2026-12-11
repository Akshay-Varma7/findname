import { useMainContext } from "./Context";
import { useState , useEffect , Fragment } from "react";//for input 
import { backendURL } from "./backend.jsx";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";

const socket = io(backendURL,{autoConnect:false});//default is true

export default function HabbitPage(){
    const { sharedHabbits , setSharedHabbits } = useMainContext()
    const { habbitId } = useParams();
    const [temp,setTemp] = useState("");

    const [link , setLink] = useState("");
    const linkChange = (e)=>{
        setLink(e.target.value);
    }
    const addLink = async ()=>{
        try{
            console.log(link);
            const response = await fetch(`${backendURL}/sharedhabbits`,{
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ url:link, userId:1, habbitId:habbitId })
            });//which is inserted->full
            if(!response.ok){
                throw new Error("what is the error?");
            }
            const fresponse = await response.json();
            setLink("");
            setSharedHabbits([...sharedHabbits,fresponse]);
        }catch(e){
            console.log(e.message);
        }
    }
    useEffect(()=>{
        socket.connect();//auto itseems

        //.on message-recieve //emited by backend to this socket->initial msg
        socket.connect();
        //return func def?,why socket.off and disconnect ? -> need for any emmiting
        socket.on("message-received",(data)=>{
            setTemp(data.text);
            console.log("shld keep in state",data);
        }) 

        return ()=>{
            socket.off("message-received");//removes event listener that is *on*
            socket.disconnect();//auto itseems
        }
    },[]);
    useEffect(()=>{
        async function getSharedHabbits(){
            try{
                console.log("1st");
                const response = await fetch(`${backendURL}/sharedhabbits/${habbitId}`,{
                    method: "GET",
                    credentials: "include",
                    headers : { 'Content-Type': 'application/json'},
                });
                if(!response.ok){
                    throw new Error("what is the error?");
                }
                const fResponse = await response.json();
                setSharedHabbits(fResponse);
                console.log(fResponse);
            }catch(e){
                console.log(e.message);
            }
        }
        getSharedHabbits();
    }
    ,[habbitId]);
    //function-> .emit for send msg(as http for db?)
    const sendHabbitMsg = ()=>{
        socket.emit("send-message","Hello from the frontend!");
    }
    const inputStyle = { width: "500px", height: "100px" };
    return(
        <Fragment>
            <div className="fixed up-0">
                <button onClick={sendHabbitMsg}>Send Message</button>
                <p>{temp}</p>
            </div>
            <div className="justify-self-end">
                {
                    sharedHabbits.map((sh)=>(<Fragment key={sh.id}>
                        <iframe
                        title="shared:"
                        src={`https://${sh.url}`}
                        height="400"
                        width="400"
                        loading="lazy">
                        </iframe>
                        <br />
                    </Fragment>))
                }
            </div>
            <div className="fixed bottom-0 right-0">
                <input className="bg-green-500" placeholder="paste src link in iframe without https:// (as of v1.0.1)" style={inputStyle} type="text" value={link} onChange={linkChange}/>
                <button className="bg-green-800" style={inputStyle} onClick={addLink}>Add Embbed Link</button>
            </div>
        </Fragment>    
    );
}