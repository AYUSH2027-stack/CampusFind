import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Claim from '../models/Claim.js';
import Item from '../models/Item.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function daysAgo(days, hoursOffset = 0) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(Math.max(0, 12 - hoursOffset), 15, 0, 0);
  return date;
}

const DEMO_ITEMS = [
  {
    type: 'lost',
    title: 'Boat Wireless Headphones',
    category: 'electronics',
    description:
      'Matte black over-ear Boat Rockerz headphones left on the study table near the window in the Central Library 2nd Floor.',
    location: 'Library, 2nd Floor',
    dateOccurred: daysAgo(0, 2),
    imageUrl: null,
    reporterName: 'Aarav Mehta (Demo)',
    reporterEmail: 'aarav.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Student ID Card with Blue Lanyard',
    category: 'id-card',
    description:
      'Found a college Student ID card with a blue strap near the Main Canteen billing counter. Submitted to the lost-and-found desk.',
    location: 'Canteen Area',
    dateOccurred: daysAgo(1),
    imageUrl: null,
    reporterName: 'Rohan Kulkarni (Demo)',
    reporterEmail: 'rohan.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Black Leather Wallet',
    category: 'wallet',
    description:
      'Slim black bi-fold leather wallet misplaced near Computer Lab row 3. Contains metro transit card and a library slip.',
    location: 'Computer Lab',
    dateOccurred: daysAgo(1),
    imageUrl: null,
    reporterName: 'Neha Verma (Demo)',
    reporterEmail: 'neha.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Milton Black Insulated Water Bottle',
    category: 'other',
    description:
      'Found a 1L matte black Milton steel water bottle near the Sports Ground pavilion benches after evening practice.',
    location: 'Sports Ground',
    dateOccurred: daysAgo(2),
    imageUrl: null,
    reporterName: 'Kabir Singh (Demo)',
    reporterEmail: 'kabir.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Black Frame Spectacles in Hard Case',
    category: 'other',
    description:
      'Misplaced thin black-rimmed eyeglasses inside a grey hard case after the morning lecture in Main Building Room 104.',
    location: 'Main Building',
    dateOccurred: daysAgo(2),
    imageUrl: null,
    reporterName: 'Ananya Rao (Demo)',
    reporterEmail: 'ananya.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Blue Canvas Backpack',
    category: 'bag',
    description:
      'Found an unattended navy blue backpack near the Auditorium back exit door. Contains two spiral notebooks and a pen pouch.',
    location: 'Auditorium',
    dateOccurred: daysAgo(3),
    imageUrl: null,
    reporterName: 'Devansh Joshi (Demo)',
    reporterEmail: 'devansh.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Silver MacBook USB-C Multi-Port Hub',
    category: 'electronics',
    description:
      'Left a compact grey aluminum USB-C hub and 65W charger plugged into the wall socket in Academic Block A Room 204.',
    location: 'Academic Block A - Room 204',
    dateOccurred: daysAgo(3),
    imageUrl: null,
    reporterName: 'Ishita Gupta (Demo)',
    reporterEmail: 'ishita.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Set of 3 Brass Keys on Red Keychain',
    category: 'keys',
    description:
      'Found three brass keys attached to a red rubber tag near the Sports Complex locker corridor.',
    location: 'Sports Complex',
    dateOccurred: daysAgo(4),
    imageUrl: null,
    reporterName: 'Siddharth Patel (Demo)',
    reporterEmail: 'siddharth.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Operating Systems Textbook',
    category: 'books',
    description:
      'Forgot my hardcover Operating Systems Concepts book with yellow sticky bookmarks in the Central Library quiet zone.',
    location: 'Central Library Quiet Zone',
    dateOccurred: daysAgo(4),
    imageUrl: null,
    reporterName: 'Priya Nair (Demo)',
    reporterEmail: 'priya.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Android Phone in Clear Silicone Case',
    category: 'phone',
    description:
      'Found a dark grey Android smartphone with a slight crack on the corner of the screen protector near the Campus Bus Bay.',
    location: 'Campus Bus Bay',
    dateOccurred: daysAgo(5),
    imageUrl: null,
    reporterName: 'Vikram Das (Demo)',
    reporterEmail: 'vikram.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'White Wireless Earbuds Charging Case',
    category: 'electronics',
    description:
      'Picked up a white TWS earbuds charging case with a tiny scratch on the lid under seat C12 in the Main Auditorium.',
    location: 'Main Auditorium',
    dateOccurred: daysAgo(5),
    imageUrl: null,
    reporterName: 'Meera Iyer (Demo)',
    reporterEmail: 'meera.demo@campus.example',
    status: 'open',
  },
  {
    type: 'lost',
    title: 'Brown Zippered Pouch & Casio Calculator',
    category: 'other',
    description:
      'Lost a brown fabric pencil pouch containing a Casio scientific calculator and blue pens after the Calculus quiz.',
    location: 'Academic Block B - Room 108',
    dateOccurred: daysAgo(6),
    imageUrl: null,
    reporterName: 'Sanya Malhotra (Demo)',
    reporterEmail: 'sanya.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Tan Cardholder with Library Pass',
    category: 'wallet',
    description:
      'Found a tan cardholder with a campus library barcode pass near the Admin Block ATM kiosk.',
    location: 'Admin Block ATM Kiosk',
    dateOccurred: daysAgo(7),
    imageUrl: null,
    reporterName: 'Karan Malhotra (Demo)',
    reporterEmail: 'karan.demo@campus.example',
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
    title: 'Grey Padded 14-inch Laptop Sleeve',
    category: 'bag',
    description:
      'Found an empty padded grey laptop sleeve left on a workbench inside the Innovation Lab.',
    location: 'Innovation Lab',
    dateOccurred: daysAgo(9),
    imageUrl: null,
    reporterName: 'Aditya Roy (Demo)',
    reporterEmail: 'aditya.demo@campus.example',
    status: 'recovered',
  },
  {
    type: 'found',
    title: 'Engineering Mathematics Reference Book',
    category: 'books',
    description:
      'Found a paperback Engineering Mathematics textbook with handwritten formula notes near the Photocopy Shop.',
    location: 'Student Center Photocopy Shop',
    dateOccurred: daysAgo(10),
    imageUrl: null,
    reporterName: 'Riya Deshmukh (Demo)',
    reporterEmail: 'riya.demo@campus.example',
    status: 'recovered',
  },
  {
    type: 'lost',
    title: 'iPhone USB-C Braided Cable & Adapter',
    category: 'electronics',
    description:
      'Left a 20W white adapter and braided USB-C cable plugged in at the Seminar Hall B back row.',
    location: 'Seminar Hall B',
    dateOccurred: daysAgo(11),
    imageUrl: null,
    reporterName: 'Omkar Patil (Demo)',
    reporterEmail: 'omkar.demo@campus.example',
    status: 'open',
  },
  {
    type: 'found',
    title: 'Silver Keyring with Bike Key',
    category: 'keys',
    description:
      'Found a silver keyring with a two-wheeler key and small compass charm near the Main Gate security booth.',
    location: 'Main Gate',
    dateOccurred: daysAgo(12),
    imageUrl: null,
    reporterName: 'Sneha Joshi (Demo)',
    reporterEmail: 'sneha.demo@campus.example',
    status: 'open',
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
    const recoveredItems = insertedItems.filter(
      (item) => item.status === 'recovered'
    );

    const demoClaims = [
      ...(openFoundItems[0]
        ? [
            {
              item: openFoundItems[0]._id,
              claimantName: 'Harshada Pawar (Demo)',
              claimantEmail: 'harshada.demo@campus.example',
              message:
                'This ID card belongs to me. My enrollment number ends in 042 and there is a small sticker on the back.',
              status: 'pending',
            },
          ]
        : []),
      ...(openFoundItems[1]
        ? [
            {
              item: openFoundItems[1]._id,
              claimantName: 'Pranav Sawant (Demo)',
              claimantEmail: 'pranav.demo@campus.example',
              message:
                'My Milton bottle has a small dent near the bottom rim and my initials written under the cap.',
              status: 'pending',
            },
          ]
        : []),
      ...(openFoundItems[2]
        ? [
            {
              item: openFoundItems[2]._id,
              claimantName: 'Nidhi Shah (Demo)',
              claimantEmail: 'nidhi.demo@campus.example',
              message:
                'The blue backpack has a red spiral notebook for DBMS and a silver pen inside the front pocket.',
              status: 'reviewed',
            },
          ]
        : []),
      ...(openFoundItems[3]
        ? [
            {
              item: openFoundItems[3]._id,
              claimantName: 'Yashwant Rao (Demo)',
              claimantEmail: 'yashwant.demo@campus.example',
              message:
                'One of the three brass keys opens a Godrej padlock and the red tag has room number 304 written on it.',
              status: 'pending',
            },
          ]
        : []),
      ...(recoveredItems[0]
        ? [
            {
              item: recoveredItems[0]._id,
              claimantName: 'Pooja Nair (Demo)',
              claimantEmail: 'pooja.demo@campus.example',
              message:
                'Verified my library barcode card inside the tan cardholder and collected it from the desk.',
              status: 'resolved',
            },
          ]
        : []),
      ...(recoveredItems[1]
        ? [
            {
              item: recoveredItems[1]._id,
              claimantName: 'Tanvi Kapoor (Demo)',
              claimantEmail: 'tanvi.demo@campus.example',
              message:
                'Confirmed the hostel key tag number C-214 and collected the key.',
              status: 'resolved',
            },
          ]
        : []),
    ];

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
