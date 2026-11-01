import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch} from "../../api/client"; 
import { useAuth } from "../../context/AuthContext";
export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password,setPassword] = useState(""); 
    const [error,setError] = useState("");

}