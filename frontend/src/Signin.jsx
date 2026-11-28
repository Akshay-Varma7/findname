import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { backendURL } from "./backend.jsx";
import { useMainContext } from "./Context.jsx";

export default function Signin(){
    const navigate = useNavigate();
    const { setUser } = useMainContext();
    const [email,setEmail] = useState("");
    const [password,setPassword] = useState("");

    const emailInputChange = (e)=>{
        setEmail(e.target.value);
    }
    const passwordInputChange = (e)=>{
        setPassword(e.target.value);
    }
    const createSubmit = async (e)=>{
        try{
            const response = await fetch(`${backendURL}/signin`,{
                method: "POST",
                headers : { 'Content-Type': 'application/json'},
                credentials: "include",
                body: JSON.stringify({ email:email , password:password }) 
            });
            if(response.ok){
                const { userData } = await response.json();
                setUser(userData);
                navigate("/")
            }//write else block too((
        }catch(e){
            console.log(e.message);
        }
    }
    const buttonStyle = { width: '200px', height: '50px', padding: '10px 20px' }
    return(
        <div>
            <h1>SignIn:</h1>
            <hr />
            <label htmlFor="email">email:</label>
            <input type="text" value={email} placeholder="enter here" id="email" onChange={emailInputChange}/>
            <br/>
            <label htmlFor="password">password:</label>
            <input type="text" value={password} placeholder="enter here" id="password" onChange={passwordInputChange}/>
            <br/>
            <button style={buttonStyle} onClick={createSubmit}>Sign In!</button>
            <hr />
            <button onClick={()=>navigate("/signup")}>Create an account</button>
        </div>
    )
}