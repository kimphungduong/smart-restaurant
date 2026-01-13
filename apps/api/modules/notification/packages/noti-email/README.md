# Email Notification Module

Module gửi email với Handlebars templates cho Smart Restaurant.

## Cấu trúc

```
noti-email/
├── controllers/
│   └── noti-email.controller.ts
├── services/
│   ├── noti-email.service.ts
│   └── email-template.service.ts
├── templates/
│   ├── welcome/
│   │   ├── welcome.html.hbs
│   │   └── welcome.text.hbs
│   ├── order/
│   │   ├── order-confirmation.html.hbs
│   │   └── order-confirmation.text.hbs
│   ├── auth/
│   │   ├── password-reset.html.hbs
│   │   ├── password-reset.text.hbs
│   │   ├── email-verification.html.hbs
│   │   └── email-verification.text.hbs
│   └── payment/
│       ├── payment-receipt.html.hbs
│       └── payment-receipt.text.hbs
├── dtos/
│   ├── send-email.dto.ts
│   └── index.ts
├── interfaces/
│   ├── email.interface.ts
│   └── index.ts
└── noti-email.module.ts
```

## Cấu hình

Trong `config/default.js`, thêm cấu hình email:

```javascript
notification: {
  email: {
    from: 'Smart Restaurant <noreply@smartrestaurant.com>',
    service: 'smtp', // 'smtp', 'gmail', or 'development'
    smtp: {
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      user: 'your-email@gmail.com',
      pass: 'your-app-password',
    },
    gmail: {
      user: 'your-email@gmail.com',
      pass: 'your-app-password',
    },
  },
}
```

### Development Mode

Khi `service: 'development'`, email sẽ được log ra console thay vì gửi thật.

### Gmail Setup

1. Bật 2-Step Verification
2. Tạo App Password tại: https://myaccount.google.com/apppasswords
3. Sử dụng App Password trong config

## Sử dụng

### 1. Import Module

```typescript
import { NotiEmailModule } from './modules/notification/packages/noti-email';

@Module({
  imports: [NotiEmailModule],
})
export class AppModule {}
```

### 2. Inject Service

```typescript
import { NotiEmailService } from './modules/notification/packages/noti-email';

@Injectable()
export class UserService {
  constructor(private readonly emailService: NotiEmailService) {}

  async sendWelcome(user: User) {
    await this.emailService.sendWelcomeEmail(
      user.email,
      user.name,
      'https://example.com/activate/token',
    );
  }
}
```

### 3. API Endpoints

#### Send Generic Email

```
POST /api/notification/email/send
```

Body:

```json
{
  "to": "user@example.com",
  "subject": "Test Email",
  "template": "welcome",
  "context": {
    "userName": "John Doe",
    "activationLink": "https://example.com/activate"
  }
}
```

#### Send Welcome Email

```
POST /api/notification/email/send/welcome
```

Body:

```json
{
  "to": "user@example.com",
  "userName": "John Doe",
  "activationLink": "https://example.com/activate"
}
```

#### Send Order Confirmation

```
POST /api/notification/email/send/order-confirmation
```

#### Send Password Reset

```
POST /api/notification/email/send/password-reset
```

#### Send Email Verification

```
POST /api/notification/email/send/email-verification
```

#### List Templates

```
GET /api/notification/email/templates
```

#### Test Template

```
POST /api/notification/email/test
```

## Templates

### Available Templates

- `welcome` - Email chào mừng
- `order-confirmation` - Xác nhận đơn hàng
- `password-reset` - Đặt lại mật khẩu
- `email-verification` - Xác thực email
- `payment-receipt` - Biên lai thanh toán

### Handlebars Helpers

#### formatDate

```handlebars
{{formatDate date 'DD/MM/YYYY HH:mm'}}
```

#### formatCurrency

```handlebars
{{formatCurrency amount 'VND'}}
```

#### ifEquals

```handlebars
{{#ifEquals status 'active'}}
  Active
{{else}}
  Inactive
{{/ifEquals}}
```

#### joinUrl

```handlebars
{{joinUrl baseUrl path}}
```

### Tạo Template Mới

1. Tạo thư mục trong `templates/`: `templates/my-template/`
2. Tạo file HTML: `my-template.html.hbs`
3. Tạo file text (optional): `my-template.text.hbs`
4. Thêm vào `EmailTemplateService.getAvailableTemplates()`:

```typescript
{
  name: 'my-template',
  subject: 'My Subject - {{variable}}',
  htmlPath: 'my-template/my-template.html.hbs',
  textPath: 'my-template/my-template.text.hbs',
}
```

### Template Context

Mỗi template có context data riêng:

**welcome:**

```typescript
{
  userName: string;
  activationLink?: string;
  year: number;
}
```

**order-confirmation:**

```typescript
{
  orderNumber: string;
  customerName: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  totalAmount: number;
  orderDate: Date;
  year: number;
}
```

**password-reset:**

```typescript
{
  userName: string;
  resetLink: string;
  expiryHours: number;
  year: number;
}
```

## Service Methods

### `sendEmail(options: EmailOptions)`

Gửi email với tùy chọn đầy đủ.

### `sendTemplateEmail(to, templateName, context, options?)`

Gửi email với template.

### `sendWelcomeEmail(to, userName, activationLink?)`

Gửi email chào mừng.

### `sendOrderConfirmationEmail(to, orderData)`

Gửi xác nhận đơn hàng.

### `sendPasswordResetEmail(to, userName, resetLink)`

Gửi link đặt lại mật khẩu.

### `sendEmailVerification(to, userName, verificationLink)`

Gửi link xác thực email.

### `sendPaymentReceipt(to, receiptData)`

Gửi biên lai thanh toán.

## Testing

Sử dụng endpoint test để kiểm tra template:

```bash
curl -X POST http://localhost:3000/api/notification/email/test \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "to": "test@example.com",
    "template": "welcome",
    "context": {
      "userName": "Test User",
      "year": 2025
    }
  }'
```

## Dependencies

Module sử dụng các package sau:

- `nodemailer` - Gửi email
- `handlebars` - Template engine

Cài đặt:

```bash
npm install nodemailer handlebars
npm install --save-dev @types/nodemailer
```
