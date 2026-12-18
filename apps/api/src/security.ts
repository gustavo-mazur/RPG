import {
  BadRequestException, CanActivate, ExecutionContext, HttpException,
  Injectable, UnauthorizedException, createParamDecorator,
} from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';
import type { Request, Response, NextFunction } from 'express';
import { MoreThan } from 'typeorm';
import { z } from 'zod';
import { Database } from './db';
import { Session, User } from './entities';

export function parse<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    const key = parsed.error.issues[0]?.path.join('.');
    throw new BadRequestException(key ? 'Valor inválido em ' + key + '.' : 'Dados inválidos.');
  }
  return parsed.data;
}

export const secret = () => randomBytes(32).toString('base64url');
export const digest = (s: string) => createHash('sha256').update(s).digest('hex');
export const cookieName = 'rpg_sid';
// O PUBLIC_URL só vale quando a página não foi aberta por loopback: no PC do dono, em http://127.0.0.1,
// o cookie Secure seria recusado por alguns navegadores.
export const secure = (req: Request) =>
  req.secure || req.get('x-forwarded-proto') === 'https' ||
  (process.env.PUBLIC_URL?.startsWith('https://') === true &&
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.get('x-forwarded-host') || req.get('host') || ''));
export function cookie(req: Request) {
  return req.headers.cookie?.match(/(?:^|;\s*)rpg_sid=([\w-]{43})(?:;|$)/)?.[1] || '';
}
export const profile = ({ id, email, name }: User) => ({ id, email, name });

const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

// Endereço do cliente. O proxy do Next.js (rede interna do Compose) é o único que chega aqui e
// repassa o IP real em x-client-ip; sem ele, todos os usuários pareceriam o mesmo.
export function clientAddress(req: Request) {
  const forwarded = req.get('x-client-ip')?.trim();
  return forwarded && isIP(forwarded) ? forwarded : req.ip || 'desconhecido';
}

// Origem aceita: a do PUBLIC_URL e, para uso local com o túnel ativo, a do próprio endereço
// de loopback pelo qual a página foi aberta. Outras origens continuam bloqueadas.
export function allowedOrigin(req: Request, origin: string) {
  const host = req.get('x-forwarded-host') || req.get('host') || '';
  const configured = process.env.PUBLIC_URL?.replace(/\/$/, '');
  if (configured && origin === configured) return true;
  if (loopback.test(host)) {
    try {
      const parsed = new URL(origin);
      return ['http:', 'https:'].includes(parsed.protocol) && parsed.host === host;
    } catch {
      return false;
    }
  }
  return !configured && origin === (secure(req) ? 'https://' : 'http://') + host;
}

export function protect(req: Request, res: Response, next: NextFunction) {
  res.set('Cache-Control', 'private, no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  if (!['GET', 'HEAD'].includes(req.method)) {
    const origin = req.get('origin');
    if (req.get('x-rpg') !== '1' || req.get('sec-fetch-site') === 'cross-site' ||
        (origin && !allowedOrigin(req, origin))) {
      return res.status(403).json({ message: 'Origem da solicitação inválida.' });
    }
  }
  next();
}

type Authenticated = Request & { account: ReturnType<typeof profile> };

@Injectable()
export class SignedIn implements CanActivate {
  constructor(private readonly db: Database) {}

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Authenticated>();
    const token = cookie(req);
    if (!token) throw new UnauthorizedException('Entre para continuar.');
    const user = await this.db.read(async em => {
      const session = await em.findOneBy(Session, { digest: digest(token), expires: MoreThan(Date.now()) });
      return session && em.findOneBy(User, { id: session.userId });
    });
    if (!user) throw new UnauthorizedException('Sessão expirada. Entre novamente.');
    req.account = profile(user);
    return true;
  }
}

export const Account = createParamDecorator((_data: unknown, ctx: ExecutionContext) =>
  ctx.switchToHttp().getRequest<Authenticated>().account,
);

// Janela fixa em memória para a instância única do playtest.
@Injectable()
export class Attempts {
  private keys = new Map<string, { count: number; until: number }>();

  check(req: Request, action: string, key: string, limit = 10) {
    const now = Date.now();
    for (const [id, entry] of this.keys) if (entry.until <= now) this.keys.delete(id);
    for (const [id, max] of [
      ['ip:' + clientAddress(req), 150],
      [action + ':' + digest(key), limit],
    ] as const) {
      const entry = this.keys.get(id) || { count: 0, until: now + 10 * 60_000 };
      if (++entry.count > max || this.keys.size >= 10_000) {
        throw new HttpException('Muitas tentativas. Aguarde alguns minutos.', 429);
      }
      this.keys.set(id, entry);
    }
  }
}
