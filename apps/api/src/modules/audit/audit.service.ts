import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Audit } from '../../entities/audit.entity';
import { User } from '../../entities/user.entity';
import { Organization } from '../../entities/organization.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(Audit)
    private auditRepo: Repository<Audit>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Organization)
    private orgRepo: Repository<Organization>,
  ) {}

  async logAction(user: User, action: string, details?: any) {
    const log = this.auditRepo.create({
      action,
      details,
      user,
    });
    await this.auditRepo.save(log);
  }

  async getAll(): Promise<Audit[]> {
    return this.auditRepo.find({
      relations: ['user'],
      order: { timestamp: 'DESC' },
    });
  }

  async getByOrganization(organizationId: string): Promise<Audit[]> {
    // find the organization & its children
    const organization = await this.orgRepo.findOne({
      where: { id: organizationId },
      relations: ['children'],
    });

    if (!organization) {
      return [];
    }

    // get all org IDs
    const allOrgIds = [organization.id];
    if (organization.children && organization.children.length > 0) {
      // recursively get all child org IDs
      const getChildIds = (org: Organization): string[] => {
        let ids: string[] = [org.id];
        if (org.children && org.children.length > 0) {
          org.children.forEach(child => {
            ids = ids.concat(getChildIds(child));
          });
        }
        return ids;
      };

      organization.children.forEach(child => {
        allOrgIds.push(...getChildIds(child));
      });
    }

    // find all users in the orgs
    const users = await this.userRepo.find({
      where: { organization: { id: In(allOrgIds) } },
      select: ['id'],
    });

    if (users.length === 0) {
      return [];
    }

    // get audit logs
    return this.auditRepo.find({
      where: { user: { id: In(users.map(u => u.id)) } },
      relations: ['user'],
      order: { timestamp: 'DESC' },
    });
  }
}
