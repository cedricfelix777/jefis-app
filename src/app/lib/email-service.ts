
// 'use server' disabled for static export

import nodemailer from 'nodemailer';

/**
 * @fileOverview Sophisticated email service for the Jefis Ecosystem.
 * Handles branded verification and notification emails.
 */

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function sendVerificationEmail(userEmail: string, userId: string) {
  try {
    const verificationLink = `${process.env.NEXT_PUBLIC_APP_URL}/verify-email/${userId}`;

    const mailOptions = {
      from: `"Jefis Ecosystem" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: '✅ Verify Your Jefis Identity',
      html: `
        <div style="font-family: 'PT Sans', sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #f0f0f0; border-radius: 24px; overflow: hidden;">
          <div style="background-color: #d9480f; padding: 40px; text-align: center;">
            <h1 style="color: white; margin: 0; font-style: italic; text-transform: uppercase; letter-spacing: -1px;">Jefis</h1>
          </div>
          
          <div style="padding: 40px; background-color: white;">
            <h2 style="color: #1a1a1a; margin-top: 0;">Verify Your Identity</h2>
            
            <p style="color: #4a4a4a; line-height: 1.6;">Welcome to Jefis, your all-in-one digital lifestyle ecosystem. To secure your account and access full socializing and marketplace features, please verify your email.</p>
            
            <div style="text-align: center; margin: 40px 0;">
              <a href="${verificationLink}" style="background-color: #d9480f; color: white; padding: 16px 40px; text-decoration: none; border-radius: 12px; font-weight: bold; text-transform: uppercase; font-size: 14px; letter-spacing: 1px; box-shadow: 0 4px 12px rgba(217, 72, 15, 0.2);">
                ✅ Verify Email Address
              </a>
            </div>
            
            <p style="color: #999; font-size: 11px; text-align: center;">
              This link is valid for 24 hours. If you did not initiate this request, you can safely ignore this message.
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="color: #666; font-size: 10px; text-align: center; font-style: italic;">
              Explore. Connect. Trade. Game. <br>
              The Jefis Brain (Estel) is waiting for you.
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email Delivery Error:', error);
    return { success: false, error: "Email delivery failed" };
  }
}
