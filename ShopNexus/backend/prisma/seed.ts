import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

async function main(): Promise<void> {
  const adminPassword = await bcrypt.hash("Admin@123", SALT_ROUNDS);
  const demoPassword = await bcrypt.hash("Demo@123", SALT_ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email: "admin@shopnexus.com" },
    update: {},
    create: {
      email: "admin@shopnexus.com",
      password: adminPassword,
      name: "ShopNexus Admin",
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "demo@shopnexus.com" },
    update: {},
    create: {
      email: "demo@shopnexus.com",
      password: demoPassword,
      name: "Demo Customer",
      role: "CUSTOMER",
      cart: { create: {} },
    },
  });

  const electronics = await prisma.category.upsert({
    where: { slug: "electronics" },
    update: {},
    create: {
      name: "Electronics",
      slug: "electronics",
      description: "Gadgets, devices, and accessories",
    },
  });

  const clothing = await prisma.category.upsert({
    where: { slug: "clothing" },
    update: {},
    create: {
      name: "Clothing",
      slug: "clothing",
      description: "Apparel and fashion",
    },
  });

  await prisma.product.upsert({
    where: { slug: "wireless-headphones" },
    update: {},
    create: {
      name: "Wireless Headphones",
      slug: "wireless-headphones",
      description:
        "Premium over-ear wireless headphones with active noise cancellation and 30-hour battery life.",
      price: 14999,
      stock: 50,
      imageUrl:
        "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
      categoryId: electronics.id,
    },
  });

  const cottonTee = await prisma.product.upsert({
    where: { slug: "classic-cotton-tee" },
    update: {},
    create: {
      name: "Classic Cotton Tee",
      slug: "classic-cotton-tee",
      description:
        "Soft 100% cotton t-shirt available in multiple colors. Comfortable everyday wear.",
      price: 2499,
      stock: 100,
      imageUrl:
        "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
      categoryId: clothing.id,
    },
  });

  const headphones = await prisma.product.findUnique({
    where: { slug: "wireless-headphones" },
  });

  const customerCart = await prisma.cart.findUnique({
    where: { userId: customer.id },
  });

  if (customerCart && headphones) {
    await prisma.cartItem.upsert({
      where: {
        cartId_productId: {
          cartId: customerCart.id,
          productId: headphones.id,
        },
      },
      update: { quantity: 1 },
      create: {
        cartId: customerCart.id,
        productId: headphones.id,
        quantity: 1,
      },
    });

    await prisma.cartItem.upsert({
      where: {
        cartId_productId: {
          cartId: customerCart.id,
          productId: cottonTee.id,
        },
      },
      update: { quantity: 2 },
      create: {
        cartId: customerCart.id,
        productId: cottonTee.id,
        quantity: 2,
      },
    });
  }

  console.log("Seed complete:");
  console.log(`  Admin:    ${admin.email} (password: Admin@123)`);
  console.log(`  Customer: ${customer.email} (password: Demo@123)`);
  console.log(`  Categories: electronics, clothing`);
  console.log(`  Products: wireless-headphones, classic-cotton-tee`);
  console.log(`  Demo cart: 1x headphones, 2x cotton tee`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
