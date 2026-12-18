import {
  BadRequestException, Body, ConflictException, Controller, Get, Logger, Post, Req, Res,
  UnauthorizedException, UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { argon2id, hash, verify } from 'argon2';
import { createTransport } from 'nodemailer';
import { EntityManager, LessThanOrEqual, MoreThan } from 'typeorm';
import { z } from 'zod';
import { Database } from './db';
import { Reset, Session, User } from './entities';
import { Account, Attempts, cookie, cookieName, digest, parse, profile, secret, secure, SignedIn } from './security';

const email = z.string().trim().max(254).email().toLowerCase();
const password = z.string().min(8).max(128);
const credentials = z.object({ email, password }).strict();
const registration = credentials.extend({ name: z.string().trim().min(1).max(100) });
const resetBody = z.object({ token: z.string().regex(/^[\w-]{43}$/), password }).strict();
const authHash = (value: string) => hash(value, {
  type: argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1,
});
const sessionTtl = 14 * 86400_000;
const cookieOptions = (req: Request) => ({
  httpOnly: true, sameSite: 'lax' as const, secure: secure(req), path: '/api',
});

async function issue(em: EntityManager, user: User, req: Request, res: Response) {
  const token = secret();
  await em.delete(Session, { expires: LessThanOrEqual(Date.now()) });
  if (cookie(req)) await em.delete(Session, { digest: digest(cookie(req)) });
  await em.insert(Session, { digest: digest(token), userId: user.id, expires: Date.now() + sessionTtl });
  res.cookie(cookieName, token, { ...cookieOptions(req), maxAge: sessionTtl });
  return profile(user);
}

@Controller('auth')
export class AuthController {
  constructor(private readonly db: Database, private readonly attempts: Attempts) {}

  @Post('register')
  async register(@Body() body: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const data = parse(registration, body);
    this.attempts.check(req, 'register', data.email);
    const passwordHash = await authHash(data.password);
    return this.db.write(async em => {
      if (await em.findOneBy(User, { email: data.email })) {
        throw new ConflictException('Este e-mail já está em uso.');
      }
      const user = { id: randomUUID(), name: data.name, email: data.email, passwordHash };
      await em.insert(User, user);
      return issue(em, user, req, res);
    });
  }

  @Post('login')
  async login(@Body() body: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const data = parse(credentials, body);
    this.attempts.check(req, 'login', data.email);
    const user = await this.db.read(em => em.findOneBy(User, { email: data.email }));
    if (!user) await authHash(data.password);
    if (!user || !await verify(user.passwordHash, data.password)) {
      throw new UnauthorizedException('E-mail ou senha incorretos.');
    }
    return this.db.write(async em => {
      if (!await em.findOneBy(User, { id: user.id, passwordHash: user.passwordHash })) {
        throw new UnauthorizedException('Senha alterada. Entre novamente.');
      }
      return issue(em, user, req, res);
    });
  }

  @Get('me')
  @UseGuards(SignedIn)
  me(@Account() user: ReturnType<typeof profile>) {
    return user;
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.db.write(em => em.delete(Session, { digest: digest(cookie(req)) }));
    res.clearCookie(cookieName, cookieOptions(req));
    return { ok: true };
  }

  @Post('forgot')
  forgot(@Body() body: unknown, @Req() req: Request) {
    const data = parse(z.object({ email }).strict(), body);
    this.attempts.check(req, 'forgot', data.email, 4);
    // Mesma resposta e tempo de espera independentemente da existência da conta.
    void this.sendRecovery(data.email).catch(() => Logger.warn('Falha ao enviar a recuperação por e-mail.'));
    return { ok: true };
  }

  private async sendRecovery(address: string) {
    const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_PORT, SMTP_FROM, SMTP_SECURE, PUBLIC_URL } = process.env;
    if (!SMTP_HOST || !SMTP_FROM || !PUBLIC_URL) return;
    const url = new URL(PUBLIC_URL);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname))) {
      return;
    }
    const token = secret();
    const issued = await this.db.write(async em => {
      const user = await em.findOneBy(User, { email: address });
      if (!user) return false;
      await em.delete(Reset, { expires: LessThanOrEqual(Date.now()) });
      await em.delete(Reset, { userId: user.id });
      await em.insert(Reset, { digest: digest(token), userId: user.id, expires: Date.now() + 30 * 60_000 });
      return true;
    });
    if (!issued) return;
    const port = Number(SMTP_PORT || 587);
    const mailer = createTransport({
      host: SMTP_HOST, port, secure: SMTP_SECURE ? SMTP_SECURE === 'true' : port === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
      requireTLS: !!SMTP_USER && port !== 465, connectionTimeout: 10_000, socketTimeout: 15_000,
    });
    await mailer.sendMail({
      from: SMTP_FROM, to: address, subject: 'A Convergência RPG · Recuperar senha',
      text: 'Abra o link em até 30 minutos para definir sua nova senha.\n\n' +
        url.origin + '/#reset=' + encodeURIComponent(token) +
        '\n\nSe você não pediu a troca, ignore esta mensagem.',
    });
  }

  @Post('reset')
  async reset(@Body() body: unknown, @Req() req: Request) {
    const data = parse(resetBody, body);
    this.attempts.check(req, 'reset', data.token);
    const passwordHash = await authHash(data.password);
    return this.db.write(async em => {
      const reset = await em.findOneBy(Reset, { digest: digest(data.token), expires: MoreThan(Date.now()) });
      if (!reset) throw new BadRequestException('Link inválido ou expirado.');
      await em.update(User, { id: reset.userId }, { passwordHash });
      await em.delete(Session, { userId: reset.userId });
      await em.delete(Reset, { userId: reset.userId });
      return { ok: true };
    });
  }
}
