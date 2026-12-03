import bcrypt from "bcrypt";
import CryptoJS from "crypto-js";
import User from "../../DB/models/user.model.js";

const SECRET = process.env.ENCRYPTION_KEY || "phone-secret-key";

export const signup = async (req, res, next) => {
  try {
    const { name, email, password, phone, age } = req.body;

    if (await User.findOne({ email })) {
      return res.status(409).json({ message: "Email already exists." });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const encryptedPhone = CryptoJS.AES.encrypt(phone, SECRET).toString();

    await User.create({ name, email, password: hashedPassword, phone: encryptedPhone, age });
    return res.status(201).json({ message: "User added successfully." });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    return res.status(200).json({ message: "Login successful", userId: user._id });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const id = req.params.id || req.query.id;
    const { name, email, phone, age } = req.body; 

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (email && email.toLowerCase() !== user.email) {
      if (await User.findOne({ email })) {
        return res.status(409).json({ message: "Email already exists." });
      }
      user.email = email;
    }
    if (name !== undefined) user.name = name;
    if (age !== undefined) user.age = age;
    if (phone !== undefined) user.phone = CryptoJS.AES.encrypt(phone, SECRET).toString();

    await user.save();
    return res.status(200).json({ message: "User updated" });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.query.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.status(200).json({ message: "User deleted" });
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.query.id).select("-__v");
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};
