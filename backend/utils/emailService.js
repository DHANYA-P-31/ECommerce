import nodemailer from 'nodemailer'

// Create transporter lazily to ensure environment variables are loaded
function getTransporter() {
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  })
}

export async function sendOrderConfirmationEmail(userEmail, userName, order) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    console.warn('Email service not configured. Skipping email send.')
    console.warn('EMAIL_USER:', process.env.EMAIL_USER)
    console.warn('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '***' : 'undefined')
    return false
  }

  const transporter = getTransporter()

  const logoUrl = process.env.LOGO_URL || 'https://via.placeholder.com/200x50?text=Urban+Cart'

  const itemsHTML = order.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #eee;">
        <strong>${item.productName}</strong><br>
        Size: ${item.size} | Qty: ${item.quantity}
      </td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">
        ₹${(item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `,
    )
    .join('')

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f9f9f9;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #1f1e1d;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            max-height: 50px;
            margin-bottom: 10px;
          }
          .order-status {
            background-color: #d4edda;
            border: 1px solid #c3e6cb;
            color: #155724;
            padding: 12px;
            border-radius: 4px;
            margin-bottom: 20px;
            font-weight: 500;
          }
          .order-info {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 4px;
            margin-bottom: 20px;
          }
          .order-info h3 {
            margin: 0 0 10px 0;
            color: #1f1e1d;
            font-size: 16px;
          }
          .order-info p {
            margin: 5px 0;
            font-size: 14px;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
          }
          .items-table th {
            background-color: #1f1e1d;
            color: white;
            padding: 10px;
            text-align: left;
            font-weight: 600;
          }
          .items-table td {
            padding: 8px;
            border-bottom: 1px solid #eee;
          }
          .price-breakdown {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 4px;
            margin: 20px 0;
          }
          .price-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            font-size: 14px;
          }
          .price-row.total {
            border-top: 2px solid #1f1e1d;
            padding-top: 10px;
            font-weight: bold;
            font-size: 16px;
            color: #1f1e1d;
          }
          .shipping-address {
            background-color: #e7f3ff;
            border: 1px solid #b3d9ff;
            padding: 15px;
            border-radius: 4px;
            margin: 20px 0;
          }
          .shipping-address h3 {
            margin: 0 0 10px 0;
            color: #004085;
          }
          .shipping-address p {
            margin: 0;
            color: #004085;
            line-height: 1.6;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            font-size: 12px;
            color: #666;
          }
          .button {
            display: inline-block;
            background-color: #1f1e1d;
            color: white;
            padding: 12px 30px;
            border-radius: 4px;
            text-decoration: none;
            margin: 20px 0;
            font-weight: 500;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <img src="${logoUrl}" alt="Urban Cart" class="logo">
            <h1 style="margin: 10px 0 0 0; color: #1f1e1d;">Order Confirmation</h1>
          </div>

          <div class="order-status">
            ✓ Thank you for your order! Your order has been confirmed and will be processed soon.
          </div>

          <p>Hi ${userName},</p>
          <p>We're excited to confirm that we've received your order. Below are your order details.</p>

          <div class="order-info">
            <h3>Order Information</h3>
            <p><strong>Order ID:</strong> <code style="background: #f0f0f0; padding: 2px 6px; border-radius: 3px;">${order.orderId}</code></p>
            <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString('en-IN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}</p>
            <p><strong>Status:</strong> Confirmed</p>
            <p><strong>Payment Method:</strong> ${order.paymentMethod.charAt(0).toUpperCase() + order.paymentMethod.slice(1)}</p>
          </div>

          <h3 style="margin: 20px 0 10px 0;">Order Items</h3>
          <table class="items-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>

          <div class="price-breakdown">
            <div class="price-row">
              <span>Subtotal</span>
              <span>₹${order.subtotal.toFixed(2)}</span>
            </div>
            <div class="price-row">
              <span>GST (18%)</span>
              <span>₹${order.gstAmount.toFixed(2)}</span>
            </div>
            <div class="price-row total">
              <span>Total Amount</span>
              <span>₹${order.total.toFixed(2)}</span>
            </div>
          </div>

          <div class="shipping-address">
            <h3>Shipping Address</h3>
            <p>${order.shippingAddress}</p>
          </div>

          <p style="color: #666; font-size: 14px;">
            <strong>What's next?</strong><br>
            You'll receive a shipping notification with tracking details once your order is dispatched. You can track your order anytime by logging into your account.
          </p>

          <center>
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/orders" class="button">Track Your Order</a>
          </center>

          <div class="footer">
            <p>This is an automated email. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} Urban Cart. All rights reserved.</p>
            <p>If you have any questions, please contact our support team.</p>
          </div>
        </div>
      </body>
    </html>
  `

  try {
    console.log(`📧 Email Config: User="${process.env.EMAIL_USER}", Service="${process.env.EMAIL_SERVICE}"`)
    
    const transporter = getTransporter()
    
    const result = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: `Order Confirmation - ${order.orderId}`,
      html: htmlContent,
    })
    
    console.log(`✓ Order confirmation email sent to ${userEmail}`)
    console.log(`  Response ID: ${result.response}`)
    return true
  } catch (error) {
    console.error(`✗ Error sending email to ${userEmail}:`, error.message)
    console.error('Full error:', error)
    console.error(`Email config - User: ${process.env.EMAIL_USER}, Pass: ${process.env.EMAIL_PASSWORD ? '***SET***' : 'NOT SET'}`)
    return false
  }
}
