import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendGovtActorWelcomeEmail(
  email: string,
  name: string,
  role: string,
  temporaryPassword: string
): Promise<void> {
  await transporter.sendMail({
    from: `"Land Record System" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Your Government Portal Account",
    html: `
      <p>Dear ${name},</p>
      <p>Your account has been created on the Land Record System portal as <strong>${role}</strong>.</p>
      <p>Use the credentials below to log in:</p>
      <ul>
        <li><strong>Email:</strong> ${email}</li>
        <li><strong>Temporary Password:</strong> ${temporaryPassword}</li>
      </ul>
      <p>You will be required to change your password upon first login.</p>
      <p>Please keep this information confidential.</p>
      <br/>
      <p>Land Record System</p>
    `,
  });
}
