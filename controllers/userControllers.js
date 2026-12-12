
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');

// REGISTER USER
const Register = async (req, res) => {
    try {
        const userCred = req.body;

        const {
            name,
            age,
            email,
            password,
            height,
            weight
        } = userCred;

        // Check required fields
        if (!name || !age || !email || !password || !height || !weight) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        // Check existing email
        const existingUser = await userModel.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is Already Registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const user = await userModel.create({
            name,
            age,
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            height,
            weight,
            role: "user"
        });

        return res.status(201).json({
            message: "Your Info Registered Successfully",
            userId: user._id
        });

    } catch (err) {
        console.log("Register Error:", err);

        if (err.code === 11000) {
            return res.status(409).json({
                message: "Email is Already Registered"
            });
        }

        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: err.message
            });
        }

        return res.status(500).json({
            message: "Registration Failed"
        });
    }
};


// LOGIN USER
const Login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and Password are required"
            });
        }

        // Find user
        const data = await userModel.findOne({
            email: email.trim().toLowerCase()
        });

        if (!data) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        // Compare password
        const success = await bcrypt.compare(
            password,
            data.password
        );

        if (!success) {
            return res.status(401).json({
                message: "Incorrect Password"
            });
        }

        // Check JWT secret
        if (!process.env.secret_Key) {
            return res.status(500).json({
                message: "JWT Secret Key is Missing"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: data._id,
                role: data.role,
                email: data.email
            },
            process.env.secret_Key,
            {
                expiresIn: '7d'
            }
        );

        return res.status(200).json({
            message: "User Login Success",
            Token: token,
            user: {
                id: data._id,
                name: data.name,
                email: data.email,
                role: data.role
            }
        });

    } catch (err) {
        console.log("Login Error:", err);

        return res.status(500).json({
            message: "Login Failed"
        });
    }
};


module.exports = {
    Login,
    Register
};
