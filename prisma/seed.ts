import { PrismaClient, Role, ListingType, BookingStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Clean existing data (optional – to avoid duplicates)
  await prisma.booking.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.user.deleteMany();

  // ---------- USERS ----------
  const passwordHash = await bcrypt.hash('password123', 10);

  const alice = await prisma.user.create({
    data: {
      name: 'Alice Host',
      email: 'alice@example.com',
      username: 'alice_host',
      password: passwordHash,
      role: Role.HOST,
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: 'Bob Guest',
      email: 'bob@example.com',
      username: 'bob_guest',
      password: passwordHash,
      role: Role.GUEST,
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@example.com',
      username: 'admin',
      password: passwordHash,
      role: Role.ADMIN,
    },
  });

  console.log('✅ Users created:', { alice, bob, admin });

  // ---------- LISTINGS (by Alice) ----------
  const beachHouse = await prisma.listing.create({
    data: {
      title: 'Malibu Beach House',
      description: 'Stunning oceanfront house with private beach access',
      location: 'Malibu, CA',
      pricePerNight: 350,
      guests: 6,
      type: ListingType.HOUSE,
      amenities: ['WiFi', 'Pool', 'Hot Tub', 'BBQ'],
      hostId: alice.id,
    },
  });

  const cityApartment = await prisma.listing.create({
    data: {
      title: 'Downtown LA Loft',
      description: 'Modern loft in the heart of downtown',
      location: 'Los Angeles, CA',
      pricePerNight: 180,
      guests: 4,
      type: ListingType.APARTMENT,
      amenities: ['WiFi', 'Gym', 'Rooftop'],
      hostId: alice.id,
    },
  });

  const mountainCabin = await prisma.listing.create({
    data: {
      title: 'Big Bear Cabin',
      description: 'Cozy cabin with fireplace and forest views',
      location: 'Big Bear, CA',
      pricePerNight: 220,
      guests: 5,
      type: ListingType.CABIN,
      amenities: ['Fireplace', 'Hiking Trails', 'Kitchen'],
      hostId: alice.id,
    },
  });

  console.log('✅ Listings created:', { beachHouse, cityApartment, mountainCabin });

  // ---------- BOOKINGS (by Bob) ----------
  const checkIn = new Date('2025-07-10');
  const checkOut = new Date('2025-07-15');
  const days = (checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24);
  const totalPrice = days * beachHouse.pricePerNight;

  const booking1 = await prisma.booking.create({
    data: {
      guestId: bob.id,
      listingId: beachHouse.id,
      checkIn,
      checkOut,
      totalPrice,
      status: BookingStatus.CONFIRMED,
    },
  });

  const booking2 = await prisma.booking.create({
    data: {
      guestId: bob.id,
      listingId: cityApartment.id,
      checkIn: new Date('2025-08-01'),
      checkOut: new Date('2025-08-04'),
      totalPrice: 3 * cityApartment.pricePerNight,
      status: BookingStatus.PENDING,
    },
  });

  console.log('✅ Bookings created:', { booking1, booking2 });

  console.log('\n🎉 Seed completed successfully!');
  console.log('You can now log in with:');
  console.log('  - Host:   alice@example.com / password123');
  console.log('  - Guest:  bob@example.com   / password123');
  console.log('  - Admin:  admin@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });