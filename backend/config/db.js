const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'tealeaf.db');
const db = new sqlite3.Database(dbPath);

// Helper functions for Promise-based queries
const dbQuery = {
  run: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  },
  get: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },
  all: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
};

const initDB = async () => {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT CHECK(role IN ('farmer', 'buyer', 'admin')) NOT NULL,
        phone TEXT,
        status TEXT CHECK(status IN ('pending', 'verified', 'suspended')) DEFAULT 'verified',
        profile_image TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Farmer Profiles
    db.run(`
      CREATE TABLE IF NOT EXISTS farmer_profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        estate_name TEXT NOT NULL,
        village TEXT,
        district TEXT NOT NULL,
        state TEXT DEFAULT 'Assam',
        gps_lat REAL,
        gps_lng REAL,
        tea_types TEXT,
        total_acres REAL,
        contact_person TEXT,
        verified INTEGER DEFAULT 1,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Buyer Profiles
    db.run(`
      CREATE TABLE IF NOT EXISTS buyer_profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        factory_name TEXT NOT NULL,
        gst_number TEXT,
        contact_person TEXT,
        buying_capacity_kg INTEGER,
        verified INTEGER DEFAULT 1,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Tea Lots
    db.run(`
      CREATE TABLE IF NOT EXISTS tea_lots (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farmer_id INTEGER NOT NULL,
        estate_name TEXT NOT NULL,
        district TEXT NOT NULL,
        tea_type TEXT NOT NULL,
        grade TEXT NOT NULL,
        quantity_kg REAL NOT NULL,
        price_per_kg REAL NOT NULL,
        harvest_date DATE NOT NULL,
        organic INTEGER DEFAULT 0,
        image_url TEXT,
        description TEXT,
        status TEXT CHECK(status IN ('available', 'reserved', 'sold')) DEFAULT 'available',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Market Prices (Daily District Prices)
    db.run(`
      CREATE TABLE IF NOT EXISTS market_prices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        district TEXT NOT NULL,
        date DATE NOT NULL,
        ctc_avg_price REAL NOT NULL,
        orthodox_avg_price REAL NOT NULL,
        green_avg_price REAL NOT NULL,
        top_grade_price REAL NOT NULL,
        trend TEXT CHECK(trend IN ('up', 'down', 'stable')) DEFAULT 'stable'
      )
    `);

    // Buyer Requests
    db.run(`
      CREATE TABLE IF NOT EXISTS buyer_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        buyer_id INTEGER NOT NULL,
        tea_lot_id INTEGER NOT NULL,
        quantity_requested REAL NOT NULL,
        offered_price_per_kg REAL NOT NULL,
        message TEXT,
        status TEXT CHECK(status IN ('pending', 'accepted', 'rejected')) DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(buyer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(tea_lot_id) REFERENCES tea_lots(id) ON DELETE CASCADE
      )
    `);

    // Orders
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        buyer_id INTEGER NOT NULL,
        farmer_id INTEGER NOT NULL,
        tea_lot_id INTEGER NOT NULL,
        quantity_kg REAL NOT NULL,
        unit_price REAL NOT NULL,
        total_amount REAL NOT NULL,
        payment_method TEXT DEFAULT 'Bank Transfer',
        pickup_date DATE,
        status TEXT CHECK(status IN ('pending', 'accepted', 'in_transit', 'completed', 'cancelled')) DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(buyer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(tea_lot_id) REFERENCES tea_lots(id) ON DELETE CASCADE
      )
    `);

    // Fertilizer Reminders
    db.run(`
      CREATE TABLE IF NOT EXISTS fertilizer_reminders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farmer_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        fertilizer_type TEXT NOT NULL,
        estate_section TEXT NOT NULL,
        due_date DATE NOT NULL,
        recommended_dose TEXT NOT NULL,
        status TEXT CHECK(status IN ('pending', 'done')) DEFAULT 'pending',
        FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Harvest Schedules
    db.run(`
      CREATE TABLE IF NOT EXISTS harvest_schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farmer_id INTEGER NOT NULL,
        estate_section TEXT NOT NULL,
        tea_type TEXT NOT NULL,
        target_date DATE NOT NULL,
        estimated_yield_kg REAL NOT NULL,
        status TEXT CHECK(status IN ('upcoming', 'completed')) DEFAULT 'upcoming',
        FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Reviews
    db.run(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        reviewer_id INTEGER NOT NULL,
        reviewee_id INTEGER NOT NULL,
        rating INTEGER CHECK(rating >= 1 AND rating <= 5) NOT NULL,
        comment TEXT,
        role_type TEXT CHECK(role_type IN ('buyer_to_farmer', 'farmer_to_buyer')) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE
      )
    `);

    // Complaints
    db.run(`
      CREATE TABLE IF NOT EXISTS complaints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        user_name TEXT NOT NULL,
        subject TEXT NOT NULL,
        description TEXT NOT NULL,
        priority TEXT CHECK(priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
        status TEXT CHECK(status IN ('open', 'in_progress', 'resolved')) DEFAULT 'open',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Broadcast Notifications & News
    db.run(`
      CREATE TABLE IF NOT EXISTS broadcasts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        target_role TEXT CHECK(target_role IN ('all', 'farmer', 'buyer')) DEFAULT 'all',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // App Global Settings (Admin Controlled daily_leaf_price & default_delivery_fee)
    db.run(`
      CREATE TABLE IF NOT EXISTS app_settings (
        setting_key TEXT PRIMARY KEY,
        setting_value TEXT NOT NULL
      )
    `);

    // Factories Table (Town-based location filtering)
    db.run(`
      CREATE TABLE IF NOT EXISTS factories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        owner_name TEXT NOT NULL,
        town TEXT CHECK(town IN ('Coonoor', 'Ooty', 'Kotagiri', 'Kundah', 'Selas', 'Dibrugarh', 'Jorhat')) NOT NULL,
        address TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        delivery_fee_per_kg REAL DEFAULT 5.0,
        verified INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Leaf Sales (Farmer -> Factory Raw Tea Leaves Sales with Dual Payment & Approval Flow)
    db.run(`
      CREATE TABLE IF NOT EXISTS leaf_sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farmer_id INTEGER NOT NULL,
        farmer_name TEXT NOT NULL,
        factory_id INTEGER NOT NULL,
        factory_name TEXT NOT NULL,
        town TEXT NOT NULL,
        pickup_address TEXT NOT NULL,
        quantity_kg REAL NOT NULL,
        market_price_per_kg REAL NOT NULL,
        delivery_fee_per_kg REAL NOT NULL,
        delivery_fee_total REAL NOT NULL,
        delivery_fee_paid INTEGER DEFAULT 0,
        raw_tea_total REAL NOT NULL,
        factory_paid INTEGER DEFAULT 0,
        status TEXT CHECK(status IN ('waiting_approval', 'approved', 'rejected', 'delivery_paid', 'factory_paid', 'completed')) DEFAULT 'waiting_approval',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(factory_id) REFERENCES factories(id) ON DELETE CASCADE
      )
    `);

    // Factory Products (Tea Types for Buyer Purchase Flow)
    db.run(`
      CREATE TABLE IF NOT EXISTS factory_products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        factory_id INTEGER NOT NULL,
        factory_name TEXT NOT NULL,
        town TEXT NOT NULL,
        tea_type TEXT CHECK(tea_type IN ('Chocolate Tea', 'Masala Tea', 'Green Tea', 'Normal Tea', 'CTC Tea', 'Orthodox Tea')) NOT NULL,
        quality TEXT CHECK(quality IN ('Premium', 'Standard', 'Export Grade')) DEFAULT 'Standard',
        price_per_kg REAL NOT NULL,
        stock_kg REAL DEFAULT 1000,
        image_url TEXT,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(factory_id) REFERENCES factories(id) ON DELETE CASCADE
      )
    `);

    // Buyer Purchases (Buyer -> Factory Packaged Tea Orders with Packaging Options)
    db.run(`
      CREATE TABLE IF NOT EXISTS buyer_purchases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        buyer_id INTEGER NOT NULL,
        buyer_name TEXT NOT NULL,
        factory_id INTEGER NOT NULL,
        factory_name TEXT NOT NULL,
        product_id INTEGER NOT NULL,
        tea_type TEXT NOT NULL,
        quality TEXT NOT NULL,
        quantity_kg REAL NOT NULL,
        packaging_type TEXT CHECK(packaging_type IN ('Box', 'Tin', 'Cover')) DEFAULT 'Box',
        packaging_cost REAL DEFAULT 0,
        subtotal REAL NOT NULL,
        delivery_fee REAL DEFAULT 0,
        total_amount REAL NOT NULL,
        delivery_address TEXT NOT NULL,
        payment_status TEXT DEFAULT 'paid',
        order_status TEXT CHECK(order_status IN ('order_placed', 'processing', 'dispatched', 'delivered')) DEFAULT 'order_placed',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(buyer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(factory_id) REFERENCES factories(id) ON DELETE CASCADE,
        FOREIGN KEY(product_id) REFERENCES factory_products(id) ON DELETE CASCADE
      )
    `);

  });
};

module.exports = {
  db,
  dbQuery,
  initDB
};
