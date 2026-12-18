import { createAdminClient } from "@/lib/supabase/admin";
import { showTestShops } from "@/lib/shops";

/** One-time: adds demo shops (slug test-…) for the test site. Does nothing elsewhere or if they exist. Remove after use. */
const SHOPS = [
  { slug: "test-msasa-hardware", name: "Msasa Hardware & Steel", area: "Harare · Msasa", about: "Cement, steel and roofing for houses of every size.", categories: ["cement", "steel", "roofing", "hardware", "timber"] },
  { slug: "test-belmont-building", name: "Belmont Building Supplies", area: "Bulawayo · Belmont", about: "Bricks, sand, stone and plumbing, delivered across Bulawayo.", categories: ["bricks", "sand_stone", "cement", "plumbing"] },
  { slug: "test-chitungwiza-depot", name: "Chitungwiza Builders Depot", area: "Chitungwiza · Unit L", about: "Everything for the slab and walls, at township prices.", categories: ["cement", "bricks", "sand_stone", "steel", "hardware"] },
  { slug: "test-avondale-finishes", name: "Avondale Finishes", area: "Harare · Avondale", about: "Tiles, paint, doors, windows and electrical for the final stage.", categories: ["tiles", "paint", "doors_windows", "electrical"] },
];
const ITEMS: Record<string, [string, string, string, number][]> = {
  "test-msasa-hardware": [
    ["Portland cement 32.5", "cement", "50 kg bag", 1150], ["Portland cement 42.5", "cement", "50 kg bag", 1290],
    ["Y12 rebar", "steel", "6 m length", 980], ["Y10 rebar", "steel", "6 m length", 720], ["BRC mesh 193", "steel", "2.4 × 6 m sheet", 5400],
    ["IBR roof sheet 0.5 mm", "roofing", "3 m sheet", 1890], ["Roof screws with washers", "roofing", "box of 100", 1200],
    ["Pine timber 38 × 114", "timber", "6.6 m length", 1350], ["Wire nails 75 mm", "hardware", "1 kg", 250], ["Binding wire", "hardware", "25 kg roll", 4200],
  ],
  "test-belmont-building": [
    ["Portland cement 32.5", "cement", "50 kg bag", 1100], ["Common bricks", "bricks", "1,000 bricks", 9000], ["Face bricks", "bricks", "1,000 bricks", 21000],
    ["River sand", "sand_stone", "1 tonne", 2500], ["Pit sand", "sand_stone", "1 tonne", 1800], ["19 mm crushed stone", "sand_stone", "1 tonne", 3200],
    ["PVC pipe 110 mm", "plumbing", "6 m length", 1450], ["PVC pipe 50 mm", "plumbing", "6 m length", 700], ["Water tank 5,000 L", "plumbing", "each", 38000],
  ],
  "test-chitungwiza-depot": [
    ["Portland cement 32.5", "cement", "50 kg bag", 1120], ["Common bricks", "bricks", "1,000 bricks", 8500], ["Cement blocks 6 inch", "bricks", "each", 95],
    ["River sand", "sand_stone", "1 tonne", 2400], ["Y12 rebar", "steel", "6 m length", 960], ["Wheelbarrow", "hardware", "each", 6500],
  ],
  "test-avondale-finishes": [
    ["Ceramic floor tiles 40 × 40", "tiles", "per m²", 1100], ["Porcelain tiles 60 × 60", "tiles", "per m²", 2200], ["Tile adhesive", "tiles", "20 kg bag", 900],
    ["Interior PVA paint", "paint", "20 L tin", 4500], ["Exterior paint", "paint", "20 L tin", 6200],
    ["Steel door frame", "doors_windows", "each", 3800], ["Solid wood door", "doors_windows", "each", 9500], ["Steel window frame 1.2 m", "doors_windows", "each", 4200],
    ["Twin and earth cable 2.5 mm", "electrical", "100 m roll", 6800], ["Distribution board 12 way", "electrical", "each", 5500], ["Light switch", "electrical", "each", 250],
  ],
};

export async function POST() {
  if (!showTestShops()) return new Response("not here", { status: 404 });
  const db = createAdminClient();
  const { data: have } = await db.from("shops").select("slug").like("slug", "test-%");
  const existing = new Set((have ?? []).map((s) => s.slug as string));
  let shops = 0;
  let items = 0;
  for (const s of SHOPS) {
    if (existing.has(s.slug)) continue;
    const { data: row, error } = await db
      .from("shops")
      .insert({ ...s, address: s.area, status: "approved", fair_price_agreed_at: new Date().toISOString() })
      .select("id")
      .single();
    if (error || !row) return Response.json({ error: error?.message ?? "insert" }, { status: 500 });
    shops++;
    await db.from("shop_contacts").insert({ shop_id: row.id, contact_name: "Demo contact", phone: "+263 77 000 0000", email: `${s.slug}@example.test`, notes: "Demo shop for the test site" });
    const rows = ITEMS[s.slug].map(([name, category, unit, price_cents]) => ({ shop_id: row.id, name, category, unit, price_cents }));
    const { error: e2 } = await db.from("shop_items").insert(rows);
    if (e2) return Response.json({ error: e2.message }, { status: 500 });
    items += rows.length;
  }
  return Response.json({ shops, items });
}
