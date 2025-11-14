import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';
import { RegisterDto } from './register.dto';
import { OrgRole } from '../common/org-role.enum'; // 👈 NEW

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, plainPassword: string) {

    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials email');

    const match = await bcrypt.compare(plainPassword, user.passwordHash);
    if (!match) throw new UnauthorizedException('Invalid credentials password');

    return user;
  }

  async login(user: User) {
    const memberships = await this.usersService.getUserMemberships(user.id);
    const payload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      memberships: memberships.map((m) => ({
        orgId: m.organization.id,
        role: m.role,
      })),
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
    };
  }

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new BadRequestException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const newUser = await this.usersService.create({
      email: dto.email,
      passwordHash,
      name: dto.name,
    });
    return this.login(newUser);
  }
}
