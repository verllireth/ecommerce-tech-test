import bcrypt from "bcrypt";
import { User } from "../models/User";
import { generateToken } from "../utils/jwt";

interface RegisterUserDTO {
  name: string;
  email: string;
  password: string;
}

export async function registerUser(data: RegisterUserDTO) {
  const userExists = await User.findOne({
    where: { email: data.email },
  });

  if (userExists) {
    throw new Error("El correo ya está registrado");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await User.create({
    name: data.name,
    email: data.email,
    password: hashedPassword,
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function loginUser(email: string, password: string) {
  const user = await User.findOne({
    where: { email },
  });

  if (!user) {
    throw new Error("Credenciales inválidas");
  }

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    throw new Error("Credenciales inválidas");
  }

  console.log("Generando JWT para usuario:", user.id);
console.log("Rol:", user.role);
console.log(
  "JWT SECRET LENGTH EN LOGIN:",
  process.env.JWT_SECRET?.length
);


  const token = generateToken({
    id: user.id,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}