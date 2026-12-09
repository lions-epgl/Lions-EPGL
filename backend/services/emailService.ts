import nodemailer from "nodemailer";
import { getEnv } from "@/config/env";

function createTransporter() {
  const { smtp } = getEnv();
  if (!smtp.host || !smtp.user || !smtp.password) {
    return null;
  }
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: {
      user: smtp.user,
      pass: smtp.password,
    },
  });
}

export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<{ delivered: boolean; mode: "smtp" | "console" }> {
  const { smtp } = getEnv();
  const transporter = createTransporter();

  if (!transporter) {
    console.info(
      `[Email Service - Dev Console Mode] To: ${options.to} | Subject: ${options.subject}`
    );
    return { delivered: true, mode: "console" };
  }

  await transporter.sendMail({
    from: smtp.fromEmail,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });

  return { delivered: true, mode: "smtp" };
}
