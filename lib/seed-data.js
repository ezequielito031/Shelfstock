// Starter data for testing and the demo.
// - Departments and the two ways of ordering (ordering gun vs vendor) come
//   from the manager's description of the store.
// - The ITEMS are FAKE examples (no real brands, prices or sales data).
//   They show the real pain: products with many variations (flavors/sizes)
//   that otherwise have to be checked and scanned one by one.
// Which department goes through which vendor is a placeholder: confirm
// with the manager, then fix it on the Items page.

export const seedSources = [
  { key: "gun", name: "Warehouse (ordering gun)", method: "gun", order_days: "" },
  { key: "dairyVendor", name: "Dairy vendor", method: "vendor", order_days: "" },
  { key: "produceVendor", name: "Produce vendor", method: "vendor", order_days: "" },
  { key: "deliVendor", name: "Deli vendor", method: "vendor", order_days: "" },
  { key: "meatVendor", name: "Meat vendor", method: "vendor", order_days: "" },
  { key: "breadVendor", name: "Bread vendor (direct)", method: "vendor", order_days: "" },
  { key: "beverageVendor", name: "Beverage vendor (direct)", method: "vendor", order_days: "" },
  { key: "snackVendor", name: "Chips & snacks vendor (direct)", method: "vendor", order_days: "" },
];

// [product, variants[], department, aisle, unit, source key]
// Items that run out most often (manager's estimate, times per week):
// whole milk 2, eggs 2, yogurt 1-2, bananas 3, avocados 2, tomatoes 2,
// onions 1, ham 1-2, turkey 1-2, American cheese 1.
export const seedProducts = [
  ["Milk, gallon", ["Whole", "2%", "1%", "Fat free"], "Dairy", "Dairy wall", "case", "dairyVendor"],
  ["Yogurt, 32 oz", ["Plain", "Vanilla", "Strawberry", "Blueberry"], "Dairy", "Dairy wall", "case", "dairyVendor"],
  ["Eggs", ["Large, dozen", "Large, 18 ct"], "Dairy", "Dairy wall", "case", "dairyVendor"],
  ["Juice, 52 oz", ["Orange", "Orange, no pulp", "Apple"], "Dairy", "Dairy wall", "case", "dairyVendor"],
  ["Shredded cheese", ["Mozzarella", "Cheddar", "Mexican blend"], "Dairy", "Dairy wall", "case", "dairyVendor"],
  ["Bananas", [], "Produce", "Produce", "box", "produceVendor"],
  ["Avocados", [], "Produce", "Produce", "box", "produceVendor"],
  ["Tomatoes", ["Round", "Plum"], "Produce", "Produce", "box", "produceVendor"],
  ["Onions", ["Yellow, 3 lb bag", "Red"], "Produce", "Produce", "sack", "produceVendor"],
  ["Green plantains", [], "Produce", "Produce", "box", "produceVendor"],
  ["Sliced deli meat", ["Ham", "Turkey breast", "Bologna"], "Deli", "Deli counter", "case", "deliVendor"],
  ["Sliced cheese, deli", ["American", "Swiss", "Provolone"], "Deli", "Deli counter", "case", "deliVendor"],
  ["Chicken, family pack", ["Thighs", "Drumsticks", "Breast"], "Meat", "Meat case", "case", "meatVendor"],
  ["Ground beef, family pack", [], "Meat", "Meat case", "case", "meatVendor"],
  ["Sliced bread", ["White", "Whole wheat"], "Bread", "Bread rack", "tray", "breadVendor"],
  ["Hamburger buns", [], "Bread", "Bread rack", "tray", "breadVendor"],
  ["Soda, 2 liter", ["Cola", "Diet cola", "Lemon-lime", "Orange"], "Beverages", "Aisle 2", "case", "beverageVendor"],
  ["Bottled water, 24 pack", [], "Beverages", "Aisle 2", "pack", "beverageVendor"],
  ["Potato chips, family size", ["Classic", "BBQ", "Sour cream & onion"], "Chips & Snacks", "Aisle 3", "case", "snackVendor"],
  ["Tortilla chips", ["Original", "Nacho cheese"], "Chips & Snacks", "Aisle 3", "case", "snackVendor"],
  ["Cereal", ["Corn flakes", "Frosted", "Honey oat", "Chocolate"], "Grocery", "Aisle 4", "case", "gun"],
  ["Rice, 5 lb", ["Long grain", "Medium grain"], "Grocery", "Aisle 5", "case", "gun"],
  ["Beans, can", ["Black", "Pinto", "Red kidney"], "Grocery", "Aisle 5", "case", "gun"],
  ["Pasta, 1 lb", ["Spaghetti", "Penne", "Elbows"], "Grocery", "Aisle 6", "case", "gun"],
  ["Ice cream, 48 oz", ["Vanilla", "Chocolate", "Strawberry", "Cookies & cream"], "Frozen", "Aisle 8", "case", "gun"],
  ["Frozen vegetables", ["Mixed", "Broccoli", "Corn"], "Frozen", "Aisle 8", "case", "gun"],
  ["Frozen pizza", ["Cheese", "Pepperoni"], "Frozen", "Aisle 8", "case", "gun"],
  ["Laundry detergent", ["Original", "Free & clear", "Lavender"], "Household", "Aisle 9", "case", "gun"],
  ["Paper towels, 6 roll", [], "Household", "Aisle 9", "case", "gun"],
  ["Bleach, 1 gallon", ["Regular", "Splash-less"], "Household", "Aisle 9", "case", "gun"],
  ["Shampoo", ["Normal", "Dry hair", "2-in-1"], "Health & Beauty", "Aisle 10", "case", "gun"],
  ["Toothpaste", ["Regular", "Whitening", "Sensitive"], "Health & Beauty", "Aisle 10", "case", "gun"],
];
