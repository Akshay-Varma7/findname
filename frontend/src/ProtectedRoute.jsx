import { Outlet , Navigate } from "react-router-dom";
import { useMainContext } from "./Context";


export default function ProtectedRoute(){
    const { user } = useMainContext();

    if(!user){
        return <Navigate to={'/signin'} replace/>
    }

    return(
        <Outlet/>
    );
}