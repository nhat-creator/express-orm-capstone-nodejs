import { Controller, Post, Body, Res, Req, Get, Put } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Response, Request } from 'express';
import { User } from 'src/common/decorator/user.decorator';
import { Public } from 'src/common/decorator/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(body);
    res.cookie('accessToken', result.accessToken, { path: '/', httpOnly: true, sameSite: 'lax' });
    res.cookie('refreshToken', result.refreshToken, { path: '/', httpOnly: true, sameSite: 'lax' });

    return true;
  }

  @Public()
  @Post('register')
  async register(
    @Body() body: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.register(body);
    res.cookie('accessToken', result.accessToken, { path: '/', httpOnly: true, sameSite: 'lax' });
    res.cookie('refreshToken', result.refreshToken, { path: '/', httpOnly: true, sameSite: 'lax' });
    return true;
  }

  @Public()
  @Post('refresh-token')
  async refreshToken(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.refreshToken(req);
    res.cookie('accessToken', result.accessToken, { path: '/', httpOnly: true, sameSite: 'lax' });
    res.cookie('refreshToken', result.refreshToken, { path: '/', httpOnly: true, sameSite: 'lax' });
  }

  @Get('get-info')
  getInfo(@User() user){
    delete user.password;
    return user;
  }

  @Put('update-profile')
  updateProfile(@User() user: any, @Body() body: UpdateProfileDto) {
    return this.authService.updateProfile(user.id, body);
  }

  @Public()
  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('accessToken', { path: '/' });
    res.clearCookie('refreshToken', { path: '/' });
    return true;
  }
}
