export interface SseTokenPayload {
  sub: string; // userId
  allowedTopics: string[];
  iat?: number;
  exp?: number;
}
