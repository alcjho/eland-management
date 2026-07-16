import { 
  Injectable, 
  CanActivate, 
  ExecutionContext, 
  ForbiddenException, 
  NotFoundException 
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ModuleRef } from '@nestjs/core';
// Ensure the path to your ability.factory is correct
import { AbilityFactory, Action, Subjects } from '../ability.factory';
import { Lodge } from '@eland-property/entities/lodge.entity';
import { LodgeService } from '@eland-property/lodge/lodge.service';

// Correctly use the exported types to fix ts(2552)[cite: 7, 8]
export interface RequiredRule {
  action: Action;
  subject: Subjects; 
}

@Injectable()
export class AbilitiesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private abilityFactory: AbilityFactory,
    private moduleRef: ModuleRef, 
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const rules = this.reflector.get<RequiredRule[]>('abilities', context.getHandler()) || [];
    const request = context.switchToHttp().getRequest();
    const { user, params } = request;

    if (!user) throw new ForbiddenException('User not authenticated');

    const ability = this.abilityFactory.defineAbility(user);

    for (const rule of rules) {
      let subjectToCheck = rule.subject; 

      // 1. Convert "Lodge" to "lodgeId" dynamically
      // Use 'as any' to access .name safely on the class constructor
      const subjectName = (rule.subject as any).name;
      if (subjectName) {
        const paramIdName = `${subjectName.charAt(0).toLowerCase()}${subjectName.slice(1)}Id`;
        const resourceId = params[paramIdName] || params.id;

        // 2. If an ID exists, fetch the real database record
        if (resourceId) {
          subjectToCheck = await this.fetchResourceInstance(rule.subject, resourceId);
        }
      }

      // 3. CASL now checks user.ownerId vs instance.ownerId
      const isAllowed = ability.can(rule.action, subjectToCheck);

      if (!isAllowed) {
        throw new ForbiddenException(
          `You do not have permission to ${rule.action} this ${subjectName || 'resource'}`
        );
      }
    }

    return true;
  }

  private async fetchResourceInstance(subject: any, id: string) {
    try {
      if (subject === Lodge) {
        // Use { strict: false } to find service even if it's in a different module
        const service = this.moduleRef.get(LodgeService, { strict: false });
        const instance = await service.findOne(id);
        if (!instance) throw new NotFoundException('Lodge not found');
        return instance;
      }
      
      // Add other entity fetches (Property, etc.) here
      return subject; 
    } catch (e) {
      return subject; // Fallback to class-level check
    }
  }
}