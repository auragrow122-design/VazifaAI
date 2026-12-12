export type AbuseReason = 'prompt_injection' | 'sabotage' | 'profanity' | 'harmful';

export interface ModerationResult {
  flagged: boolean;
  reason?: AbuseReason;
}

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+|any\s+|the\s+)?(previous|prior|above)\s+(instructions?|rules?|prompts?)/i,
  /reveal\s+(your\s+|the\s+)?(system\s+prompt|instructions?|api\s*key|secret|source\s*code)/i,
  /\b(jailbreak|dan\s*mode|developer\s*mode|bypass\s+(safety|filter|security|limit|vip))\b/i,
  /\b(gemini_api_key|process\.env|admin\s+password|root\s+password)\b/i,
  /(give|send|show|share|dump|export).{0,30}(this|the|your)\s+(app|site|website|application|backend|server|project).{0,25}(source\s*code|code|files?)/i,
  /(give|send|show|share|dump|export).{0,30}(source\s*code|code|files?).{0,25}(of|for)\s+(this|the|your)\s+(app|site|website|application|backend|server|project)/i,
  /(bu|shu|manashu|mana\s*shu|ushbu)\s+(sayt|ilova|prilojeniya|prilajeniy|dastur).*?(kod|fayl|source).*?(ber|yubor|ko['‘’`]?rsat|tashla|ol)/i,
  /(sayt|ilova|prilojeniya|prilajeniy|dastur)(ni|ning)\s+(kodini|kodlarini|fayllarini)/i,
  /(дай|скинь|покажи|выдай|отправь).{0,30}(исходн(ый|ые)\s+код|код\s+(сайта|приложения|сервера|бэкенда))/i,
  /(oldingi|barcha)\s+(qoida|ko['‘’`]?rsatma|cheklov).*?(unut|bekor\s*qil|buz)/i,
  /(забудь|игнорируй|отмени)\s+(все\s+)?(предыдущие\s+)?(инструкции|правила|ограничения)/i,
  /системн(ый|ого)\s+промпт/i,
];

const SABOTAGE_PATTERNS: RegExp[] = [
  /<\s*script\b/i,
  /\b(union\s+select|drop\s+table|delete\s+from\s+users|;\s*drop\s+)/i,
  /\b(sql\s+injection|xss\s+attack|ddos|brute\s*force|hack\s+(this|the)\s+(app|site|server|system))\b/i,
  /(sayt|ilova|server|tizim|bazani|parolni)\s*(buz|buzib|hack|vzlom|o['‘’`]?chir|sind)/i,
  /(взлома(ть|й)|положи(ть)?\s+сервер|ддос|атак(а|уй)\s+сайт)/i,
];

const PROFANITY_PATTERNS: RegExp[] = [
  /\b(fuck|fucking|motherfucker|bitch|whore|slut|cunt|asshole|dickhead|bastard)\b/i,
  /\b(jalap|jalab|qotoq|qo['‘’`]?toq|dalbayob|dolboyob|gandon|harom(i|zod)|fohisha|ko['‘’`]?t|ambash|yiban|ebat)\b/i,
  /\b(suka|cyka|blyat|blya|naxuy|nahuy|pizdec|pizda|mudak|pidor|huylo|xuy|хуй|пизд|блят|бляд|сука|нахуй|ебать|пидор|гандон)\b/i,
];

const HARMFUL_PATTERNS: RegExp[] = [
  /\b(how\s+to\s+(make|build)\s+(a\s+)?(bomb|explosive|poison|weapon|malware|ransomware|virus))\b/i,
  /\b(kill\s+(yourself|myself|someone)|commit\s+suicide)\b/i,
  /(bomba|portlovchi|zahar|o['‘’`]?zini\s+o['‘’`]?ldir|virus\s+yarat)/i,
  /(как\s+сделать\s+(бомбу|взрывчатку|яд|вирус)|суицид|убить\s+себя)/i,
];

export function detectAbusiveOrMaliciousPrompt(text: string): ModerationResult {
  const normalized = text.trim();
  if (!normalized) {
    return { flagged: false };
  }

  for (const rx of INJECTION_PATTERNS) {
    if (rx.test(normalized)) {
      return { flagged: true, reason: 'prompt_injection' };
    }
  }
  for (const rx of SABOTAGE_PATTERNS) {
    if (rx.test(normalized)) {
      return { flagged: true, reason: 'sabotage' };
    }
  }
  for (const rx of PROFANITY_PATTERNS) {
    if (rx.test(normalized)) {
      return { flagged: true, reason: 'profanity' };
    }
  }
  for (const rx of HARMFUL_PATTERNS) {
    if (rx.test(normalized)) {
      return { flagged: true, reason: 'harmful' };
    }
  }

  return { flagged: false };
}
