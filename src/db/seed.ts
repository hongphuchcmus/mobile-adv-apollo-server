import { db } from "./index.js";
import { carts, products, users } from "./schema.js";

await db.insert(users).values([
  {
    email: "john@example.com",
    name: "John",
    password: "1234567",
    role: "CUSTOMER",
  },
  {
    email: "emily@example.com",
    name: "Emily",
    password: "1234567",
    role: "CUSTOMER",
  },
  {
    email: "anna@example.com",
    name: "Anna",
    password: "1234567",
    role: "ADMIN",
  },
  {
    email: "colin@example.com",
    name: "Colin",
    password: "1234567",
    role: "CUSTOMER",
  },
]);

await db.insert(products).values([
  {
    name: "Wireless Headphones",
    description:
      "Premium noise-cancelling wireless headphones with 30-hour battery life",
    price: 299.99,
  },
  {
    name: "Smart Watch",
    description: "Fitness tracker with heart rate monitor and GPS",
    price: 199.99,
  },
  {
    name: "Laptop Stand",
    description: "Ergonomic aluminum laptop stand with adjustable height",
    price: 49.99,
  },
  {
    name: "Mechanical Keyboard",
    description: "RGB backlit mechanical keyboard with blue switches",
    price: 129.99,
  },
  {
    name: "USB-C Hub",
    description: "7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader",
    price: 39.99,
  },
  {
    name: "Wireless Mouse",
    description: "Ergonomic wireless mouse with precision tracking",
    price: 59.99,
  },
  {
    name: "Portable SSD",
    description: "1TB portable solid state drive with USB-C connectivity",
    price: 149.99,
  },
  {
    name: "Webcam HD",
    description: "1080p HD webcam with built-in microphone",
    price: 79.99,
  },
]);

await db.insert(carts).values([
  {
    // John
    userId: 1,
    // Wireless Headphones
    productId: 1,
    count: 1,
  },
  {
    // John
    userId: 1,
    // Mechanical Keyboard
    productId: 4,
    count: 1,
  },
  {
    // Emily
    userId: 2,
    // Smart Watch
    productId: 2,
    count: 2,
  },
  {
    // Emily
    userId: 2,
    // Wireless Mouse
    productId: 6,
    count: 1,
  },
  {
    // Colin
    userId: 4,
    // Laptop Stand
    productId: 3,
    count: 1,
  },
  {
    // Colin
    userId: 4,
    // USB-C Hub
    productId: 5,
    count: 2,
  },
  {
    // Colin
    userId: 4,
    // Portable SSD
    productId: 7,
    count: 1,
  },
]);

console.log("Database seeded successfully!");
