import { TokenType } from '../enums/token.enum';

export interface IAuthTokenPayload {
  sub: string;
  email?: string;
  tokenType: TokenType;
}
