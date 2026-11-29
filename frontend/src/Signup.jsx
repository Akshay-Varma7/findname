import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { backendURL } from "./backend.jsx";
import { useMainContext } from "./Context.jsx";

//if no default need {} for import 
export default function Signup(){
    const navigate = useNavigate();

    const { setUser } = useMainContext();
    
    const [name,setName] = useState("");
    const [email,setEmail] = useState("");
    const [password,setPassword] = useState("");

    const nameInputChange = (e)=>{
        setName(e.target.value);
    }
    const emailInputChange = (e)=>{
        setEmail(e.target.value);
    }
    const passwordInputChange = (e)=>{
        setPassword(e.target.value);
    }
    const createSubmit = async (e)=>{
        try{
            const response = await fetch(`${backendURL}/signup`,{
                method: "POST",
                headers : { 'Content-Type': 'application/json'},
                credentials: "include",
                body: JSON.stringify({ name: name , email:email , password:password }) 
            });
            if(response.ok){
                const { userData } = await response.json();
                setUser(userData);
                navigate("/")
            }
        }catch(e){
            console.log(e.message);
        }
    }
    const buttonStyle = { width: '200px', height: '50px', padding: '10px 20px' }
    return(
        <div>
            <h1>SignUp:</h1>
            <hr />
            <label htmlFor="name">name:</label>
            <input type="text" placeholder="enter here" id="name" value={name} onChange={nameInputChange}/>
            <br />
            <label htmlFor="email">email:</label>
            <input type="text" value={email} placeholder="enter here" id="email" onChange={emailInputChange}/>
            <br />
            <label htmlFor="password">password:</label>
            <input type="text" value={password} placeholder="enter here" id="password" onChange={passwordInputChange}/>
            <br />
            <button style={buttonStyle} onClick={createSubmit}>Sign Up!</button>
            <hr />
            <button onClick={()=>navigate("/signin")}>Already have an account!</button>
        </div>
    )
}