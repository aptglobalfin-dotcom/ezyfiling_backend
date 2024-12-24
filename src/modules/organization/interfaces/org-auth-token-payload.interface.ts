import { TokenType } from '../enums/token-type.enum';

export interface IOrgAuthTokenPayload {
  sub: string;
  type: TokenType.ORGANIZATION;
}
