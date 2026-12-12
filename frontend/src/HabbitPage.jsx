import { useMainContext } from "./Context";
import { useState , useEffect , Fragment } from "react";//for input 
import { backendURL } from "./backend.jsx";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";

//keep here to avoid re-creation on every render
const socket = io(backendURL,{autoConnect:false,withCredentials:true});//need manual connect

export default function HabbitPage(){
    //the one reaching be

    const { sharedHabbits , setSharedHabbits } = useMainContext()
    const { habbitId } = useParams();

    const [link , setLink] = useState("");
    const linkChange = (e)=>{
        setLink(e.target.value);
    }
    const addLink = async ()=>{
        try{
            console.log(link);
            const response = await fetch(`${backendURL}/sharedhabbits`,{//also does broadcasting
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ url:link, habbitId:habbitId })
            });//which is inserted->full
            if(!response.ok){
                throw new Error("what is the error?");
            }
            const fresponse = await response.json();
            console.log(fresponse);
            setLink("");//as message-received handles no need setSharedHabbits here
        }catch(e){
            console.log(e.message);
        }
    }
    useEffect(()=>{
        socket.connect();//auto itseems, //can keep "message-error" event listener if needed

        socket.on("message-received",(data)=>{//from other people (or) his after save
            setSharedHabbits(prev=>[...prev,data]);
        }) 

        return ()=>{//defn ran after this before any rerun or off
            socket.off("message-received");//removes event listener that is *on*
            socket.disconnect();//auto itseems
        }
    },[]);//re-render might or not ??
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
    const inputStyle = { width: "500px", height: "100px" };
    return(
        <Fragment>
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