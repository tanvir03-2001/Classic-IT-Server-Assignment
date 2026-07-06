import bcrypt from "bcryptjs";
import { User, UserRole } from "../features/user/user.model";

const DEFAULT_USERS: Array<{
  name: string;
  email: string;
  password: string;
  role: UserRole;
}> = [
  {
    name: "Admin User",
    email: "admin@erp.com",
    password: "admin123",
    role: "admin",
  },
  {
    name: "Manager User",
    email: "manager@erp.com",
    password: "manager123",
    role: "manager",
  },
  {
    name: "Employee User",
    email: "employee@erp.com",
    password: "employee123",
    role: "employee",
  },
];

export const ensureDefaultUsers = async (): Promise<void> => {
  for (const user of DEFAULT_USERS) {
    const exists = await User.exists({ email: user.email });

    if (exists) {
      continue;
    }

    const hashedPassword = await bcrypt.hash(user.password, 12);

    try {
      await User.create({
        name: user.name,
        email: user.email,
        password: hashedPassword,
        role: user.role,
      });

      console.log(`Default user created: ${user.email}`);
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        (error as Error & { code: number }).code === 11000
      ) {
        continue;
      }

      throw error;
    }
  }
};
