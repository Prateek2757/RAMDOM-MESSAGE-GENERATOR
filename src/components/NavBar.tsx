'use client'
import Link from "next/link";
import { useSession ,signOut } from "next-auth/react";
import { User } from "next-auth";
import { Button } from "./ui/button";

const NavBar = ()=>{
    
    const{data : session} = useSession();
    const user :User = session?.user as User
    
    return (
        <nav className="p-4 md:p-6 shadow-md">
            <div className="container mx-auto flex flex-col md:flex-row justify-between items-center" >
                <Link className="text-xl font-bold mb-4 md:mb-0" href = "/">Message Generator</Link>
                {
                    session ? (<>
                    <span>WELCOME, {user.username?.toUpperCase()|| user.email}</span> 
                    <Button onClick={()=> signOut()}>LogOut</Button>
                    </>
                    ):(
                        <>
                       <Link href='signin'>
                       <Button>Log In</Button>
                       </Link>
                        </>
                    )
                }
            </div>
        </nav>
    )

}

export default NavBar