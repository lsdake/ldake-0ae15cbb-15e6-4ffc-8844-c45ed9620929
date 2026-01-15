import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

import { User } from './entities/user.entity';
import { RoleEntity } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { Organization } from './entities/organization.entity';
import { Task } from './entities/task.entity';
import { Audit } from './entities/audit.entity';
import { join } from 'path';

// load .env vars
dotenv.config();

const databasePath = (process.env.DB_PATH || './db.sqlite');

const AppDataSource = new DataSource({
  type: 'sqlite',
  database: databasePath,
  entities: [User, RoleEntity, Permission, Organization, Task, Audit],
  synchronize: true,
});

// function to seed the database
async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Database connected');

    const permissionRepo = AppDataSource.getRepository(Permission);
    const roleRepo = AppDataSource.getRepository(RoleEntity);
    const orgRepo = AppDataSource.getRepository(Organization);
    const userRepo = AppDataSource.getRepository(User);

    // setup permissions
    const permissionNames = [
      'task:create',
      'task:view',
      'task:edit',
      'task:delete',
      'audit:read',
    ];

    const permissions: Permission[] = [];
    for (const name of permissionNames) {
      let perm = await permissionRepo.findOne({ where: { name } });
      if (!perm) {
        perm = permissionRepo.create({ name });
        await permissionRepo.save(perm);
      }
      permissions.push(perm);
    }
    console.log('Permissions seeded');

    // setup roles
    const rolesData = [
      { name: 'Owner', permissions },
      { name: 'Admin', permissions: permissions.filter(p => p.name !== 'audit:read') },
      { name: 'Viewer', permissions: permissions.filter(p => p.name === 'task:view') },
    ];

    const roles: RoleEntity[] = [];
    for (const r of rolesData) {
      let role = await roleRepo.findOne({ where: { name: r.name }, relations: ['permissions'] });
      if (!role) {
        role = roleRepo.create({ name: r.name, permissions: r.permissions });
        await roleRepo.save(role);
      } else {
        // Ensure permissions are up-to-date
        role.permissions = r.permissions;
        await roleRepo.save(role);
      }
      roles.push(role);
    }
    console.log('Roles seeded');

    // setup organizations
    let orgOne = await orgRepo.findOne({ where: { name: 'Org 1' } });
    if (!orgOne) {
      orgOne = orgRepo.create({ name: 'Org 1' });
      await orgRepo.save(orgOne);
    }

    let departmentOne = await orgRepo.findOne({ where: { name: 'Department 1' } });
    if (!departmentOne) {
      departmentOne = orgRepo.create({ name: 'Department 1', parent: orgOne });
      await orgRepo.save(departmentOne);
    }

    let departmentTwo = await orgRepo.findOne({ where: { name: 'Department 2' } });
    if (!departmentTwo) {
      departmentTwo = orgRepo.create({ name: 'Department 2', parent: orgOne });
      await orgRepo.save(departmentTwo);
    }

    let orgTwo = await orgRepo.findOne({ where: { name: 'Org 2' } });
    if (!orgTwo) {
      orgTwo = orgRepo.create({ name: 'Org 2' });
      await orgRepo.save(orgTwo);
    }

    
    console.log('Organizations seeded');


    // CREATE USERS

    // create owner user for org 1
    let username = 'owner1';
    let password = 'password1';

    const ownerRole = await roleRepo.findOne({ where: { name: 'Owner' } });
    if (!ownerRole) throw new Error('Owner role not found');

    let owner = await userRepo.findOne({
      where: { username },
      relations: ['roles', 'organization'],
    });

    let hashedPassword = await bcrypt.hash(password, 10);

    if (!owner) {
      owner = userRepo.create({
        username,
        password: hashedPassword,
        roles: [ownerRole],
        organization: orgOne,
      });
      owner = await userRepo.save(owner);
      console.log('Owner user created:', owner);
    } else {
      owner.password = hashedPassword;
      owner.roles = [ownerRole];
      owner.organization = orgOne;
      owner = await userRepo.save(owner);
      console.log('Owner user updated:', owner);
    }

    // admin for organization 1
    username = 'admin1';
    password = 'password1';

    const adminRole = await roleRepo.findOne({ where: { name: 'Admin' } });
    if (!adminRole) throw new Error('Admin role not found');
    
    let admin = await userRepo.findOne({
      where: { username },
      relations: ['roles', 'organization'],
    });

    hashedPassword = await bcrypt.hash(password, 10);

    if (!admin) {
      admin = userRepo.create({
        username,
        password: hashedPassword,
        roles: [ownerRole],
        organization: orgOne,
      });
      admin = await userRepo.save(admin);
      console.log('Admin 1 user created:', admin);
    } else {
      admin.password = hashedPassword;
      admin.roles = [adminRole];
      admin.organization = orgOne;
      admin = await userRepo.save(admin);
      console.log('Admin 1 user updated:', admin);
    }

    // viewer for organization 1
    username = 'viewer1';
    password = 'password1';

    const viewerRole = await roleRepo.findOne({ where: { name: 'Viewer' } });
    if (!viewerRole) throw new Error('Viewer role not found');
    
    let viewer = await userRepo.findOne({
      where: { username },
      relations: ['roles', 'organization'],
    });

    hashedPassword = await bcrypt.hash(password, 10);

    if (!viewer) {
      viewer = userRepo.create({
        username,
        password: hashedPassword,
        roles: [viewerRole],
        organization: orgOne,
      });
      viewer = await userRepo.save(viewer);
      console.log('Viewer 1 user created:', viewer);
    } else {
      viewer.password = hashedPassword;
      viewer.roles = [viewerRole];
      viewer.organization = orgOne;
      viewer = await userRepo.save(viewer);
      console.log('Viewer 1 user updated:', viewer);
    }
    
    // owner for organization 2
    username = 'owner2';
    password = 'password2';
    
    owner = await userRepo.findOne({
      where: { username },
      relations: ['roles', 'organization'],
    });

    hashedPassword = await bcrypt.hash(password, 10);

    if (!owner) {
      owner = userRepo.create({
        username,
        password: hashedPassword,
        roles: [ownerRole],
        organization: orgTwo,
      });
      owner = await userRepo.save(owner);
      console.log('Owner 2 user created:', owner);
    } else {
      owner.password = hashedPassword;
      owner.roles = [ownerRole];
      owner.organization = orgTwo;
      owner = await userRepo.save(owner);
      console.log('Owner 2 user updated:', owner);
    }

    








    // --- 5. Verify DB contents ---
    const users = await userRepo.find({ relations: ['roles', 'organization'] });
    console.log('All users in DB:');
    users.forEach(u => {
      console.log(`- ${u.username} | Roles: ${u.roles.map(r => r.name).join(', ')} | Org: ${u.organization?.name}`);
    });

    console.log('Seeding complete');
    await AppDataSource.destroy();
  } catch (err) {
    console.error('Seeding failed:', err);
  }
}

// seed the database
seed();