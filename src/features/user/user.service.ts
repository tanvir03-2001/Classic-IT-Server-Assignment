import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { QueryBuilder } from "../../utils/queryBuilder";
import { User, IUser } from "./user.model";

interface UserQuery {
  search?: string;
  role?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

const sanitizeUser = (user: IUser): IUser => {
  const userObj = user.toObject ? user.toObject() : { ...user };
  delete (userObj as { password?: string }).password;
  return userObj as IUser;
};

export const loginUser = async (
  email: string,
  password: string
): Promise<{ user: IUser; token: string }> => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn } as jwt.SignOptions
  );

  return { user: sanitizeUser(user), token };
};

export const getProfile = async (userId: string): Promise<IUser> => {
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user;
};

export const createUser = async (data: {
  name: string;
  email: string;
  password: string;
  role?: string;
}): Promise<IUser> => {
  const existing = await User.findOne({ email: data.email });
  if (existing) {
    throw new ApiError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);
  const user = await User.create({ ...data, password: hashedPassword });
  return sanitizeUser(user);
};

export const getUsers = async (query: UserQuery) => {
  const { search, role, page = 1, limit = 10, sort } = query;

  const builder = new QueryBuilder<IUser>(User);
  const result = await builder
    .search(search, ["name", "email"])
    .filter(role ? { role } : undefined)
    .sort(sort)
    .paginate(page, limit);

  return {
    data: result.data.map((user) => sanitizeUser(user)),
    meta: result.meta,
  };
};

export const updateUser = async (
  id: string,
  data: {
    name?: string;
    email?: string;
    role?: string;
  },
  currentUserId: string
): Promise<IUser> => {
  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (data.email && data.email !== user.email) {
    const existing = await User.findOne({ email: data.email });
    if (existing) {
      throw new ApiError(409, "Email already registered");
    }
    user.email = data.email;
  }

  if (data.name) user.name = data.name;

  if (user._id.toString() === currentUserId && data.role && data.role !== user.role) {
    throw new ApiError(400, "You cannot change your own role");
  }

  if (data.role) user.role = data.role as IUser["role"];

  await user.save();
  return sanitizeUser(user);
};

export const deleteUser = async (id: string, currentUserId: string): Promise<void> => {
  if (id === currentUserId) {
    throw new ApiError(400, "You cannot delete your own account");
  }

  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.role === "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      throw new ApiError(400, "Cannot delete the last admin account");
    }
  }

  await User.findByIdAndDelete(id);
};
