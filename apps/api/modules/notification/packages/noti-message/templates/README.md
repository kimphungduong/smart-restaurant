# Notification Message Templates

This module uses Handlebars templates to generate rich markdown content for notifications.

## Template Location

All templates are stored in the `templates/` directory. Each notification type has its own `.hbs` file.

## Template Naming Convention

Template files follow the kebab-case naming convention based on the notification type:

- `ORDER_CREATED` → `order-created.hbs`
- `PAYMENT_SUCCESS` → `payment-success.hbs`
- `PROMOTION_NEW` → `promotion-new.hbs`

## Available Handlebars Helpers

### `formatCurrency`

Formats a number as Vietnamese currency.

```handlebars
{{formatCurrency amount}}
```

Output: `250.000 ₫`

### `formatDate`

Formats a date in Vietnamese format.

```handlebars
{{formatDate bookingTime}}
```

Output: `20 tháng 1, 2026, 19:00`

### `itemTotal`

Calculates and formats the total price of an item (quantity × price).

```handlebars
{{#each items}}
  {{itemTotal}}
  {{! Automatically uses this.price and this.quantity }}
{{/each}}
```

## Creating a New Template

1. Create a new `.hbs` file in the `templates/` directory
2. Name it using kebab-case based on the notification type
3. Use Handlebars syntax with available helpers
4. The template will be automatically loaded when the corresponding strategy is used

## Template Example

```handlebars
# 🎉
{{title}}

**Mã đơn hàng:** `{{orderId}}` **Tổng tiền:**
{{formatCurrency totalAmount}}

{{#if items}}
  ### Danh sách món ăn

  {{#each items}}
    - **{{name}}** x{{quantity}}
    -
    {{itemTotal}}
  {{/each}}
{{/if}}

--- Cảm ơn bạn đã đặt hàng!
```

## Usage in Strategy

```typescript
createMessage(data: NotificationMessageData): NotificationMessage {
  const orderId = this.getValue(data, 'orderId', 'N/A');
  const totalAmount = this.getValue(data, 'totalAmount', 0);

  const templateData = {
    orderId,
    totalAmount: this.formatCurrency(totalAmount),
    // ... other fields
  };

  return {
    type: this.getType(),
    title: 'Title',
    body: 'Body',
    markdown: this.getMarkdown(templateData), // Loads and renders template
    data: { orderId, totalAmount },
    icon: '/icons/icon.png',
    actionUrl: `/orders/${orderId}`,
  };
}
```

## Template Cache

Templates are cached after the first load for better performance. To clear the cache (useful in development):

```typescript
markdownTemplateService.clearCache();
```
