import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "./config/env";
import { User } from "./features/user/user.model";
import { Product } from "./features/product/product.model";

const seed = async () => {
  try {
    await mongoose.connect(env.mongoUri);
    console.log("Connected to MongoDB for seeding...");

    await User.deleteMany({});
    await Product.deleteMany({});

    const hashedPassword = await bcrypt.hash("admin123", 12);

    const users = await User.insertMany([
      {
        name: "Admin User",
        email: "admin@erp.com",
        password: hashedPassword,
        role: "admin",
      },
      {
        name: "Manager User",
        email: "manager@erp.com",
        password: await bcrypt.hash("manager123", 12),
        role: "manager",
      },
      {
        name: "Employee User",
        email: "employee@erp.com",
        password: await bcrypt.hash("employee123", 12),
        role: "employee",
      },
    ]);

    await Product.insertMany([
      {
        name: "Wireless Mouse",
        sku: "WM-001",
        category: "Electronics",
        purchasePrice: 15,
        sellingPrice: 25,
        stockQuantity: 50,
        image: "/uploads/sample-mouse.jpg",
      },
      {
        name: "USB Keyboard",
        sku: "KB-002",
        category: "Electronics",
        purchasePrice: 20,
        sellingPrice: 35,
        stockQuantity: 3,
        image: "/uploads/sample-keyboard.jpg",
      },
      {
        name: "Office Chair",
        sku: "OC-003",
        category: "Furniture",
        purchasePrice: 80,
        sellingPrice: 120,
        stockQuantity: 10,
        image: "/uploads/sample-chair.jpg",
      },
      {
        name: "Notebook A5",
        sku: "NB-004",
        category: "Stationery",
        purchasePrice: 2,
        sellingPrice: 5,
        stockQuantity: 2,
        image: "/uploads/sample-notebook.jpg",
      },
    ]);

    console.log("Seed completed successfully!");
    console.log("\n--- Login Credentials ---");
    console.log("Admin:    admin@erp.com / admin123");
    console.log("Manager:  manager@erp.com / manager123");
    console.log("Employee: employee@erp.com / employee123");
    console.log(`\nCreated ${users.length} users and 4 sample products.`);

    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
};

seed();
