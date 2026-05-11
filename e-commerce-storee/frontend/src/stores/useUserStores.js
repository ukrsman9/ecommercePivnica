import {create} from "zustand"
import axios from "../lib/axios"
import {toast} from "react-hot-toast"

export const useUserStore = create((set,get) => ({
    user:null,
    loading:false,
    checkingAuth:true,

    signup: async (name,email,password,confirmPassword)=> {
        set({ loading :true});

        if(password !== confirmPassword)
        {
            set({loading :false})
            return toast.error("Password do not match")
        }

        try {
            
            const res = await axios.post("/auth/signup", { name, email, password });   // OVO JE MAGIJA KAKO RADI // kvantni racunar // print resava stvar :D
			set({ user: res.data, loading: false });
            toast.success("ok")
        } catch (error) {
             set({loading :false})
             console.log(error)   //spas
            toast.error(error.response.data.message || "An error occurred");

        }

     },
    logIn: async (email,password)=> {
        set({ loading :true});

        try {
            const res = await axios.post("/auth/login",{email,password})
            set({user:res.data ,loading :false})
            toast.success("ok")
        } catch (error) {
             set({loading :false})
             toast.error(error.reponse?.data?.massage || "ERROR");

        }

     },
    logOut: async ()=> {
        try {
            await axios.post("/auth/logout")
            set({user:null})
        } catch (error) {
            toast.error(error.response?.data?.massage  || "An error occurded during logout")
        }
    },
    checkAuth : async() =>{
        set({checkingAuth:true})
         try {
            const response = await axios.get("/auth/profile");
            set({ user:response.data , checkingAuth:false})
        } catch (error) {
            console.log(error.massage)
            set({  checkingAuth:false , user:null})
        
        }
    },

}))

    


export default useUserStore;

