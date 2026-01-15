// user.model.ts
import { Role } from "../../../../../../libs/data/src/enums/role.enum";

export interface User {
  id: string;
  username: string;
  roles: Role[];
  organizationId: string;
}
