import "dotenv/config";
import { PrismaClient, Gender } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // ── Categories ─────────────────────────────
  const categoryData = [
    { name: "Shirts", slug: "shirts" },
    { name: "Pants", slug: "pants" },
    { name: "Dresses", slug: "dresses" },
    { name: "Shoes", slug: "shoes" },
    { name: "Jackets", slug: "jackets" },
    { name: "Accessories", slug: "accessories" },
    { name: "Activewear", slug: "activewear" },
    { name: "Swimwear", slug: "swimwear" },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const c = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categories[cat.slug] = c.id;
  }

  // ── Users ──────────────────────────────────
  const hashedPassword = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@apparelblvd.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@apparelblvd.com",
      hashedPassword,
      role: "ADMIN",
    },
  });

  const buyer = await prisma.user.upsert({
    where: { email: "buyer@example.com" },
    update: {},
    create: {
      name: "Jane Buyer",
      email: "buyer@example.com",
      hashedPassword,
      role: "BUYER",
    },
  });

  // Vendor users
  const vendorUsers = [
    { name: "Mike Streets", email: "mike@streetwear.com", storeName: "Street Culture Co", city: "Los Angeles", state: "CA", desc: "Bold streetwear inspired by LA culture. Oversized fits, graphic tees, and statement pieces." },
    { name: "Sarah Chen", email: "sarah@minimal.com", storeName: "Minimal Thread", city: "New York", state: "NY", desc: "Clean, minimal clothing for the modern professional. Timeless designs that never go out of style." },
    { name: "James Rivera", email: "james@southern.com", storeName: "Southern Roots Apparel", city: "Austin", state: "TX", desc: "Southern-inspired fashion with a modern twist. Comfort meets style in every piece." },
    { name: "Aisha Williams", email: "aisha@bold.com", storeName: "Bold & Beautiful", city: "Atlanta", state: "GA", desc: "Vibrant, empowering fashion for women who dare to stand out. Color-forward designs." },
    { name: "Tom Park", email: "tom@pacific.com", storeName: "Pacific Edge", city: "Portland", state: "OR", desc: "Pacific Northwest-inspired outdoor fashion. Functional, sustainable, and stylish." },
  ];

  const vendors: { id: string; userId: string }[] = [];

  for (const vu of vendorUsers) {
    const user = await prisma.user.upsert({
      where: { email: vu.email },
      update: {},
      create: {
        name: vu.name,
        email: vu.email,
        hashedPassword,
        role: "VENDOR",
      },
    });

    const slug = vu.storeName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const vendor = await prisma.vendor.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        storeName: vu.storeName,
        slug,
        description: vu.desc,
        city: vu.city,
        state: vu.state,
        country: "US",
        status: "APPROVED",
      },
    });
    vendors.push({ id: vendor.id, userId: user.id });
  }

  // ── Products ───────────────────────────────
  const products = [
    // Street Culture Co (LA) - vendor 0
    { vendorIdx: 0, name: "LA Skyline Graphic Tee", cat: "shirts", gender: Gender.MALE, price: 35, desc: "Premium cotton graphic tee featuring the iconic LA skyline. Oversized fit with dropped shoulders.", sizes: ["S","M","L","XL"], colors: ["Black","White"] },
    { vendorIdx: 0, name: "Venice Beach Cargo Pants", cat: "pants", gender: Gender.MALE, price: 68, desc: "Relaxed-fit cargo pants inspired by Venice Beach vibes. Multiple utility pockets.", sizes: ["S","M","L","XL"], colors: ["Olive","Black"] },
    { vendorIdx: 0, name: "Sunset Boulevard Hoodie", cat: "jackets", gender: Gender.UNISEX, price: 85, compareAt: 110, desc: "Heavyweight fleece hoodie with embroidered sunset motif. Unisex oversized fit.", sizes: ["S","M","L","XL"], colors: ["Black","Navy"] },
    { vendorIdx: 0, name: "Retro Skate Sneakers", cat: "shoes", gender: Gender.UNISEX, price: 95, desc: "Vintage-inspired skate shoes with modern cushioning. Suede and canvas upper.", sizes: ["8","9","10","11","12"], colors: ["White","Black"] },
    { vendorIdx: 0, name: "Chain Link Bracelet", cat: "accessories", gender: Gender.UNISEX, price: 25, desc: "Stainless steel chain link bracelet. Street style essential.", sizes: ["One Size"], colors: ["Silver","Gold"] },

    // Minimal Thread (NYC) - vendor 1
    { vendorIdx: 1, name: "Classic Oxford Shirt", cat: "shirts", gender: Gender.MALE, price: 78, desc: "Tailored Oxford shirt in premium cotton. Perfect for the office or a night out.", sizes: ["S","M","L","XL"], colors: ["White","Light Blue","Navy"] },
    { vendorIdx: 1, name: "Slim Fit Chinos", cat: "pants", gender: Gender.MALE, price: 65, desc: "Modern slim-fit chinos in stretch cotton. Versatile for any occasion.", sizes: ["28","30","32","34","36"], colors: ["Khaki","Navy","Black"] },
    { vendorIdx: 1, name: "Cashmere Blend Sweater", cat: "shirts", gender: Gender.FEMALE, price: 120, compareAt: 160, desc: "Luxurious cashmere blend crewneck sweater. Lightweight and incredibly soft.", sizes: ["XS","S","M","L"], colors: ["Cream","Gray","Black"] },
    { vendorIdx: 1, name: "Minimalist Leather Tote", cat: "accessories", gender: Gender.FEMALE, price: 145, desc: "Hand-stitched Italian leather tote bag. Clean lines, timeless design.", sizes: ["One Size"], colors: ["Black","Tan","Burgundy"] },
    { vendorIdx: 1, name: "Silk Midi Dress", cat: "dresses", gender: Gender.FEMALE, price: 195, desc: "Flowing silk midi dress with a subtle sheen. Elegant simplicity.", sizes: ["XS","S","M","L"], colors: ["Black","Ivory"] },

    // Southern Roots (Austin, TX) - vendor 2
    { vendorIdx: 2, name: "Washed Denim Jacket", cat: "jackets", gender: Gender.UNISEX, price: 89, desc: "Classic washed denim jacket with a lived-in feel. Vintage-inspired fit.", sizes: ["S","M","L","XL"], colors: ["Light Wash","Dark Wash"] },
    { vendorIdx: 2, name: "Western Boot-Cut Jeans", cat: "pants", gender: Gender.MALE, price: 72, desc: "Boot-cut jeans with authentic Western styling. Made in Texas.", sizes: ["30","32","34","36"], colors: ["Indigo","Black"] },
    { vendorIdx: 2, name: "Embroidered Cowgirl Boots", cat: "shoes", gender: Gender.FEMALE, price: 185, desc: "Hand-stitched leather boots with floral embroidery. True Southern craftsmanship.", sizes: ["6","7","8","9","10"], colors: ["Brown","Black"] },
    { vendorIdx: 2, name: "Pearl Snap Western Shirt", cat: "shirts", gender: Gender.MALE, price: 55, desc: "Traditional pearl snap shirt in premium cotton. A wardrobe staple.", sizes: ["S","M","L","XL"], colors: ["Blue Plaid","Red Plaid","White"] },
    { vendorIdx: 2, name: "Longhorn Belt Buckle", cat: "accessories", gender: Gender.UNISEX, price: 40, desc: "Hand-cast brass belt buckle featuring the Texas longhorn.", sizes: ["One Size"], colors: ["Brass","Silver"] },

    // Bold & Beautiful (Atlanta, GA) - vendor 3
    { vendorIdx: 3, name: "Ankara Print Wrap Dress", cat: "dresses", gender: Gender.FEMALE, price: 110, desc: "Stunning Ankara print wrap dress. Bold colors and flattering silhouette.", sizes: ["XS","S","M","L","XL"], colors: ["Multi Orange","Multi Blue"] },
    { vendorIdx: 3, name: "Statement Earrings Set", cat: "accessories", gender: Gender.FEMALE, price: 38, desc: "Set of 3 bold statement earrings. Perfect for any occasion.", sizes: ["One Size"], colors: ["Gold","Silver"] },
    { vendorIdx: 3, name: "Power Blazer", cat: "jackets", gender: Gender.FEMALE, price: 135, compareAt: 175, desc: "Tailored power blazer with structured shoulders. Make a statement in every meeting.", sizes: ["XS","S","M","L","XL"], colors: ["Red","Black","White"] },
    { vendorIdx: 3, name: "High-Rise Wide Leg Pants", cat: "pants", gender: Gender.FEMALE, price: 75, desc: "Flowing wide-leg pants in luxe fabric. Effortlessly chic.", sizes: ["XS","S","M","L"], colors: ["Black","Emerald","Cream"] },
    { vendorIdx: 3, name: "Graphic Print Bodysuit", cat: "shirts", gender: Gender.FEMALE, price: 48, desc: "Bold graphic bodysuit that makes a statement. Stretch fabric for the perfect fit.", sizes: ["XS","S","M","L"], colors: ["Print A","Print B"] },

    // Pacific Edge (Portland, OR) - vendor 4
    { vendorIdx: 4, name: "Rain-Ready Shell Jacket", cat: "jackets", gender: Gender.UNISEX, price: 145, desc: "Waterproof shell jacket for the PNW lifestyle. Lightweight, packable, sustainable.", sizes: ["S","M","L","XL"], colors: ["Forest Green","Navy","Black"] },
    { vendorIdx: 4, name: "Trail Running Tights", cat: "activewear", gender: Gender.FEMALE, price: 68, desc: "Performance running tights made from recycled materials. Four-way stretch.", sizes: ["XS","S","M","L"], colors: ["Black","Charcoal"] },
    { vendorIdx: 4, name: "Merino Base Layer", cat: "activewear", gender: Gender.MALE, price: 85, desc: "Superfine merino wool base layer. Temperature-regulating and odor-resistant.", sizes: ["S","M","L","XL"], colors: ["Black","Gray"] },
    { vendorIdx: 4, name: "Recycled Canvas Sneakers", cat: "shoes", gender: Gender.UNISEX, price: 75, compareAt: 95, desc: "Sneakers made from 100% recycled ocean plastic. Comfortable and eco-friendly.", sizes: ["7","8","9","10","11","12"], colors: ["White","Gray","Navy"] },
    { vendorIdx: 4, name: "Bamboo Fiber Swim Trunks", cat: "swimwear", gender: Gender.MALE, price: 55, desc: "Quick-dry swim trunks in sustainable bamboo fiber blend. Built-in compression liner.", sizes: ["S","M","L","XL"], colors: ["Blue","Green","Black"] },
  ];

  let skuCounter = 1000;
  for (const p of products) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) continue;

    const variantData = [];
    for (const size of p.sizes) {
      for (const color of p.colors) {
        skuCounter++;
        variantData.push({
          size,
          color,
          sku: `SKU-${skuCounter}`,
          stock: Math.floor(Math.random() * 20) + 5,
          priceAdj: 0,
        });
      }
    }

    await prisma.product.create({
      data: {
        name: p.name,
        slug,
        description: p.desc,
        vendorId: vendors[p.vendorIdx].id,
        categoryId: categories[p.cat],
        gender: p.gender,
        price: p.price,
        compareAt: p.compareAt || null,
        published: true,
        variants: { create: variantData },
      },
    });
  }

  // ── Sample Orders (to populate "top selling") ──
  const allProducts = await prisma.product.findMany({
    include: { variants: { take: 1 } },
  });

  if (allProducts.length > 0) {
    const buyerUser = await prisma.user.findUnique({ where: { email: "buyer@example.com" } });
    if (buyerUser) {
      // Create a few sample orders from the past week
      for (let i = 0; i < 5; i++) {
        const randomProducts = allProducts
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);

        const orderDate = new Date();
        orderDate.setDate(orderDate.getDate() - Math.floor(Math.random() * 6));

        let totalAmount = 0;
        const items = randomProducts
          .filter((p) => p.variants.length > 0)
          .map((p) => {
            const qty = Math.floor(Math.random() * 3) + 1;
            const unitPrice = Number(p.price);
            totalAmount += unitPrice * qty;
            return {
              productId: p.id,
              variantId: p.variants[0].id,
              vendorId: p.vendorId,
              quantity: qty,
              unitPrice,
            };
          });

        if (items.length > 0) {
          await prisma.order.create({
            data: {
              userId: buyerUser.id,
              status: ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"][
                Math.floor(Math.random() * 4)
              ] as "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED",
              totalAmount,
              shippingName: "Jane Buyer",
              shippingAddress: "123 Main St",
              shippingCity: "San Francisco",
              shippingState: "CA",
              shippingZip: "94102",
              createdAt: orderDate,
              items: { create: items },
            },
          });
        }
      }
    }
  }

  console.log("Seed complete!");
  console.log("\nDemo accounts (password: password123):");
  console.log("  Admin:  admin@apparelblvd.com");
  console.log("  Buyer:  buyer@example.com");
  console.log("  Vendor: mike@streetwear.com");
  console.log("  Vendor: sarah@minimal.com");
  console.log("  Vendor: james@southern.com");
  console.log("  Vendor: aisha@bold.com");
  console.log("  Vendor: tom@pacific.com");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
