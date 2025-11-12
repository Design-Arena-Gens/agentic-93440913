import { PrismaClient, DeviceStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.biometricDevice.count();
  if (existing === 0) {
    await prisma.biometricDevice.createMany({
      data: [
        {
          id: 'seed-device-hq',
          name: 'HQ Turnstile',
          ipAddress: '192.168.1.10',
          port: 4370,
          location: 'Headquarters - Lobby',
          serialNumber: 'ZK-HQ-001',
          model: 'ZKTeco MB560',
          status: DeviceStatus.ONLINE,
          lastHeartbeat: new Date(),
          lastSync: new Date(),
          autoSync: true,
          syncInterval: 5
        },
        {
          id: 'seed-device-factory',
          name: 'Factory Gate',
          ipAddress: '10.1.10.25',
          port: 4370,
          location: 'Manufacturing Plant',
          serialNumber: 'ZK-FAC-002',
          model: 'ZKTeco F18',
          status: DeviceStatus.OFFLINE,
          autoSync: true,
          syncInterval: 7
        }
      ]
    });
  }

  const employeeCount = await prisma.employee.count();
  if (employeeCount === 0) {
    await prisma.employee.createMany({
      data: [
        {
          id: 'seed-emp-1',
          name: 'Amelia Lawson',
          empId: 'EMP-1001',
          email: 'amelia.lawson@example.com',
          profilePhotoUrl: 'https://i.pravatar.cc/150?img=47',
          pin: '1234',
          rfid: 'RFID-567890'
        },
        {
          id: 'seed-emp-2',
          name: 'Rahul Singh',
          empId: 'EMP-1002',
          email: 'rahul.singh@example.com',
          profilePhotoUrl: 'https://i.pravatar.cc/150?img=12',
          pin: '9988',
          rfid: 'RFID-113355'
        }
      ]
    });
  }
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
