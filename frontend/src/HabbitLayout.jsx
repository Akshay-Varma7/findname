import { useState , useEffect , Fragment } from "react";
import { Outlet , NavLink } from "react-router-dom";
import { useMainContext } from "./Context";
import { backendURL } from "./backend.jsx";

export default function HabbitLayout(){
    const { habbits , setHabbits , setCurrHabbit } = useMainContext();
    //local state->see are currHabbit and habbit intended for same purpose if so delete habbit
    const [newHabbit,setNewHabbit] = useState("");
    const [modalOpen,setModalOpen] = useState(false);
    const [friendId,setFriendId] = useState("");

    const createInputChange = (e)=>{
        setNewHabbit(e.target.value);//target is input(that trigered this event)
    }
    const friendIdChange = (e)=>{
        setFriendId(e.target.value);
    }
    const openModal = ()=>{
        setModalOpen(true);
    }
    const cancelModal = ()=>{
        setNewHabbit("");
        setFriendId("");
        setModalOpen(false);
    }
    const createSubmit = async ()=>{ //add spinners + later some pop up to fill
        try{
            const response = await fetch(`${backendURL}/habbit`,{//from res.json -> application/json
                method: "POST",
                headers : { 'Content-Type': 'application/json'},
                credentials: "include",
                body : JSON.stringify({ 
                    'name' : newHabbit ,
                    'friend_id' : friendId,
                    //in be req has my id
                })//if not address key
            });
            if(!response.ok){
                new Error("what is the error?");
            }

            setNewHabbit("");
            setFriendId("");
            setModalOpen(false);
            const fResponse = await response.json();//from bytes?
            setHabbits([...habbits,fResponse]);
            console.log(fResponse);//need that 
        }catch(e){
            console.log(e.message);
        }
    }
    
    useEffect(()=>{
        async function getHabbits(){
            try{
                const response = await fetch(`${backendURL}/habbits`,{//not mandatory
                    method: "GET",
                    credentials: "include",
                    headers : { 'Content-Type': 'application/json'}//no body as of now
                });
                if(!response.ok){
                    throw new Error("what is the error?");//throw needed
                }
                const fResponse = await response.json();//from bytes?
                setHabbits(fResponse);//initial so no need [...,] | new array not .append
                console.log(fResponse);//
            }catch(e){
                console.log(e.message);
            }
        }
        getHabbits();
    },[]);//as one no []
        console.log("WHAT IS HABBITS RIGHT NOW? ->", habbits, typeof habbits)
    return(
        <div className="flex h-screen overflow-hidden">  
            <aside className="w-64 flex flex-col  bg-amber-300">
                <div>
                    
                    <button className="w-full h-10 p-2 m-2 bg-amber-500 outline" onClick={openModal}>Start Habbit</button>
                    {modalOpen && (
                        <div>
                            <input placeholder="enter name" className="w-full h-5 m-2" type="text" value={newHabbit} onChange={createInputChange}/>
                            <input placeholder="enter friend id" className="w-full h-5 m-2" type="text" value={friendId} onChange={friendIdChange}/>
                            <button onClick={createSubmit}>Create Habbit</button>
                            <button onClick={cancelModal}>Cancel</button>
                        </div>
                    )}
                </div>
                <hr />
                <nav className="overflow-y-auto">
                    {
                        habbits.map((h)=>(<Fragment key={h.id}>
                            <NavLink className=" border-black" to={`/${h.id}`} onClick={()=>setCurrHabbit(h.id)}>
                                {h.name}
                            </NavLink>
                            <br />
                        </Fragment>))
                    }
                </nav>
            </aside>
            <main className="flex-1 overflow-y-auto bg-amber-300">
                <Outlet/>
            </main>
            {/* that page page and here not ul/li */}
        </div>
    );
} 