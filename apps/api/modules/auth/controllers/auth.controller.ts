import { Response } from 'express';

import { ApiResponseDto, ResponseBuilder, TokenPayload, UserSession, getConfig } from '@app/common';
import { Body, Controller, Get, Post, Request, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation } from '@nestjs/swagger';

import { LoginRequestDto } from '../dtos/login-request.dto';
import { LoginResponseDto } from '../dtos/login-response.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { RegisterRequestDto } from '../dtos/register-request.dto';
import { JwtAuthGuard } from '../guards';
import { AuthService } from '../services/auth.service';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(AuthGuard('local'))
  @Post('login')
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticate user and return access/refresh tokens',
  })
  @ApiBody({ type: LoginRequestDto })
  @ApiOkResponse({ type: ApiResponseDto(LoginResponseDto) })
  async login(@Request() req) {
    const { user } = req;
    const loginResponse = await this.authService.login(user);
    return ResponseBuilder.createResponse({ data: loginResponse });
  }

  @Post('register')
  @ApiOperation({
    summary: 'User registration',
    description: 'Register new user and return access/refresh tokens',
  })
  @ApiBody({ type: RegisterRequestDto })
  @ApiOkResponse({ type: ApiResponseDto(LoginResponseDto) })
  async register(@Body() registerDto: RegisterRequestDto) {
    const loginResponse = await this.authService.register(registerDto);

    return ResponseBuilder.createResponse({ data: loginResponse });
  }

  @Post('refresh')
  @ApiOperation({
    summary: 'Refresh token',
    description: 'Generate new access token using refresh token',
  })
  @ApiBody({ type: RefreshTokenDto })
  async refresh(@Body() refreshDto: RefreshTokenDto) {
    await this.authService.refresh(refreshDto);
    return ResponseBuilder.createResponse({ data: null });
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout user', description: 'Invalidate refresh token and logout user' })
  async logout(@UserSession() user: TokenPayload) {
    await this.authService.logout(user.sub);
    return ResponseBuilder.createResponse({ message: 'Logged out successfully', data: null });
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({
    summary: 'Google OAuth login',
    description: 'Initiate Google OAuth authentication flow',
  })
  async googleAuth() {
    // Guard redirects to Google
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({
    summary: 'Google OAuth callback',
    description: 'Handle Google OAuth callback and return tokens',
  })
  async googleAuthCallback(@Request() req, @Res() res: Response) {
    const { user } = req;
    const loginResponse = await this.authService.validateGoogleUser(user);

    // Redirect to frontend with tokens as query parameters
    const frontendUrl = getConfig<string>('frontendUrl');
    const redirectUrl = `${frontendUrl}/auth/google/callback?access_token=${loginResponse.access_token}&refresh_token=${loginResponse.refresh_token}`;

    return res.redirect(redirectUrl);
  }
}
