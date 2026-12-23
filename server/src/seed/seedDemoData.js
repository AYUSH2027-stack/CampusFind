import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Claim from '../models/Claim.js';
import Item from '../models/Item.js';

function daysAgo(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(10, 0, 0, 0);
  return date;
}

const DEMO_ITEMS = [
  {
    type: 'found',
    title: 'Black Leather Wallet with Metro Card',
    category: 'wallet',
    description:
      'Found a slim black leather bi-fold wallet near the Central Library second-floor reading room stairs. Contains a metro transit card and a gym receipt.',
    location: 'Central Library 2nd Floor',
    dateOccurred: daysAgo(1),
    imageUrl: null,
    reporterName: 'Aarav Mehta (Demo)',
    reporterEmail: 'aarav.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Silver MacBook USB-C Hub & Charger',
    category: 'electronics',
    description:
      'Left my 65W white USB-C charger and grey aluminum multi-port dongle plugged in near row 4 after the Data Structures lecture.',
    location: 'Academic Block A - Room 204',
    dateOccurred: daysAgo(1),
    imageUrl: null,
    reporterName: 'Neha Verma (Demo)',
    reporterEmail: 'neha.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Blue Canvas Backpack with Notebook',
    category: 'bag',
    description:
      'Found an unattended navy blue canvas backpack on the corner bench outside the Main Canteen. Has a spiral notebook inside.',
    location: 'Main Canteen Seating Area',
    dateOccurred: daysAgo(2),
    imageUrl: null,
    reporterName: 'Rohan Kulkarni (Demo)',
    reporterEmail: 'rohan.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Student ID Card - CS Department',
    category: 'id-card',
    description:
      'Dropped my college ID card with a blue lanyard somewhere between the Main Gate and the Computer Science Lab corridor.',
    location: 'Main Gate to CS Lab Walkway',
    dateOccurred: daysAgo(2),
    imageUrl: null,
    reporterName: 'Ananya Rao (Demo)',
    reporterEmail: 'ananya.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Set of 3 Brass Keys on Red Keychain',
    category: 'keys',
    description:
      'Picked up a keyring with three brass keys and a small red rubber tag near the Basketball Court bleachers.',
    location: 'Sports Complex Bleachers',
    dateOccurred: daysAgo(3),
    imageUrl: null,
    reporterName: 'Kabir Singh (Demo)',
    reporterEmail: 'kabir.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Operating Systems Textbook (Dinosaur Cover)',
    category: 'books',
    description:
      'Forgot my hardcover Operating Systems Concepts book with sticky notes inside after evening study session.',
    location: 'Central Library Quiet Zone',
    dateOccurred: daysAgo(4),
    imageUrl: null,
    reporterName: 'Priya Nair (Demo)',
    reporterEmail: 'priya.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'White Wireless Earbuds Charging Case',
    category: 'electronics',
    description:
      'Found a white wireless earbuds case with a small scratch on the lid under seat C12 in the Main Auditorium.',
    location: 'Main Auditorium',
    dateOccurred: daysAgo(4),
    imageUrl: null,
    reporterName: 'Devansh Joshi (Demo)',
    reporterEmail: 'devansh.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Matte Black Insulated Water Bottle',
    category: 'other',
    description:
      'Left a 1-liter matte black steel bottle with two mountain stickers near the Seminar Hall podium.',
    location: 'Seminar Hall B',
    dateOccurred: daysAgo(5),
    imageUrl: null,
    reporterName: 'Ishita Gupta (Demo)',
    reporterEmail: 'ishita.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Android Phone in Clear Silicone Case',
    category: 'phone',
    description:
      'Found a dark grey Android phone with a crack on the bottom-right screen protector near the Bus Bay bench. Turned in at security desk.',
    location: 'Campus Bus Bay',
    dateOccurred: daysAgo(5),
    imageUrl: null,
    reporterName: 'Siddharth Patel (Demo)',
    reporterEmail: 'siddharth.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Brown Zippered Pencil Pouch & Calculator',
    category: 'other',
    description:
      'Lost a brown fabric pouch containing a Casio scientific calculator and black gel pens after the Calculus quiz.',
    location: 'Academic Block B - Room 108',
    dateOccurred: daysAgo(6),
    imageUrl: null,
    reporterName: 'Meera Iyer (Demo)',
    reporterEmail: 'meera.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Grey Laptop Sleeve (14-inch)',
    category: 'bag',
    description:
      'Found an empty padded grey 14-inch laptop sleeve left on a table inside the Innovation Lab.',
    location: 'Innovation Lab',
    dateOccurred: daysAgo(7),
    imageUrl: null,
    reporterName: 'Vikram Das (Demo)',
    reporterEmail: 'vikram.demo@campus.example',
    status: 'recovered',
  },
  {
    type: 'lost',
    title: 'Hostel Room Key with Blue Tag',
    category: 'keys',
    description:
      'Misplaced my hostel room key with a blue plastic number tag near the Bicycle Parking shed.',
    location: 'Hostel Block C Parking',
    dateOccurred: daysAgo(8),
    imageUrl: null,
    reporterName: 'Tanvi Kapoor (Demo)',
    reporterEmail: 'tanvi.demo@campus.example',
    status: 'recovered',
  },
  {
    type: 'found',
    title: 'Engineering Mathematics Reference Book',
    category: 'books',
    description:
      'Found a paperback Engineering Mathematics book with name initials on page 3 near the Photocopy Shop.',
    location: 'Student Center Photocopy Shop',
    dateOccurred: daysAgo(9),
    imageUrl: null,
    reporterName: 'Aditya Roy (Demo)',
    reporterEmail: 'aditya.demo@campus.example',
    status: 'recovered',
  },
  {
    type: 'lost',
    title: 'Black Wired Over-Ear Headphones',
    category: 'electronics',
    description:
      'Left my black over-ear headphones on the digital library workstation desk during afternoon lab hours.',
    location: 'Digital Library Lab',
    dateOccurred: daysAgo(10),
    imageUrl: null,
    reporterName: 'Sanya Malhotra (Demo)',
    reporterEmail: 'sanya.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Tan Cardholder with Campus Library Pass',
    category: 'wallet',
    description:
      'Found a tan synthetic cardholder with a library barcode card near the ATM kiosk outside Admin Block.',
    location: 'Admin Block ATM Kiosk',
    dateOccurred: daysAgo(11),
    imageUrl: null,
    reporterName: 'Karan Malhotra (Demo)',
    reporterEmail: 'karan.demo@campus.example',
    status: 'recovered',
  },
];

async function seedDatabase() {
  try {
    await connectDB();

    const shouldReset = process.argv.includes('--reset');
    if (shouldReset) {
      await Claim.deleteMany({});
      await Item.deleteMany({});
      console.log('Cleared existing items and claims.');
    }

    const existingCount = await Item.countDocuments();
    if (existingCount > 0 && !shouldReset) {
      console.log(
        `Database already has ${existingCount} item(s). Run "npm run seed -- --reset" to replace with fresh demo data.`
      );
      await mongoose.disconnect();
      return;
    }

    const insertedItems = await Item.insertMany(DEMO_ITEMS);

    const openFoundItems = insertedItems.filter(
      (item) => item.type === 'found' && item.status === 'open'
    );

    const demoClaims = openFoundItems.slice(0, 3).map((item, idx) => ({
      item: item._id,
      claimantName: `Demo Claimant ${idx + 1}`,
      claimantEmail: `claimant${idx + 1}.demo@campus.example`,
      message:
        'I can describe the exact contents and identifying marks inside this item to verify ownership.',
      status: 'pending',
    }));

    if (demoClaims.length > 0) {
      await Claim.insertMany(demoClaims);
    }

    console.log(
      `Seeded ${insertedItems.length} synthetic items and ${demoClaims.length} sample claims into MongoDB.`
    );
    await mongoose.disconnect();
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seedDatabase();
