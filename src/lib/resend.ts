import { Resend } from "resend";
import ENV from "@/env";
import { logger } from "@/lib/logger";

let resendClient: Resend | null = null;

const getResend = () => {
  if (resendClient) {
    return resendClient;
  }

  const apiKey = ENV.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  resendClient = new Resend(apiKey);
  return resendClient;
};

export const sendMagicLinkEmail = async (email: string, url: string) => {
  const resend = getResend();
  const { error } = await resend.emails.send({
    to: email,
    template: {
      id: "b727acfa-2a3c-4974-b14f-04336e3159c7",
      variables: {
        MAGIC_LINK: url,
      },
    },
  });
  if (error) {
    logger.error({ err: error, email }, "Failed to send magic link email");
    throw new Error(error.message || "Failed to send magic link email");
  }
};