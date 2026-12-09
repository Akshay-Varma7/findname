import './App.css'
import { Routes , Route, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useMainContext } from "./Context.jsx";
import { backendURL } from './backend.jsx';
import Signup from "./Signup.jsx";
import Signin from './Signin.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import HabbitLayout from './HabbitLayout.jsx';
import HabbitPage from './HabbitPage.jsx';

function App() {
  console.log("!st");//yes and twice
  const navigate = useNavigate();
  //
  const { setUser } = useMainContext();
  
  useEffect(()=>{
    async function checkUser(){//for ProtectedRoute only 
      try{
        const response = await fetch(`${backendURL}/me`,{
          method: "GET",
          credentials: "include"
          //no headers manually -> as no content no need Content-Type
        })
        if(!response.ok){//no token + wrong token -> 400
          setUser(null);//-> and not signin/signup then auto to here (if yes then already here)
          // navigate("/signin");
        }else{
          const { userData } = await response.json();
          setUser(userData);
          navigate("/");//to go - otherwise on curr url not coming
        }
      }catch(e){
        console.log(e.message);
      }
    }
    checkUser();
  },[]);

  return (
      <Routes>
        <Route path="/signup" element={<Signup/>} />
        <Route path="/signin" element={<Signin/>} />

        <Route element={<ProtectedRoute/>}>
          <Route path="/" element={<HabbitLayout/>} >
            <Route path="/:habbitId" element={<HabbitPage/>} />
          </Route>
        </Route>
      </Routes>
  )
}

export default App;
