import { createContext , useContext } from "react";
import { useState } from "react";

export const Context = createContext();

//to use navigate in app.jsx and hence wrap it in BrowserRouter
export function ContextProvider({children}){
    const [user,setUser] = useState(null);
    
    const [habbits,setHabbits] = useState([]);
    //to display sharedHabbits
    const [sharedHabbits,setSharedHabbits] = useState([]);
    const [currHabbit,setCurrHabbit] = useState(null);
    

    const value = {//after useEffect
        user,setUser,
        habbits,setHabbits,
        sharedHabbits,setSharedHabbits,
        currHabbit,setCurrHabbit
    }

    return(
        <Context.Provider value={value}>
            {children}
        </Context.Provider>
    );
}

export function useMainContext(){//avoid redundant react+Context import
    return useContext(Context);
}