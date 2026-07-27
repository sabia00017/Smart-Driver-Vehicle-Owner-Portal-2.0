import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.$transaction([
    prisma.activityLog.deleteMany(),
    prisma.document.deleteMany(),
    prisma.serviceHistory.deleteMany(),
    prisma.appeal.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.violation.deleteMany(),
    prisma.vehicle.deleteMany(),
    prisma.user.deleteMany(),
    prisma.settings.deleteMany(),
  ]);

  // Create settings
  await prisma.settings.createMany({
    data: [
      { key: 'app_name', value: 'DriveBD' },
      { key: 'app_version', value: '1.0.0' },
      { key: 'currency', value: 'BDT' },
    ],
  });

  // Hash password
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // Create admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@drivebd.com',
      password: hashedPassword,
      name: 'System Admin',
      role: 'ADMIN',
      phone: '01700000000',
      nid: '1234567890123',
      emailVerified: new Date(),
    },
  });

  // Create users
  const users = [];
  for (let i = 1; i <= 50; i++) {
    const user = await prisma.user.create({
      data: {
        email: `user${i}@drivebd.com`,
        password: hashedPassword,
        name: `User ${i}`,
        role: i % 3 === 0 ? 'OWNER' : 'DRIVER',
        phone: `017${String(i).padStart(8, '0')}`,
        nid: `${String(i).padStart(13, '0')}`,
        license: `DL-${String(i).padStart(8, '0')}`,
        address: `Address ${i}, Dhaka, Bangladesh`,
        emergencyContact: `018${String(i).padStart(8, '0')}`,
        emailVerified: new Date(),
      },
    });
    users.push(user);
  }

  // Create vehicles
  const vehicleTypes = ['Sedan', 'SUV', 'Hatchback', 'Truck', 'Motorcycle'];
  const manufacturers = ['Toyota', 'Honda', 'BMW', 'Mercedes', 'Hyundai', 'Suzuki'];
  const fuelTypes = ['Petrol', 'Diesel', 'CNG', 'Electric'];

  const vehicles = [];
  for (let i = 1; i <= 150; i++) {
    const ownerId = users[Math.floor(Math.random() * users.length)].id;
    const registrationDate = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000);
    const expiryDate = new Date(registrationDate.getTime() + 365 * 24 * 60 * 60 * 1000);

    const vehicle = await prisma.vehicle.create({
      data: {
        registrationNo: `DHK-${String(i).padStart(6, '0')}`,
        vehicleId: `VH-${String(i).padStart(6, '0')}`,
        type: vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)],
        manufacturer: manufacturers[Math.floor(Math.random() * manufacturers.length)],
        model: `Model ${i}`,
        engineNo: `ENG-${String(i).padStart(8, '0')}`,
        chassisNo: `CHS-${String(i).padStart(8, '0')}`,
        fuelType: fuelTypes[Math.floor(Math.random() * fuelTypes.length)],
        registrationDate,
        registrationExpiry: expiryDate,
        roadTaxExpiry: expiryDate,
        fitnessExpiry: expiryDate,
        insuranceExpiry: expiryDate,
        color: ['Red', 'Blue', 'Black', 'White', 'Silver'][Math.floor(Math.random() * 5)],
        status: Math.random() > 0.1 ? 'active' : 'inactive',
        ownerId,
      },
    });
    vehicles.push(vehicle);
  }

  // Create violations
  const violationTypes = [
    'RED_LIGHT',
    'SPEEDING',
    'WRONG_LANE',
    'ILLEGAL_PARKING',
    'HELMET',
    'SEAT_BELT',
    'WRONG_DIRECTION',
    'SIGNAL',
  ];
  const statuses = ['pending', 'paid', 'appealed', 'dismissed'];

  for (let i = 1; i <= 300; i++) {
    const vehicle = vehicles[Math.floor(Math.random() * vehicles.length)];
    const driver = users[Math.floor(Math.random() * users.length)];
    const fineAmount = Math.floor(Math.random() * 5000) + 500;

    await prisma.violation.create({
      data: {
        violationNo: `VIOL-${String(i).padStart(6, '0')}`,
        vehicleId: vehicle.id,
        driverId: driver.id,
        type: violationTypes[Math.floor(Math.random() * violationTypes.length)] as any,
        date: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
        time: `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        location: `Location ${i}, Dhaka`,
        latitude: 23.8 + Math.random() * 0.1,
        longitude: 90.4 + Math.random() * 0.1,
        description: `Violation description ${i}`,
        fineAmount,
        officerName: `Officer ${Math.floor(Math.random() * 10) + 1}`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
      },
    });
  }

  console.log('✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });