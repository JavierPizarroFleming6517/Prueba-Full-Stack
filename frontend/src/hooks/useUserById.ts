import { useEffect, useState } from "react";
import type { User } from "../types/user"

export function useUserById(id: string | undefined){

    const [user,setUser] = useState<User | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
      fetch(`${import.meta.env.VITE_API_URL}/users/${id}`)
        .then((res) => {
          if (!res.ok) {
            setError(true);
            return null;
          }
          return res.json();
        })
        .then((data) => {
          if (data) setUser(data);
        });
    }, [id]);

    return {user, error} 
    
}