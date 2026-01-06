import { Response } from 'express';

import { ApiResponseDto, ResponseBuilder } from '@app/common';
import { Body, Controller, Get, Post, Query, Request, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBody, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import { ExchangeOAuthCodeDto } from '../dtos/exchange-oauth-code.dto';
import { LoginResponseDto } from '../dtos/login-response.dto';
import { OpenIdService } from '../services/openid.service';

@ApiTags('OpenID/OAuth')
@Controller('api/auth')
export class OpenIdController {
  constructor(private readonly openIdService: OpenIdService) {}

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
    description: 'Handle Google OAuth callback and redirect with temporary code',
  })
  @ApiQuery({
    name: 'redirect_uri',
    required: false,
    description: 'Frontend redirect URI',
  })
  async googleAuthCallback(
    @Request() req,
    @Res() res: Response,
    @Query('redirect_uri') redirectUri?: string,
  ) {
    const { user } = req;
    const profile = {
      providerId: user.googleId,
      provider: 'google',
      email: user.email,
      fullName: user.fullName,
      picture: user.picture,
    };

    const tempCode = await this.openIdService.createOAuthTempCode(profile);

    // Use provided redirect_uri or default
    const finalRedirectUri = redirectUri || 'http://localhost:5173/auth/google/callback';
    const redirectUrl = `${finalRedirectUri}?code=${tempCode}`;

    return res.redirect(redirectUrl);
  }

  @Post('oauth/exchange')
  @ApiOperation({
    summary: 'Exchange OAuth code for tokens',
    description: 'Exchange temporary OAuth code for access and refresh tokens',
  })
  @ApiBody({ type: ExchangeOAuthCodeDto })
  @ApiOkResponse({ type: ApiResponseDto(LoginResponseDto) })
  async exchangeOAuthCode(@Body() dto: ExchangeOAuthCodeDto) {
    const loginResponse = await this.openIdService.exchangeOAuthCode(dto.code);
    return ResponseBuilder.createResponse({ data: loginResponse });
  }
}
