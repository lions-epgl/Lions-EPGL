import { connectDB } from "@/backend/database/connection";
import { CompanySettings, ContactInquiry } from "@/backend/models";
import { contactInquiryCreateSchema } from "@/backend/validators";
import { checkRateLimit, getClientIp } from "@/backend/middleware/rateLimit";
import { sendEmail } from "@/backend/services/emailService";
import { errorResponse, handleApiError, okResponse } from "@/backend/utils/apiResponse";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`contact:${ip}`, {
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000,
      blockDurationMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return errorResponse(
        `Too many submissions. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const body = await request.json();
    const parsed = contactInquiryCreateSchema.parse(body);

    // Honeypot spam protection
    if (parsed.website && parsed.website.trim().length > 0) {
      return okResponse({ submitted: true });
    }

    await connectDB();
    const inquiry = await ContactInquiry.create({
      fullName: parsed.fullName,
      email: parsed.email,
      phone: parsed.phone,
      subject: parsed.subject,
      message: parsed.message,
      productOrService: parsed.productOrService || "",
      status: "unread",
      ipAddress: ip,
    });

    const settings = await CompanySettings.findOne({ singletonKey: "primary" }).lean();
    const companyEmail = settings?.emails?.[0];

    if (companyEmail) {
      await sendEmail({
        to: companyEmail,
        subject: `[New Website Inquiry] ${parsed.subject}`,
        html: `<h3>New Contact Inquiry</h3>
          <p><strong>Name:</strong> ${parsed.fullName}</p>
          <p><strong>Email:</strong> ${parsed.email}</p>
          <p><strong>Phone:</strong> ${parsed.phone}</p>
          ${parsed.productOrService ? `<p><strong>Product/Service:</strong> ${parsed.productOrService}</p>` : ""}
          <p><strong>Message:</strong><br/>${parsed.message.replace(/\n/g, "<br/>")}</p>`,
      }).catch((err) => console.error("Inquiry admin email error:", err));
    }

    await sendEmail({
      to: parsed.email,
      subject: `We received your inquiry - ${settings?.companyName || "Lions Elevator and Power Generation Limited"}`,
      html: `<p>Dear ${parsed.fullName},</p>
        <p>Thank you for contacting <strong>${settings?.companyName || "Lions Elevator and Power Generation Limited"}</strong>. Our engineering and sales team has received your inquiry regarding <em>${parsed.subject}</em> and will respond shortly.</p>
        <p>Best regards,<br/>Engineering Support Team</p>`,
    }).catch((err) => console.error("Inquiry ack email error:", err));

    return okResponse({ id: String(inquiry._id), submitted: true }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
