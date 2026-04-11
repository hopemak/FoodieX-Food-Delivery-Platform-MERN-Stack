import jwt from "jsonwebtoken";

const authMiddleware = async (req, res, next) => {
    // 1. Get the token from the headers
    const { token } = req.headers;

    // 2. Check if token exists
    if (!token) {
        return res.json({ success: false, message: "Not Authorized. Login again." });
    }

    try {
        // 3. Decode the token using your secret key
        const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        
        // 4. Extract the user ID from the token and add it to the request body
        req.body.userId = token_decode.id;
        
        // 5. Move to the next function (the controller)
        next();
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error: Invalid Token" });
    }
}

export default authMiddleware;