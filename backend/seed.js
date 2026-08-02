const bcrypt = require('bcryptjs');
const { dbQuery, initDB } = require('./config/db');

const runSeed = async () => {
  try {
    console.log('Seeding initial demo data into TeaLeaf Connect database...');

    await initDB();

    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Create Users
    // Farmer 1
    const f1 = await dbQuery.run(
      `INSERT OR IGNORE INTO users (id, name, email, password, role, phone, status)
       VALUES (1, 'Ramesh Baruah', 'farmer@tealeaf.com', ?, 'farmer', '+91 98765 43210', 'verified')`,
      [hashedPassword]
    );

    // Farmer 2
    const f2 = await dbQuery.run(
      `INSERT OR IGNORE INTO users (id, name, email, password, role, phone, status)
       VALUES (2, 'Sunita Gurung', 'darjeeling.farmer@tealeaf.com', ?, 'farmer', '+91 98321 65498', 'verified')`,
      [hashedPassword]
    );

    // Buyer 1
    const b1 = await dbQuery.run(
      `INSERT OR IGNORE INTO users (id, name, email, password, role, phone, status)
       VALUES (3, 'Apex Tea Processing Co.', 'buyer@tealeaf.com', ?, 'buyer', '+91 91234 56789', 'verified')`,
      [hashedPassword]
    );

    // Admin 1
    const a1 = await dbQuery.run(
      `INSERT OR IGNORE INTO users (id, name, email, password, role, phone, status)
       VALUES (4, 'Tea Board Admin', 'admin@tealeaf.com', ?, 'admin', '+91 80000 11111', 'verified')`,
      [hashedPassword]
    );

    // 2. Farmer Profiles
    await dbQuery.run(
      `INSERT OR IGNORE INTO farmer_profiles (user_id, estate_name, village, district, state, gps_lat, gps_lng, tea_types, total_acres, contact_person)
       VALUES (1, 'Green Valley Organic Estate', 'Moranhat', 'Dibrugarh', 'Assam', 27.4728, 94.9120, 'CTC, Orthodox, Green Tea', 45.5, 'Ramesh Baruah')`
    );

    await dbQuery.run(
      `INSERT OR IGNORE INTO farmer_profiles (user_id, estate_name, village, district, state, gps_lat, gps_lng, tea_types, total_acres, contact_person)
       VALUES (2, 'Himalayan Breeze Tea Gardens', 'Kurseong', 'Darjeeling', 'West Bengal', 26.8812, 88.2781, 'First Flush Orthodox, White Tea', 30.0, 'Sunita Gurung')`
    );

    // 3. Buyer Profile
    await dbQuery.run(
      `INSERT OR IGNORE INTO buyer_profiles (user_id, factory_name, gst_number, contact_person, buying_capacity_kg)
       VALUES (3, 'Apex Tea Processing Co.', '18AABCU9603R1ZM', 'Vikram Sen', 50000)`
    );

    // 4. Tea Lots
    const today = new Date().toISOString().split('T')[0];

    const lots = [
      {
        farmer_id: 1,
        estate_name: 'Green Valley Organic Estate',
        district: 'Dibrugarh',
        tea_type: 'CTC',
        grade: 'BOP (Broken Orange Pekoe)',
        quantity_kg: 1200,
        price_per_kg: 340,
        harvest_date: today,
        organic: 1,
        image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
        description: 'Premium organic CTC tea with rich liquor and golden color from upper Assam estate.',
        status: 'available'
      },
      {
        farmer_id: 1,
        estate_name: 'Green Valley Organic Estate',
        district: 'Dibrugarh',
        tea_type: 'Orthodox',
        grade: 'FTGFOP1 (Fine Tippy Golden Flowery)',
        quantity_kg: 450,
        price_per_kg: 780,
        harvest_date: today,
        organic: 1,
        image_url: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80',
        description: 'Single-estate Golden Tips orthodox black tea. Floral aroma and smooth finish.',
        status: 'available'
      },
      {
        farmer_id: 2,
        estate_name: 'Himalayan Breeze Tea Gardens',
        district: 'Darjeeling',
        tea_type: 'White Tea',
        grade: 'Silver Needle',
        quantity_kg: 150,
        price_per_kg: 1850,
        harvest_date: today,
        organic: 1,
        image_url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
        description: 'Hand-picked tender spring buds, sun-dried. Exquisite muscatel flavor profile.',
        status: 'available'
      },
      {
        farmer_id: 2,
        estate_name: 'Himalayan Breeze Tea Gardens',
        district: 'Darjeeling',
        tea_type: 'Green Tea',
        grade: 'Sencha Leaf',
        quantity_kg: 600,
        price_per_kg: 520,
        harvest_date: today,
        organic: 0,
        image_url: 'https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=800&q=80',
        description: 'Pan-fired whole leaf green tea with high antioxidants.',
        status: 'available'
      }
    ];

    for (const lot of lots) {
      await dbQuery.run(
        `INSERT INTO tea_lots 
         (farmer_id, estate_name, district, tea_type, grade, quantity_kg, price_per_kg, harvest_date, organic, image_url, description, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          lot.farmer_id,
          lot.estate_name,
          lot.district,
          lot.tea_type,
          lot.grade,
          lot.quantity_kg,
          lot.price_per_kg,
          lot.harvest_date,
          lot.organic,
          lot.image_url,
          lot.description,
          lot.status
        ]
      );
    }

    // 5. Daily Market Prices
    const districts = ['Dibrugarh', 'Darjeeling', 'Nilgiris', 'Jorhat', 'Munnar'];
    for (const dist of districts) {
      await dbQuery.run(
        `INSERT INTO market_prices (district, date, ctc_avg_price, orthodox_avg_price, green_avg_price, top_grade_price, trend)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          dist,
          today,
          dist === 'Darjeeling' ? 450 : 310,
          dist === 'Darjeeling' ? 890 : 540,
          420,
          1250,
          'up'
        ]
      );
    }

    // 6. Fertilizer Reminders for Ramesh
    await dbQuery.run(
      `INSERT INTO fertilizer_reminders (farmer_id, title, fertilizer_type, estate_section, due_date, recommended_dose, status)
       VALUES (1, 'Monsoon NPK Boost', 'NPK 10:26:26', 'Section A - Young Bushes', ?, '40 kg / acre', 'pending')`,
      [today]
    );

    // 7. Harvest Schedules
    await dbQuery.run(
      `INSERT INTO harvest_schedules (farmer_id, estate_section, tea_type, target_date, estimated_yield_kg, status)
       VALUES (1, 'Section C (Upper Slope)', 'Orthodox', ?, 850, 'upcoming')`,
      [today]
    );

    // 8. App Settings (Admin dynamic tea leaf price)
    await dbQuery.run(
      `INSERT OR REPLACE INTO app_settings (setting_key, setting_value) VALUES ('daily_leaf_price', '159')`
    );
    await dbQuery.run(
      `INSERT OR REPLACE INTO app_settings (setting_key, setting_value) VALUES ('default_delivery_fee_per_kg', '5')`
    );

    // 9. Town-Based Factories Database (Coonoor, Ooty, Kotagiri, Kundah, Selas)
    const factoriesData = [
      { name: 'Selvam Tea Factory', owner: 'K. Shanmugam', town: 'Selas', phone: '+91 94431 12345', email: 'selvam.selas@tealeaf.com', address: 'Main Road, Selas Junction', fee: 5.0 },
      { name: 'SRK Estate & Processing Unit', owner: 'S. R. Kumar', town: 'Coonoor', phone: '+91 94432 23456', email: 'srk.coonoor@tealeaf.com', address: 'Upper Coonoor Tea Estate', fee: 4.5 },
      { name: 'Manika Tea Factory', owner: 'M. Manikanthan', town: 'Ooty', phone: '+91 94433 34567', email: 'manika.ooty@tealeaf.com', address: 'Doddabetta Road, Ooty', fee: 6.0 },
      { name: 'Velmurugan Tea Factory', owner: 'V. Murugan', town: 'Kotagiri', phone: '+91 94434 45678', email: 'velmurugan.kotagiri@tealeaf.com', address: 'Kattabettu, Kotagiri', fee: 5.0 },
      { name: 'Kundah Valley Processing Plant', owner: 'P. Ramesh', town: 'Kundah', phone: '+91 94435 56789', email: 'kundah.valley@tealeaf.com', address: 'Kundah Hydro Road, Nilgiris', fee: 5.5 }
    ];

    for (const fac of factoriesData) {
      await dbQuery.run(
        `INSERT INTO factories (name, owner_name, town, address, phone, email, delivery_fee_per_kg)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [fac.name, fac.owner, fac.town, fac.address, fac.phone, fac.email, fac.fee]
      );
    }

    // 10. Factory Products (Chocolate Tea, Masala Tea, Green Tea, Normal Tea)
    const productsData = [
      { factory_id: 1, factory_name: 'Selvam Tea Factory', town: 'Selas', tea_type: 'Chocolate Tea', quality: 'Premium', price: 480, stock: 500, img: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80', desc: 'Rich cocoa infused Nilgiri tea leaves.' },
      { factory_id: 1, factory_name: 'Selvam Tea Factory', town: 'Selas', tea_type: 'Masala Tea', quality: 'Standard', price: 350, stock: 800, img: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80', desc: 'Aromatic cardamom, ginger and cinnamon blend.' },
      { factory_id: 2, factory_name: 'SRK Estate & Processing Unit', town: 'Coonoor', tea_type: 'Green Tea', quality: 'Export Grade', price: 550, stock: 400, img: 'https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=800&q=80', desc: 'Pure high-altitude green tea, rich in antioxidants.' },
      { factory_id: 3, factory_name: 'Manika Tea Factory', town: 'Ooty', tea_type: 'Chocolate Tea', quality: 'Export Grade', price: 520, stock: 650, img: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80', desc: 'Special Ooty dark chocolate blended artisan tea.' },
      { factory_id: 4, factory_name: 'Velmurugan Tea Factory', town: 'Kotagiri', tea_type: 'Normal Tea', quality: 'Standard', price: 280, stock: 1200, img: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80', desc: 'Classic strong Nilgiri CTC tea leaves.' }
    ];

    for (const prod of productsData) {
      await dbQuery.run(
        `INSERT INTO factory_products (factory_id, factory_name, town, tea_type, quality, price_per_kg, stock_kg, image_url, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [prod.factory_id, prod.factory_name, prod.town, prod.tea_type, prod.quality, prod.price, prod.stock, prod.img, prod.desc]
      );
    }

    // 11. Sample Farmer Leaf Sale Request (Waiting Approval)
    await dbQuery.run(
      `INSERT INTO leaf_sales 
       (farmer_id, farmer_name, factory_id, factory_name, town, pickup_address, quantity_kg, market_price_per_kg, delivery_fee_per_kg, delivery_fee_total, delivery_fee_paid, raw_tea_total, factory_paid, status)
       VALUES (1, 'Ramesh Baruah', 1, 'Selvam Tea Factory', 'Selas', 'Estate Gate #2, Selas Road', 500, 159, 5, 2500, 1, 79500, 0, 'waiting_approval')`
    );

    // 12. Broadcast Notifications
    await dbQuery.run(
      `INSERT INTO broadcasts (title, content, target_role)
       VALUES ('Government Subsidy Scheme 2026', 'Subsidies up to 40% announced for solar-powered tea processing & organic certification for small tea growers.', 'farmer')`
    );
    await dbQuery.run(
      `INSERT INTO broadcasts (title, content, target_role)
       VALUES ('Daily Leaf Rate Set to ₹159/kg', 'Official Nilgiris & Assam daily tea leaf rate updated to ₹159/kg.', 'all')`
    );

    console.log('✅ Seed data successfully inserted!');
  } catch (error) {
    console.error('❌ Error during seed:', error);
  }
};

if (require.main === module) {
  runSeed().then(() => process.exit(0));
}

module.exports = { runSeed };
