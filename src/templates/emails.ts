export function welcomeEmail(name: string, role: string): string {
  const message =
    role === "HOST"
      ? "Start by creating your first listing and earn money by hosting guests."
      : "Explore thousands of unique listings and book your next adventure.";

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #FF5A5F;">Welcome to Airbnb, ${name}!</h1>
      <p>${message}</p>
      <a href="http://localhost:3000" style="background: #FF5A5F; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
        Get Started
      </a>
    </div>
  `;
}

export function bookingConfirmationEmail(
  guestName: string,
  listingTitle: string,
  location: string,
  checkIn: string,
  checkOut: string,
  totalPrice: number
): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #FF5A5F;">Booking Confirmed!</h1>
      <p>Hi ${guestName}, your booking has been confirmed.</p>
      <h2>${listingTitle}</h2>
      <p><strong>Location:</strong> ${location}</p>
      <p><strong>Check-in:</strong> ${checkIn}</p>
      <p><strong>Check-out:</strong> ${checkOut}</p>
      <p><strong>Total Price:</strong> $${totalPrice}</p>
      <p style="font-size: 12px; color: #666;">Cancellation policy: Free cancellation up to 24 hours before check-in.</p>
    </div>
  `;
}

export function bookingCancellationEmail(
  guestName: string,
  listingTitle: string,
  checkIn: string,
  checkOut: string
): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #FF5A5F;">Booking Cancelled</h1>
      <p>Hi ${guestName}, your booking for <strong>${listingTitle}</strong> (${checkIn} to ${checkOut}) has been cancelled.</p>
      <p>We hope you find another place to stay. Browse our listings for new adventures!</p>
    </div>
  `;
}

export function passwordResetEmail(name: string, resetLink: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #FF5A5F;">Reset Your Password</h1>
      <p>Hi ${name}, we received a request to reset your password.</p>
      <p>Click the button below. This link expires in 1 hour.</p>
      <a href="${resetLink}" style="background: #FF5A5F; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
        Reset Password
      </a>
      <p style="color: #666; font-size: 12px;">If you didn't request this, please ignore this email.</p>
    </div>
  `;
}