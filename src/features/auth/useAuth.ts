import { auth } from "@/services/firebase/config";
import { createUserWithEmailAndPassword, signOut as fbSignOut, signInWithEmailAndPassword } from "firebase/auth";
import { useCallback, useState } from "react";

function mapFirebaseError(code: string):string{
    switch (code) {
       case "auth/invalid-email":
      return "That email address looks invalid.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Email or password is incorrect.";
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again in a moment.";
    case "auth/network-request-failed":
      return "Network error. Check your connection.";
    default:
      return "Something went wrong. Please try again.";
    }
}

export function useAuthActions() {
    const [loading , setLoading] = useState(false);
    const [error, setError] = useState(<string | null>(null))

    const signIn = useCallback(async(email: string , password:string)=>{
        setLoading(true)
        setError(null)

        try {
            await signInWithEmailAndPassword(auth, email.trim(), password)
            return true;
        } catch (error: any) {
            setError(mapFirebaseError(error?. code ?? ""))
            return false
        } finally{
            setLoading(false)
        }
    }, [])



    const signUp = useCallback(async(email:string, password:string)=>{
        setLoading(true)
        setError(null)

        try {
            await createUserWithEmailAndPassword(auth, email.trim(), password)
            return true
        } catch (error: any) {
            setError(mapFirebaseError(error?. code ?? ""))
            return false
        } finally {
            setLoading(false)
        }
    },[])


    const signOut = useCallback( async () =>{
        await fbSignOut(auth)
    },[])

    const clearError = useCallback(async ()=>{
        setError(null)
    },[])

    return {signIn, signUp, signOut, loading, error, clearError}
}
