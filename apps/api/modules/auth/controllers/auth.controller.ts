import { ApiResponseDto, ResponseBuilder, TokenPayload, UserSession } from '@app/common';
import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation } from '@nestjs/swagger';

import { ForgotPasswordDto } from '../dtos/forgot-password.dto';
import { LoginRequestDto } from '../dtos/login-request.dto';
import { LoginResponseDto } from '../dtos/login-response.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { RegisterRequestDto } from '../dtos/register-request.dto';
import { ResendVerificationDto } from '../dtos/resend-verification.dto';
import { VerifyEmailDto } from '../dtos/verify-email.dto';
import { VerifyPasswordResetOtpDto } from '../dtos/verify-password-reset-otp.dto';
import { JwtAuthGuard } from '../guards';
import { AuthService } from '../services/auth.service';
import { EmailVerificationService } from '../services/email-verification.service';

@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly emailVerificationService: EmailVerificationService,
  ) {}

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
    description: 'Register new user and send verification email',
  })
  @ApiBody({ type: RegisterRequestDto })
  async register(@Body() registerDto: RegisterRequestDto) {
    await this.authService.register(registerDto);

    return ResponseBuilder.createResponse({
      message: 'Registration successful. Please check your email to verify your account.',
      data: null,
    });
  }

  @Post('verify-email')
  @ApiOperation({
    summary: 'Verify email',
    description: 'Verify user email with OTP code',
  })
  @ApiBody({ type: VerifyEmailDto })
  async verifyEmail(@Body() verifyDto: VerifyEmailDto) {
    await this.emailVerificationService.verifyEmail(verifyDto.email, verifyDto.otpCode);
    return ResponseBuilder.createResponse({
      message: 'Email verified successfully. You can now login.',
      data: null,
    });
  }

  @Post('resend-verification')
  @ApiOperation({
    summary: 'Resend verification email',
    description: 'Resend verification email to user',
  })
  @ApiBody({ type: ResendVerificationDto })
  async resendVerification(@Body() resendDto: ResendVerificationDto) {
    await this.emailVerificationService.resendVerificationEmail(resendDto.email);
    return ResponseBuilder.createResponse({
      message: 'Verification email sent successfully.',
      data: null,
    });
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

  @Post('forgot-password')
  @ApiOperation({
    summary: 'Forgot password',
    description: 'Send password reset OTP to user email',
  })
  @ApiBody({ type: ForgotPasswordDto })
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    await this.authService.sendPasswordResetOTP(forgotPasswordDto.email);
    return ResponseBuilder.createResponse({
      message: 'Password reset OTP sent to your email.',
      data: null,
    });
  }

  @Post('verify-password-reset-otp')
  @ApiOperation({
    summary: 'Verify password reset OTP',
    description:
      'Verify the OTP code and automatically reset password with a new generated password',
  })
  @ApiBody({ type: VerifyPasswordResetOtpDto })
  async verifyPasswordResetOtp(@Body() verifyDto: VerifyPasswordResetOtpDto) {
    await this.authService.verifyPasswordResetOTP(verifyDto.email, verifyDto.otpCode);
    return ResponseBuilder.createResponse({
      message: 'Password reset successfully. New password has been sent to your email.',
      data: null,
    });
  }
}
