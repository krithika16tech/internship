
import jwt from "jsonwebtoken";
import { configDotenv } from "dotenv"
configDotenv();

const user = {
    id: "12345",
    name: "Krithi",
    email: "krithi@gmail.com"
}
async function jwtdemo(){
    const token = jwt.sign(
        {
            id: user.id,
            email: user.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1h'
        }
    )
    console.log(token);
    const decoded = jwt.verify(
        token, process.env.JWT_SECRET
    )
    console.log("Verified Token Date:");
    console.log(decoded);

    console.log("User ID:",decoded.id);
    console.log("User Email:",decoded.email);

    try{
        const invalidtoken = token = "123";
        jwt.verify(
            invalidtoken, process.env.JWT_SECRET
        )
    }
    catch(error){
        console.log("Invalid token!")
    }
}
jwtdemo();