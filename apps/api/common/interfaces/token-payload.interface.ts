import type { TokenRole } from '@app/common/enums';

export interface TokenPayload {
  sub: string;
  tokenRole: TokenRole;
  iat?: number;
  exp?: number;
}
